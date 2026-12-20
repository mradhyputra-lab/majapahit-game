import test from 'node:test';
import assert from 'node:assert/strict';
import { content as c } from './content.ts';
import { createBossRun, startBoss, answerBoss, useBossHint, advanceBoss, retryBoss, missionStars } from './boss-logic.ts';

const game = character => ({
  playerName: c.defaultName, playerCharacter: character, pp: character==='saudagar'?145:120, hearts: 0, hints: 0,
  artifactsFound: ['a','b','c','d','e'], topicsAsked: ['palapa','wilayah','raja','catatan'],
  minigame1Score: 30, minigame2Score: 20, bossScore: 0, missionsCompleted: [],
  unlockedLocations: ['trowulan'], cardsCollected: ['sumpah-palapa'], badges: [],
  settings: { music: true, sfx: false, textSize: 'normal', reduceMotion: true },
});
const answer = (state, chosen, elapsed = 1000) => answerBoss(state.game, state.run, c.boss.questions[state.run.index], chosen, elapsed, c.boss.perfectBadge);
const next = state => advanceBoss(state.game, state.run, c.result.ranks);

test('five question images, option ordering, and correct positions match the supplied data', () => {
  assert.equal(c.boss.questions.length, 5);
  assert.deepEqual(c.boss.questions.map(q => q.correct), [1,3,2,0,2]);
  assert.deepEqual(c.boss.questions.map(q => q.image), ['potret_gajah_mada',null,null,'foto_buah_maja','foto_wringin_lawang']);
  assert.ok(c.boss.questions.every(q => q.options.length === 4 && q.explanation.length > 0));
});

test('starting restores character-specific hearts and hints without changing banked PP', () => {
  for (const [character,hearts,hints] of [['pelajar',3,2],['bhayangkara',4,1],['saudagar',3,1]]) {
    const state=startBoss(game(character),createBossRun());
    assert.equal(state.game.hearts,hearts);assert.equal(state.game.hints,hints);
    assert.equal(state.run.combo,0);assert.equal(state.game.bossScore,0);assert.equal(state.game.pp,game(character).pp);
  }
});

test('fast-answer boundary is eight seconds and expired clicks count as timeouts', () => {
  const state=startBoss(game('pelajar'),createBossRun());
  assert.equal(answer(state,1,8000).game.bossScore,15);
  assert.equal(answer(state,1,8001).game.bossScore,10);
  const expired=answer(state,1,15000);
  assert.equal(expired.game.hearts,2);assert.equal(expired.game.bossScore,0);
  assert.equal(expired.run.answer.timeout,true);
});

test('answers are locked during feedback and cannot grant PP twice', () => {
  const state=answer(startBoss(game('pelajar'),createBossRun()),1);
  const duplicate=answer(state,1);
  assert.equal(duplicate.game.pp,135);assert.equal(duplicate.run.correctCount,1);
  assert.equal(duplicate.run,state.run);
});

test('50:50 removes exactly two wrong choices, costs one hint, and is limited per question', () => {
  let state=startBoss(game('pelajar'),createBossRun());
  state=useBossHint(state.game,state.run,c.boss.questions[0],()=>.4);
  assert.equal(state.game.hints,1);assert.equal(state.run.eliminated.length,2);
  assert.equal(new Set(state.run.eliminated).size,2);
  assert.ok(!state.run.eliminated.includes(1));
  assert.equal(useBossHint(state.game,state.run,c.boss.questions[0]).game.hints,1);
  assert.equal(answer(state,state.run.eliminated[0]).run.status,'active');
  state=next(answer(state,1));
  assert.deepEqual(state.run.eliminated,[]);
  assert.equal(useBossHint(state.game,state.run,c.boss.questions[1]).game.hints,0);
});

test('five fast correct answers grant 75 boss PP, one 15 PP perfect bonus, and mission completion', () => {
  let state=startBoss(game('pelajar'),createBossRun());
  for (const question of c.boss.questions) state=next(answer(state,question.correct));
  assert.equal(state.game.bossScore,75);assert.equal(state.run.perfectBonus,15);
  assert.equal(state.run.creditedPP,90);assert.equal(state.game.pp,210);
  assert.equal(state.run.combo,5);assert.equal(state.run.status,'success');
  assert.deepEqual(state.game.missionsCompleted,['trowulan']);
  assert.ok(state.game.badges.includes(c.boss.perfectBadge));
  assert.ok(state.game.badges.includes(c.result.ranks[2]));
  assert.equal(next(state).game.pp,210);
});

test('wrong answers break combo; a surviving non-perfect run still completes the mission', () => {
  let state=startBoss(game('bhayangkara'),createBossRun());
  state=next(answer(state,1));assert.equal(state.run.combo,1);
  state=next(answer(state,0));assert.equal(state.run.combo,0);
  for (let i=2;i<5;i++) state=next(answer(state,c.boss.questions[i].correct,9000));
  assert.equal(state.run.status,'success');assert.equal(state.game.hearts,3);
  assert.equal(state.run.perfectBonus,0);assert.equal(state.game.bossScore,45);
  assert.ok(!state.game.badges.includes(c.boss.perfectBadge));
});

test('a failed attempt can be retried without removing exploration or mini-game PP', () => {
  let state=startBoss(game('pelajar'),createBossRun());
  state=next(answer(state,1));
  state=next(answer(state,null,15000));
  state=next(answer(state,0));
  state=next(answer(state,1));
  assert.equal(state.run.status,'failed');assert.equal(state.game.hearts,0);
  assert.equal(state.game.pp,135);assert.equal(state.run.creditedPP,15);
  const withNewDiscovery={...state.game,pp:145,artifactsFound:[...state.game.artifactsFound,'new']};
  const retried=retryBoss(withNewDiscovery,state.run);
  assert.equal(retried.game.pp,130);assert.equal(retried.game.bossScore,0);
  assert.equal(retried.game.minigame1Score,30);assert.equal(retried.game.minigame2Score,20);
  assert.deepEqual(retried.game.artifactsFound,withNewDiscovery.artifactsFound);
  assert.deepEqual(retried.game.missionsCompleted,[]);
  assert.equal(retried.run.status,'intro');
});

test('replaying replaces the previous boss contribution, including the perfect bonus', () => {
  let state=startBoss(game('pelajar'),createBossRun());
  for (const question of c.boss.questions) state=next(answer(state,question.correct));
  const replay=retryBoss(state.game,state.run);
  assert.equal(replay.game.pp,120);assert.equal(replay.game.bossScore,0);
  assert.ok(replay.game.badges.includes(c.boss.perfectBadge));
  assert.deepEqual(replay.game.missionsCompleted,['trowulan']);
});

test('rank thresholds are inclusive at 100 and 150 PP', () => {
  assert.deepEqual([0,99,100,149,150,210].map(missionStars),[1,1,2,2,3,3]);
});
