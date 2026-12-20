import test from 'node:test';
import assert from 'node:assert/strict';
import { FLAG_IDS, newMapRound, placeMapFlag, placeTimelineCard, checkTimeline, shuffled } from './minigame-logic.ts';

test('six first-try placements score 30; an already planted flag cannot score again', () => {
  let round = newMapRound();
  for (const flag of FLAG_IDS) round = placeMapFlag(round, flag, flag).round;
  assert.equal(round.firstTry.length * 5, 30);
  assert.equal(round.placed.length, 6);
  const repeat = placeMapFlag(round, FLAG_IDS[0], FLAG_IDS[0]);
  assert.equal(repeat.accepted, false);
  assert.deepEqual(repeat.round, round);
});

test('a missed flag remains ineligible for first-try points after correction', () => {
  let round = placeMapFlag(newMapRound(), 'sunda', 'bali').round;
  round = placeMapFlag(round, 'sunda', 'seram').round;
  assert.deepEqual(round.missed, ['sunda']);
  for (const flag of FLAG_IDS) round = placeMapFlag(round, flag, flag).round;
  assert.equal(round.placed.length, 6);
  assert.equal(round.firstTry.length * 5, 25);
});

test('unrecognized or occupied targets do not mutate the map round', () => {
  const round = placeMapFlag(newMapRound(), 'bali', 'bali').round;
  assert.equal(placeMapFlag(round, 'sunda', 'bali').accepted, false);
  assert.equal(placeMapFlag(round, 'not-a-flag', 'seram').accepted, false);
});

test('timeline swaps occupied slots and moves cards into empty slots without duplicates', () => {
  assert.deepEqual(placeTimelineCard([0, 1, 2, 3], 0, 2), [2, 1, 0, 3]);
  assert.deepEqual(placeTimelineCard([0, null, 2, null], 0, 1), [null, 0, 2, null]);
  assert.deepEqual(placeTimelineCard([0, 1, null, null], 2, 1), [0, 2, null, null]);
  assert.deepEqual(placeTimelineCard([0, 1, 2, 3], 2, 2), [0, 1, 2, 3]);
});

test('timeline scoring uses the submitted arrangement, before revealing the solution', () => {
  assert.deepEqual(checkTimeline([0, 1, 2, 3]), { correct: [true, true, true, true], complete: true, score: 20 });
  assert.deepEqual(checkTimeline([0, 1, 3, 2]), { correct: [true, true, false, false], complete: false, score: 10 });
  assert.equal(checkTimeline([3, 2, 1, 0]).score, 0);
  assert.equal(checkTimeline([null, null, null, null]).complete, false);
});

test('shuffle preserves every flag and event and does not leave the original order', () => {
  for (let i = 0; i < 50; i++) {
    const output = shuffled(FLAG_IDS);
    assert.deepEqual([...output].sort(), [...FLAG_IDS].sort());
    assert.notDeepEqual(output, FLAG_IDS);
  }
});
