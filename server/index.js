const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const crypto = require('crypto');

const app = express();

const allowedOrigins = (process.env.ALLOWED_ORIGIN || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    const err = new Error('Origin tidak diizinkan oleh CORS');
    err.statusCode = 403;
    return callback(err);
  },
};

app.use(cors(corsOptions));
app.use(express.json());

const useSsl = process.env.DB_SSL !== 'false';

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || (useSsl ? 4000 : 3306)),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'majapahit_db',
  ...(useSsl ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } } : {}),
  waitForConnections: true,
  connectionLimit: 10,
});

function clampChallengeScore(skor) {
  const n = Number(skor);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function makeStudentCode(nama, kelas) {
  const base = `${String(nama).trim().toLowerCase()}|${String(kelas).trim().toLowerCase()}`;
  const hash = crypto.createHash('sha1').update(base).digest('hex').slice(0, 12).toUpperCase();
  return `STD-${hash}`;
}

// 1. Cek koneksi database
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, database: process.env.DB_NAME || 'majapahit_db' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// 2. Simpan hasil main (Petualangan / Challenge)
app.post('/api/runs', async (req, res) => {
  const {
    nama_siswa,
    kelas = 'UMUM',
    mode,
    skor,
    stars = 0,
    accuracy_pct = 0,
    duration_sec = 0,
    idempotency_key,
  } = req.body;

  const cleanName = String(nama_siswa || '').trim();
  const cleanClass = String(kelas || 'UMUM').trim() || 'UMUM';

  if (!cleanName || !['adventure', 'challenge'].includes(mode)) {
    return res.status(400).json({ ok: false, error: 'Data tidak lengkap atau mode tidak valid' });
  }

  const rawNum = Number(skor);
  const scoreRaw = Number.isFinite(rawNum) ? Math.round(rawNum) : 0;
  const scoreClamped =
    mode === 'challenge' ? clampChallengeScore(scoreRaw) : Math.max(0, scoreRaw);

  const safeStars = Math.max(0, Math.min(5, Math.round(Number(stars) || 0)));
  const safeAccuracy = Math.max(0, Math.min(100, Number(accuracy_pct) || 0));
  const safeDuration = Math.max(0, Math.round(Number(duration_sec) || 0));
  const idemKey =
    String(idempotency_key || '').trim() ||
    `run-${crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString('hex')}`;

  try {
    const studentCode = makeStudentCode(cleanName, cleanClass);

    const [rows] = await pool.query(
      'SELECT id FROM students WHERE student_code = ? LIMIT 1',
      [studentCode]
    );

    let studentId;
    if (rows.length > 0) {
      studentId = rows[0].id;
    } else {
      const [inserted] = await pool.query(
        'INSERT INTO students (student_code, display_name, class_name) VALUES (?, ?, ?)',
        [studentCode, cleanName, cleanClass]
      );
      studentId = inserted.insertId;
    }

    const [run] = await pool.query(
      `INSERT INTO mode_runs
        (student_id, mode, score_raw, score_clamped, stars, accuracy_pct, duration_sec, idempotency_key)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        id = LAST_INSERT_ID(id)`,
      [studentId, mode, scoreRaw, scoreClamped, safeStars, safeAccuracy, safeDuration, idemKey]
    );

    res.json({
      ok: true,
      run_id: run.insertId,
      student_id: studentId,
      score_raw: scoreRaw,
      score_clamped: scoreClamped,
      score: scoreClamped,
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// 3. Leaderboard Mode Challenge (Skor tertinggi 0-100, tie-break waktu tercepat)
app.get('/api/leaderboard', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        s.id AS student_id,
        s.display_name AS nama_siswa,
        s.class_name AS kelas,
        GREATEST(0, LEAST(100, MAX(r.score_clamped))) AS skor_tertinggi,
        MIN(CASE WHEN r.duration_sec > 0 THEN r.duration_sec END) AS waktu_tercepat
      FROM mode_runs r
      JOIN students s ON s.id = r.student_id
      WHERE r.mode = 'challenge'
      GROUP BY s.id, s.display_name, s.class_name
      ORDER BY
        skor_tertinggi DESC,
        COALESCE(MIN(CASE WHEN r.duration_sec > 0 THEN r.duration_sec END), 999999) ASC,
        s.display_name ASC
      LIMIT 10
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// 4. Ambil daftar Achievement + status siswa
app.get('/api/achievements/:studentId', async (req, res) => {
  const studentId = Number(req.params.studentId);
  if (!Number.isInteger(studentId) || studentId <= 0) {
    return res.status(400).json({ ok: false, error: 'studentId tidak valid' });
  }

  try {
    const [rows] = await pool.query(
      `SELECT
        a.code,
        a.title,
        a.description,
        a.mode_scope,
        sa.unlocked_at,
        sa.run_id,
        CASE WHEN sa.id IS NULL THEN 0 ELSE 1 END AS unlocked
       FROM achievements a
       LEFT JOIN student_achievements sa
         ON sa.achievement_code = a.code AND sa.student_id = ?
       ORDER BY a.code ASC`,
      [studentId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// 5. Buka Achievement untuk siswa
app.post('/api/achievements/unlock', async (req, res) => {
  const { student_id, achievement_code, run_id = null } = req.body;
  const studentId = Number(student_id);
  const code = String(achievement_code || '').trim();

  if (!Number.isInteger(studentId) || studentId <= 0 || !code) {
    return res.status(400).json({ ok: false, error: 'student_id dan achievement_code wajib diisi' });
  }

  try {
    await pool.query(
      `INSERT IGNORE INTO student_achievements (student_id, achievement_code, run_id)
       VALUES (?, ?, ?)`,
      [studentId, code, run_id || null]
    );
    res.json({ ok: true, achievement_code: code });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Handler error CORS & middleware
app.use((err, req, res, next) => {
  const status = err.statusCode || 500;
  res.status(status).json({ ok: false, error: err.message || 'Internal Server Error' });
});

const PORT = Number(process.env.PORT || 3001);
app.listen(PORT, () => {
  console.log(`Server backend berjalan di port ${PORT}`);
});