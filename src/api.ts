const API_URL = 'http://localhost:3001/api';

export function clampChallengeScore(raw: number): number {
  if (!Number.isFinite(raw)) return 0;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export async function saveGameRun(payload: {
  nama_siswa: string;
  kelas?: string;
  mode: 'adventure' | 'challenge';
  skor: number;
}) {
  const skor =
    payload.mode === 'challenge'
      ? clampChallengeScore(payload.skor)
      : Math.max(0, Math.round(payload.skor));

  const res = await fetch(`${API_URL}/runs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, skor }),
  });
  return res.json();
}

export async function fetchLeaderboard() {
  const res = await fetch(`${API_URL}/leaderboard`);
  return res.json();
}

export async function unlockAchievement(studentId: number, achievementId: number) {
  const res = await fetch(`${API_URL}/achievements/unlock`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ student_id: studentId, achievement_id: achievementId }),
  });
  return res.json();
}