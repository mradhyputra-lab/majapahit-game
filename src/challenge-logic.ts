import type { Tile } from './challenge-content';

export const CORRECT = 15;
export const WRONG = -5;
export const TOTAL = 13;
export const MIN_TEAM_SIZE = 3;
export const MAX_TEAM_SIZE = 5;

export type Standing = {
  name: string;
  members?: string[];
  score?: number;
  seconds: number;
  correct: number;
};

const STORAGE_KEY = 'majapahit_challenge_standings_v1';

export const emptyTeam = (): string[] => Array(MAX_TEAM_SIZE).fill('');

export function validTeam(members: string[]): boolean {
  const filled = members.map((m) => m.trim()).filter(Boolean);
  if (filled.length < MIN_TEAM_SIZE || filled.length > MAX_TEAM_SIZE) return false;
  return !hasDuplicateMembers(members);
}

export function hasDuplicateMembers(members: string[]): boolean {
  const seen = new Set<string>();
  for (const raw of members) {
    const key = raw.trim().toLowerCase();
    if (!key) continue;
    if (seen.has(key)) return true;
    seen.add(key);
  }
  return false;
}

export function assignTeam(members: string[]): { title: string; member: string }[] {
  const roles = ['Kapten', 'Navigator', 'Pemeriksa', 'Pencatat', 'Penjaga Waktu'];
  return members
    .map((m, i) => ({ title: roles[i] ?? `Peran ${i + 1}`, member: m.trim() }))
    .filter((item) => item.member.length > 0);
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function signed(value: number): string {
  const n = Math.round(Number(value) || 0);
  return n > 0 ? `+${n}` : `${n}`;
}

export function tileLabel(tile: Tile | null): string {
  if (!tile) return 'Belum dipasang';
  return tile;
}

export function placeTile(
  placements: (Tile | null)[],
  slot: number,
  tile: Tile
): (Tile | null)[] {
  const next = placements.map((item) => (item === tile ? null : item));
  next[slot] = tile;
  return next;
}

export function gradeMap(placements: (Tile | null)[]): boolean[] {
  const answers: Tile[] = ['brantas', 'tuban', 'bajang'];
  return answers.map((ans, i) => placements[i] === ans);
}

export function scoreFor(answers: boolean[]): number {
  if (!Array.isArray(answers) || answers.length === 0) return 0;
  const correctCount = answers.filter(Boolean).length;
  if (correctCount === 0) return 0;

  const raw = answers.reduce((sum, ok) => sum + (ok ? CORRECT : WRONG), 0);
  const base = (correctCount / Math.max(1, TOTAL)) * 100;
  const adjusted = base + raw * 0.25;
  return Math.max(1, Math.min(100, Math.round(adjusted)));
}

export function standingScore(row: Standing): number {
  if (typeof row.score === 'number' && Number.isFinite(row.score)) {
    return Math.max(0, Math.min(100, Math.round(row.score)));
  }
  return Math.max(0, Math.min(100, Math.round((row.correct / Math.max(1, TOTAL)) * 100)));
}

export function loadStandings(): Standing[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordStanding(
  name: string,
  answers: boolean[],
  seconds: number,
  members: string[] = []
): Standing[] {
  const cleanName = name.trim();
  const score = scoreFor(answers);
  const correct = answers.filter(Boolean).length;
  const safeSeconds = Math.max(0, Math.floor(seconds || 0));
  const current = loadStandings();

  const existingIndex = current.findIndex(
    (item) => item.name.trim().toLowerCase() === cleanName.toLowerCase()
  );

  const nextEntry: Standing = {
    name: cleanName,
    members,
    score,
    seconds: safeSeconds,
    correct,
  };

  if (existingIndex >= 0) {
    const prev = current[existingIndex];
    const prevScore = standingScore(prev);
    const isBetter =
      score > prevScore ||
      (score === prevScore && safeSeconds > 0 && (prev.seconds === 0 || safeSeconds < prev.seconds));
    if (isBetter) {
      current[existingIndex] = nextEntry;
    }
  } else {
    current.push(nextEntry);
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Abaikan error storage penuh/private mode
  }

  return current;
}