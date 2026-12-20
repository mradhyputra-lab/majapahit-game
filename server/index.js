const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();

const allowedOrigins = (process.env.ALLOWED_ORIGIN || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin tidak diizinkan oleh CORS'));
    },
  })
);
app.use(express.json());

const useSsl = process.env.DB_SSL !== 'false';

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || (useSsl ? 4000 : 3306)),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'majapahit_db',
  ...(useSsl ? { ssl: { rejectUnauthorized: true } } : {}),
  waitForConnections: true,
  connectionLimit: 10,
});

// Mengunci skor Mode Challenge agar tidak < 0 dan tidak > 100
function clampChallengeScore(skor) {
  const n = Number(skor);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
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
  const { nama_siswa, kelas = 'Umum', mode, skor } = req.body;
  if (!nama_siswa || !['adventure', 'challenge'].includes(mode)) {
    return res.status(400).json({ error: 'Data tidak lengkap atau mode tidak valid' });
  }

  const finalScore =
    mode === 'challenge'
      ? clampChallengeScore(skor)
      : Math.max(0, Math.round(Number(skor) || 0));

  try {
    // Cari atau tambah siswa ke tabel students
    const [rows] = await pool.query(
      'SELECT id FROM students WHERE name = ? AND class_name = ? LIMIT 1',
      [nama_siswa, kelas]
    );
    let studentId;
    if (rows.length > 0) {
      studentId = rows[0].id;
    } else {
      const [inserted] = await pool.query(
        'INSERT INTO students (name, class_name) VALUES (?, ?)',
        [nama_siswa, kelas]
      );
      studentId = inserted.insertId;
    }

    // Simpan skor ke tabel mode_runs
    const [run] = await pool.query(
      'INSERT INTO mode_runs (student_id, mode, score) VALUES (?, ?, ?)',
      [studentId, mode, finalScore]
    );

    res.json({ ok: true, run_id: run.insertId, student_id: studentId, score: finalScore });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// 3. Leaderboard Mode Challenge (Skor tertinggi 0-100)
app.get('/api/leaderboard', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT s.name AS nama_siswa, s.class_name AS kelas, MAX(r.score) AS skor_tertinggi
      FROM mode_runs r
      JOIN students s ON s.id = r.student_id
      WHERE r.mode = 'challenge'
      GROUP BY s.id, s.name, s.class_name
      ORDER BY skor_tertinggi DESC
      LIMIT 10
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// 4. Ambil daftar Achievement + status siswa
app.get('/api/achievements/:studentId', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT a.*, sa.unlocked_at
       FROM achievements a
       LEFT JOIN student_achievements sa
         ON sa.achievement_id = a.id AND sa.student_id = ?`,
      [req.params.studentId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// 5. Buka Achievement untuk siswa
app.post('/api/achievements/unlock', async (req, res) => {
  const { student_id, achievement_id } = req.body;
  try {
    await pool.query(
      'INSERT IGNORE INTO student_achievements (student_id, achievement_id) VALUES (?, ?)',
      [student_id, achievement_id]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

const PORT = Number(process.env.PORT || 3001);
app.listen(PORT, () => {
  console.log(`Server backend berjalan di http://localhost:${PORT}`);
});