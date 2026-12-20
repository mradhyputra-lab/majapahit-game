export const FLAG_IDS = ['sunda', 'bali', 'palembang', 'tanjungpura', 'tumasik', 'seram'];
export type MapRound = { placed: string[]; missed: string[]; firstTry: string[] };
export const newMapRound = (): MapRound => ({ placed: [], missed: [], firstTry: [] });
export function placeMapFlag(round: MapRound, flag: string, target: string) {
  if (!FLAG_IDS.includes(flag) || !FLAG_IDS.includes(target) || round.placed.includes(flag) || round.placed.includes(target)) {
    return { round, accepted: false, correct: false };
  }
  if (flag !== target) {
    return { round: { ...round, missed: [...new Set([...round.missed, flag])] }, accepted: true, correct: false };
  }
  return {
    round: { ...round, placed: [...round.placed, flag], firstTry: round.missed.includes(flag) ? round.firstTry : [...round.firstTry, flag] },
    accepted: true, correct: true,
  };
}
export type TimelineSlots = (number | null)[];
export function placeTimelineCard(slots: TimelineSlots, id: number, target: number): TimelineSlots {
  if (!Number.isInteger(id) || !Number.isInteger(target) || id < 0 || id > 3 || target < 0 || target > 3) return slots;
  const next = [...slots];
  const origin = next.indexOf(id);
  if (origin === target) return slots;
  const previous = next[target];
  next[target] = id;
  if (origin >= 0) next[origin] = previous;
  return next;
}
export function checkTimeline(slots: TimelineSlots) {
  const correct = slots.map((id, index) => id === index);
  return { correct, complete: correct.length === 4 && correct.every(Boolean), score: correct.filter(Boolean).length * 5 };
}
export function shuffled<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  if (result.length > 1 && result.every((item, i) => item === items[i])) result.push(result.shift()!);
  return result;
}
