import { duelCount, mapSlots, mapTiles, paregreg, quiz, teamRoles, type Tile } from './challenge-content.ts';

export const CORRECT = 10;
export const WRONG = -5;
export const TOTAL = paregreg.length + duelCount + mapSlots.length + quiz.length;
export const MIN_TEAM_SIZE = 4;
export const MAX_TEAM_SIZE = 5;
export const emptyTeam = () => Array.from({ length: MAX_TEAM_SIZE }, () => '');
export const hasDuplicateMembers = (members: readonly string[]) => {
  const names = members.map(name => name.trim().toLocaleLowerCase('id-ID')).filter(Boolean);
  return new Set(names).size !== names.length;
};
export const validTeam = (members: readonly string[]) =>
  members.length >= MIN_TEAM_SIZE && members.length <= MAX_TEAM_SIZE &&
  members.slice(0, MIN_TEAM_SIZE).every(name => name.trim()) && !hasDuplicateMembers(members);
export const assignTeam = (members: readonly string[]) =>
  teamRoles.map((role, index) => ({ ...role, member: members[index]?.trim() || '' })).filter(role => role.member);
export const scoreFor = (answers: readonly boolean[]) => answers.reduce((score, correct) => score + (correct ? CORRECT : WRONG), 0);
export const signed = (score: number) => score > 0 ? `+${score}` : String(score);
export function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export function placeTile(placements: readonly (Tile | null)[], slot: number, tile: Tile) {
  const previous = placements.indexOf(tile);
  return placements.map((value, index) => index === slot ? tile : index === previous ? placements[slot] : value);
}
export const gradeMap = (placements: readonly (Tile | null)[]) => mapSlots.map(({answer}, index) => placements[index] === answer);
export const tileLabel = (tile: Tile | null) => mapTiles.find(item => item.id === tile)?.label ?? 'Kosong';

export type Standing = { name: string; correct: number; seconds: number; members?: string[] };
// Untimed individual results use a separate key and are not ranked against teams.
const KEY = 'majapahit-team-challenge-rank-v1';
let memory: Standing[] = [];
let storageBlocked = false;
const nameKey = (name: string) => name.trim().toLocaleLowerCase('id-ID');
export const standingScore = (row: Standing) => row.correct * CORRECT + (TOTAL - row.correct) * WRONG;
export const comparePerformance = (a: Standing, b: Standing) => b.correct - a.correct || a.seconds - b.seconds;
export function bestStandings(rows: readonly Standing[], entry?: Standing) {
  const best = new Map<string, Standing>();
  for (const row of entry ? [...rows, entry] : rows) {
    if (!row || typeof row.name !== 'string' || !row.name.trim() || row.name.length > 24 ||
        !Number.isInteger(row.correct) || row.correct < 0 || row.correct > TOTAL ||
        !Number.isSafeInteger(row.seconds) || row.seconds < 0) continue;
    const key = nameKey(row.name);
    const previous = best.get(key);
    const roster = Array.isArray(row.members)
      ? row.members.filter((member): member is string => typeof member === 'string' && !!member.trim() && member.trim().length <= 16).slice(0, MAX_TEAM_SIZE).map(member => member.trim()) : [];
    const clean = { name: row.name.trim(), correct: row.correct, seconds: row.seconds, ...(roster.length ? { members: roster } : {}) };
    if (!previous || comparePerformance(row, previous) < 0) best.set(key, clean);
    else if (!previous.members && clean.members) best.set(key, { ...previous, members: clean.members });
  }
  return [...best.values()].sort((a, b) => comparePerformance(a, b) || a.name.localeCompare(b.name, 'id-ID'));
}
export function loadStandings() {
  if (storageBlocked) return memory;
  try {
    const raw = globalThis.localStorage.getItem(KEY);
    const rows: unknown = raw ? JSON.parse(raw) : [];
    memory = Array.isArray(rows) ? bestStandings(rows) : [];
  } catch { storageBlocked = true; }
  return memory;
}
export function recordStanding(name: string, answers: readonly boolean[], seconds: number, members?: string[]) {
  const rows = loadStandings();
  if (answers.length !== TOTAL) return rows;
  memory = bestStandings(rows, {name, correct: answers.filter(Boolean).length, seconds, members});
  if (!storageBlocked) {
    try { globalThis.localStorage.setItem(KEY, JSON.stringify(memory)); }
    catch { storageBlocked = true; }
  }
  return memory;
}
