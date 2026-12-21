const API_URL = (
(import.meta.env.DEV ? 'http://localhost:3001/api' : 'https://majapahit-game-ce4bb.containers.snapdeploy.app/api')
).replace(/\/+$/, '');

export type AchievementCode =
  | 'HUTAN_TARIK'
  | 'KRITIK_SUMBER'
  | 'PERISAI_PAREGREG'
  | 'SUMPAH_PALAPA';

export interface SaveGameRunPayload {
  nama_siswa: string;
  kelas?: string;
  mode: 'adventure' | 'challenge';
  skor: number;
  stars?: number;
  accuracy_pct?: number;
  duration_sec?: number;
  idempotency_key?: string;
}

export function clampChallengeScore(raw: number): number {
  if (!Number.isFinite(raw)) return 0;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

async function parseJsonResponse(res: Response) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `HTTP ${res.status}`);
  }
  return data;
}

export async function saveGameRun(payload: SaveGameRunPayload) {
  const skor =
    payload.mode === 'challenge'
      ? clampChallengeScore(payload.skor)
      : Math.max(0, Math.round(payload.skor));

  const res = await fetch(`${API_URL}/runs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, skor }),
  });
  return parseJsonResponse(res);
}

export async function fetchLeaderboard() {
  const res = await fetch(`${API_URL}/leaderboard`);
  return parseJsonResponse(res);
}

export async function fetchStudentAchievements(studentId: number) {
  const res = await fetch(`${API_URL}/achievements/${studentId}`);
  return parseJsonResponse(res);
}

export async function unlockAchievement(
  studentId: number,
  achievementCode: AchievementCode | string,
  runId?: number | null
) {
  const res = await fetch(`${API_URL}/achievements/unlock`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      student_id: studentId,
      achievement_code: achievementCode,
      run_id: runId ?? null,
    }),
  });
  return parseJsonResponse(res);
}