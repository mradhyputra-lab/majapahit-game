import test from 'node:test';
import assert from 'node:assert/strict';
import { duelCount, mapSlots, paregreg, quiz } from './challenge-content.ts';
import { assignTeam, bestStandings, comparePerformance, emptyTeam, formatDuration, gradeMap, placeTile, scoreFor, standingScore, validTeam, TOTAL } from './challenge-logic.ts';
import { FIGHT_TICKS, enemyShield, fightAction, fightTick, initialFight, warningFor } from './arena-logic.ts';

test('team registration requires four distinct names and accepts a fifth', () => {
  const four = ['Ayu', 'Bayu', 'Citra', 'Dewi'];
  assert.equal(emptyTeam().length, 5);
  assert.equal(validTeam([...four, '']), true);
  assert.equal(validTeam([...four, ' Eka ']), true);
  assert.equal(validTeam(['Ayu', 'Bayu', 'Citra', ' ', 'Eka']), false);
  assert.equal(validTeam([...four, ' ayu ']), false);
  assert.equal(validTeam([...four, 'Eka', 'Fajar']), false);
});

test('fixed team assignments follow input order and omit the optional recorder when blank', () => {
  const team = ['Ayu', 'Bayu', 'Citra', 'Dewi', ''];
  assert.deepEqual(assignTeam(team).map(role => [role.member, role.title]), [
    ['Ayu', 'Petarung'], ['Bayu', 'Navigator'], ['Citra', 'Juru Jawab'], ['Dewi', 'Pemeriksa Bukti'],
  ]);
  team[4] = ' Eka ';
  assert.deepEqual(assignTeam(team).at(-1).member, 'Eka');
  assert.equal(assignTeam(team).at(-1).title, 'Pencatat');
});

test('Challenge scores each answer once and can go negative', () => {
  assert.equal(TOTAL, 13);
  assert.equal(scoreFor([true, false, false, false]), -5);
  assert.equal(scoreFor(Array(TOTAL).fill(true)), 130);
  assert.equal(scoreFor(Array(TOTAL).fill(false)), -65);
});

test('moving a placed map tile swaps it instead of duplicating it', () => {
  let board = placeTile([null, 'tuban', null], 0, 'bajang');
  board = placeTile(board, 0, 'tuban');
  assert.deepEqual(board, ['tuban', 'bajang', null]);
  assert.deepEqual(gradeMap(board), [true, true, false]);
  assert.deepEqual(gradeMap(mapSlots.map(slot => slot.answer)), [true, true, true]);
});

test('leaderboard ranks points first, time second, and excludes untimed legacy results', () => {
  const start = [{ name: 'Ayu', correct: 5, seconds: 80 }, { name: 'Bayu', correct: 0, seconds: 1 }, { name: 'Citra', correct: 5, seconds: 60 }, { name: 'Lama', correct: 12 }, null];
  const unchanged = bestStandings(start, { name: ' ayu ', correct: 4, seconds: 20 });
  assert.deepEqual(unchanged.map(row => row.name), ['Citra', 'Ayu', 'Bayu']);
  assert.deepEqual(unchanged.map(standingScore), [10, 10, -65]);
  const improved = bestStandings(unchanged, { name: 'AYU', correct: 5, seconds: 40 });
  assert.deepEqual(improved.map(row => row.seconds), [40, 60, 1]);
  assert.equal(comparePerformance(improved[0], { ...improved[0], name: 'Gajah' }), 0);
});

test('duration supports classroom-length runs', () => {
  assert.equal(formatDuration(0), '00:00');
  assert.equal(formatDuration(75), '01:15');
  assert.equal(formatDuration(3660), '61:00');
});

test('only the two Perang Paregreg questions can open an arena', () => {
  assert.equal(duelCount, 2);
  assert.deepEqual(paregreg.map(item => item.duel), [0, 1]);
  assert.ok(paregreg.every(item => item.prompt.includes('Perang Paregreg')));
  assert.ok(quiz.every(item => item.duel === undefined));
  assert.ok(quiz.some(item => item.prompt.includes('1478')));
});

const tick = (fight, steps) => Array.from({ length: steps }).reduce(result => fightTick(result), fight);

test('arena respects attack windup, distance, stamina, and knockout', () => {
  const fight = initialFight();
  assert.equal(tick(fightAction(fight, 'heavy'), 3).opponentHP, 100);
  const near = { ...fight, x: 6 };
  const preparing = fightAction(near, 'heavy');
  assert.equal(preparing.energy, 75);
  assert.equal(preparing.opponentHP, 100);
  assert.equal(fightAction(preparing, 'light'), preparing);
  assert.equal(tick(preparing, 3).opponentHP, 70);
  const exhausted = { ...near, energy: 5 };
  assert.equal(fightAction(exhausted, 'light'), exhausted);
  assert.ok(fightTick(exhausted).energy > 5);
  const ko = fightTick(fightAction({ ...near, opponentHP: 10 }, 'light'));
  assert.equal(ko.opponentHP, 0);
  assert.equal(ko.outcome, 'win');
  assert.equal(fightTick(ko), ko);
});

test('Penyerbu is vulnerable to a precisely timed parry', () => {
  assert.equal(fightTick({ ...initialFight(), tick: 3 }).rival, 6);
  const windup = fightTick({ ...initialFight(), x: 6, tick: 3 });
  assert.equal(warningFor(windup).label, 'Serangan cepat');
  const contact = { ...windup, tick: 7 };
  assert.equal(fightTick(contact).playerHP, 81);
  assert.equal(fightTick({ ...contact, guardSince: 2 }).playerHP, 96);
  const parry = fightTick(fightAction(contact, 'guard'));
  assert.equal(parry.playerHP, 100);
  assert.ok(parry.exposedUntil > fightTick(contact).exposedUntil);
  assert.equal(fightTick({ ...contact, playerHP: 10 }).outcome, 'loss');
  assert.equal(fightTick({ ...initialFight(), tick: FIGHT_TICKS - 1 }).outcome, 'time');
});

test('Penjaga reduces damage outside recovery and requires an evade against its unblockable attack', () => {
  const armored = { ...initialFight(1), x: 6, tick: 3 };
  assert.equal(tick(fightAction(armored, 'heavy'), 3).opponentHP, 92);
  const windup = fightTick(armored);
  assert.equal(warningFor(windup).blockable, false);
  const contact = { ...windup, tick: 9 };
  assert.equal(fightTick(fightAction(contact, 'guard')).playerHP, 66);
  const dodged = fightTick(fightAction(contact, 'dodge'));
  assert.equal(dodged.playerHP, 100);
  assert.equal(dodged.energy, 81);
  assert.equal(enemyShield(dodged), false);
  assert.equal(tick(dodged, 11).windup.type, 'quick');
});

test('completed rounds persist across instances and fall back to memory when blocked', async () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const store = new Map();
  const setStorage = get => Object.defineProperty(globalThis, 'localStorage', { configurable: true, get });
  try {
    setStorage(() => ({ getItem: key => store.get(key), setItem: (key, value) => store.set(key, value) }));
    const first = await import('./challenge-logic.ts?save');
    assert.deepEqual(first.recordStanding('Kirana', [true], 90), []);
    assert.equal(store.size, 0);
    first.recordStanding('Kirana', Array(TOTAL).fill(true), 93, ['Ayu', 'Bayu', 'Citra', 'Dewi']);
    const second = await import('./challenge-logic.ts?reload');
    assert.deepEqual(second.loadStandings(), [{ name: 'Kirana', correct: TOTAL, seconds: 93, members: ['Ayu', 'Bayu', 'Citra', 'Dewi'] }]);
    setStorage(() => { throw new Error('storage blocked'); });
    const fallback = await import('./challenge-logic.ts?memory');
    fallback.recordStanding('Nara', Array(TOTAL).fill(false), 12);
    assert.deepEqual(fallback.loadStandings(), [{ name: 'Nara', correct: 0, seconds: 12 }]);
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  }
});
