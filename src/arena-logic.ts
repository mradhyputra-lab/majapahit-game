// Arcade coordinates and damage are fictional game units.
export const HP = 100;
export const ENERGY = 100;
export const TICK_MS = 150;
export const FIGHT_TICKS = 220;
export const fightControls = [
  { id: 'back', key: 'A', label: 'Mundur' },
  { id: 'forward', key: 'D', label: 'Maju' },
  { id: 'light', key: 'J', label: 'Serang Cepat' },
  { id: 'heavy', key: 'K', label: 'Serang Kuat' },
  { id: 'guard', key: 'L', label: 'Blok' },
  { id: 'dodge', key: 'I', label: 'Elak' },
] as const;
export type FightAction = typeof fightControls[number]['id'];
type Attack = 'light' | 'heavy';
type Pattern = 'quick' | 'rush' | 'crush';
const patterns = {
  quick: { label: 'Serangan cepat', delay: 4, range: 2, damage: 19, recovery: 4, blockable: true },
  rush: { label: 'Terjangan', delay: 5, range: 3, damage: 26, recovery: 5, blockable: true },
  crush: { label: 'Pemecah blok', delay: 6, range: 3, damage: 34, recovery: 8, blockable: false },
} as const;
export const arenaOpponents = [
  { name: 'Penyerbu Lincah', style: 'Bergantian menyerang cepat dan menerjang. Amati isyarat sebelum memblokir.', pattern: ['quick', 'rush', 'quick'], armored: false, color: '#bd5144' },
  { name: 'Penjaga Baja', style: 'Berperisai dan punya serangan yang tak bisa diblokir. Elak, lalu balas saat perisai terbuka.', pattern: ['crush', 'quick', 'crush', 'rush'], armored: true, color: '#9270bb' },
] as const;
const cost = { light: 11, heavy: 25, dodge: 19 };
type Impact = { id: number; at: number; to: 'player' | 'opponent'; damage: number };
export type Fight = {
  stage: 0 | 1; playerHP: number; opponentHP: number; energy: number; x: number; rival: number;
  tick: number; readyAt: number; dodgeUntil: number; strike: { at: number; type: Attack } | null;
  rivalAt: number; windup: { at: number; type: Pattern } | null; sequence: number; exposedUntil: number;
  guardSince: number | null; outcome: 'win' | 'loss' | 'time' | null;
  impact: Impact | null; message: string;
};

export const initialFight = (stage: 0 | 1 = 0): Fight => ({
  stage, playerHP: HP, opponentHP: HP, energy: ENERGY, x: 2, rival: 7, tick: 0, readyAt: 0,
  dodgeUntil: 0, strike: null, rivalAt: 4, windup: null, sequence: 0, exposedUntil: 0,
  guardSince: null, outcome: null, impact: null, message: 'Siapkan tim. Pertarungan dimulai setelah kamu siap.',
});

export const enemyShield = (fight: Fight) => arenaOpponents[fight.stage].armored && fight.tick >= fight.exposedUntil;
export const warningFor = (fight: Fight) => fight.windup ? patterns[fight.windup.type] : null;

export function canAct(fight: Fight, action: FightAction) {
  if (fight.outcome || fight.strike || fight.tick < fight.dodgeUntil) return false;
  if (action in cost) return fight.tick >= fight.readyAt && fight.energy >= cost[action as keyof typeof cost];
  return true;
}

export function fightAction(fight: Fight, action: FightAction): Fight {
  if (!canAct(fight, action)) return fight;
  if (action === 'back') return { ...fight, x: Math.max(0, fight.x - 1), guardSince: null };
  if (action === 'forward') return { ...fight, x: Math.min(fight.rival - 1, fight.x + 1), guardSince: null };
  if (action === 'guard') return { ...fight, guardSince: fight.guardSince === null ? fight.tick : null, message: fight.guardSince === null ? 'Blok aktif. Blok tepat sebelum kena untuk menangkis.' : 'Blok dilepas.' };
  if (action === 'dodge') return { ...fight, x: Math.max(0, fight.x - 2), guardSince: null, energy: fight.energy - cost.dodge,
    dodgeUntil: fight.tick + 4, readyAt: fight.tick + 4, message: 'Elak aktif sesaat.' };
  const heavy = action === 'heavy';
  return { ...fight, strike: { type: action, at: fight.tick + (heavy ? 3 : 1) }, guardSince: null,
    energy: fight.energy - cost[action], readyAt: fight.tick + (heavy ? 8 : 4),
    message: heavy ? 'Menyiapkan serangan kuat…' : 'Menyiapkan serangan cepat…' };
}

function resolveStrike(fight: Fight, type: Attack): Fight {
  const heavy = type === 'heavy';
  if (fight.rival - fight.x > (heavy ? 1 : 2)) return { ...fight, strike: null, message: 'Meleset: lawan di luar jangkauan.' };
  const shield = enemyShield(fight);
  const damage = Math.min(fight.opponentHP, shield ? (heavy ? 8 : 3) : (heavy ? 30 : 15));
  const opponentHP = fight.opponentHP - damage;
  return { ...fight, opponentHP, strike: null,
    outcome: opponentHP === 0 ? 'win' : null,
    impact: { id: (fight.impact?.id ?? 0) + 1, at: fight.tick, to: 'opponent', damage },
    message: shield ? `Perisai lawan menahan serangan: ${damage} damage.` : `Serangan mengenai lawan: ${damage} damage.` };
}

export function fightTick(fight: Fight): Fight {
  if (fight.outcome) return fight;
  const tick = fight.tick + 1;
  let next = { ...fight, tick, energy: fight.guardSince === null && tick >= fight.readyAt ? Math.min(ENERGY, fight.energy + 6) : fight.energy };
  if (tick >= FIGHT_TICKS) return { ...next, outcome: 'time' };
  if (next.strike && tick >= next.strike.at) next = resolveStrike(next, next.strike.type);
  if (next.outcome) return next;
  if (next.windup) {
    if (tick < next.windup.at) return next;
    const pattern = patterns[next.windup.type];
    const dodge = tick < next.dodgeUntil;
    const hit = next.rival - next.x <= pattern.range && !dodge;
    const block = hit && pattern.blockable && next.guardSince !== null && next.energy >= 10;
    const parry = block && next.guardSince !== null && tick - next.guardSince <= 2;
    const damage = hit ? Math.min(next.playerHP, parry ? 0 : block ? 4 : pattern.damage) : 0;
    const playerHP = next.playerHP - damage;
    const recovery = parry ? 11 : pattern.recovery;
    return { ...next, playerHP, windup: null, rivalAt: tick + recovery, exposedUntil: tick + recovery,
      energy: block ? next.energy - 10 : next.energy,
      guardSince: hit && !block ? null : next.guardSince,
      // A clean hit interrupts windup, but blocking chip damage does not.
      strike: damage && !block ? null : next.strike,
      outcome: playerHP === 0 ? 'loss' : null,
      impact: damage ? { id: (next.impact?.id ?? 0) + 1, at: tick, to: 'player', damage } : next.impact,
      message: parry ? 'Tangkisan tepat! Lawan terbuka lebih lama.' : dodge ? 'Elakan tepat! Lawan terbuka.'
        : !hit ? 'Lawan meleset. Balas sebelum ia pulih.' : block ? `Blok menahan sebagian: ${damage} damage.` : `Tim terkena ${damage} damage.` };
  }
  if (tick < next.rivalAt) return next;
  const sequence = arenaOpponents[next.stage].pattern;
  const type = sequence[next.sequence % sequence.length];
  const pattern = patterns[type];
  if (next.rival - next.x > pattern.range) return { ...next, rival: next.rival - 1, rivalAt: tick + 3 };
  return { ...next, windup: { at: tick + pattern.delay, type }, sequence: next.sequence + 1,
    message: pattern.blockable ? `Isyarat: ${pattern.label}. Blok atau elak.` : `Isyarat: ${pattern.label}. Elak!` };
}
