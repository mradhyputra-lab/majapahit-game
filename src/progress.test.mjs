import test from 'node:test';
import assert from 'node:assert/strict';
import { withScores, scoreParts } from './score.ts';
const initial = {
  playerName:'Pengembara',playerCharacter:'pelajar',pp:0,hearts:3,hints:2,
  artifactsFound:[],topicsAsked:[],minigame1Score:0,minigame2Score:0,bossScore:0,
  missionsCompleted:[],unlockedLocations:['trowulan'],cardsCollected:[],badges:[],
  settings:{music:true,sfx:false,textSize:'normal',reduceMotion:false},
};
const complete = () => ({
  ...initial,hasProgress:true,prologSeen:true,gajahMet:true,
  artifactsFound:['wringin-lawang','bajang-ratu','uang-kepeng','buah-maja','relief-prajurit'],
  topicsAsked:['palapa','wilayah','raja','catatan'],
  minigame1Score:30,minigame2Score:20,bossScore:75,perfectBonus:15,mapHintCost:0,
  missionsCompleted:['trowulan'],earnedStars:3,cardsCollected:['sumpah-palapa'],
});
let serial=0;
async function service() { return import(`./progress.ts?test=${++serial}`); }
async function withStorage(storage,run) {
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,get:()=>storage});
  try { return await run(); }
  finally { if(old)Object.defineProperty(globalThis,'localStorage',old);else delete globalThis.localStorage; }
}
test('PP is derived from unique discoveries, topics, and the six score components',()=>{
  const game=withScores({...complete(),pp:99999});
  assert.equal(game.pp,210);
  assert.deepEqual(scoreParts(game),{discoveries:50,topics:20,map:30,timeline:20,boss:75,perfect:15,hintCost:0});
  assert.equal(withScores({...game,artifactsFound:[...game.artifactsFound,'wringin-lawang']}).pp,210);
});
test('replaying either mini-game replaces its score and preserves all other parts',()=>{
  let game=withScores(complete());
  game=withScores({...game,minigame1Score:10,pp:game.pp+10});
  assert.equal(game.pp,190);
  game=withScores({...game,minigame2Score:5,pp:game.pp+5});
  assert.equal(game.pp,175);
  assert.equal(withScores({...game,minigame2Score:5}).pp,175);
});
test('merchant discovery points and hint costs are accounted for without repeat inflation',()=>{
  const game=withScores({...complete(),playerCharacter:'saudagar',mapHintCost:6});
  assert.equal(game.discoveriesScore,75);assert.equal(game.pp,229);
  assert.equal(withScores({...game,minigame1Score:30}).pp,229);
});
test('completion unlocks only the Tuban teaser and keeps the earned star count',()=>{
  const game=withScores({...complete(),unlockedLocations:['trowulan','desa','penataran']});
  assert.deepEqual(game.unlockedLocations,['trowulan','tuban']);assert.equal(game.earnedStars,3);
  assert.deepEqual(withScores(initial).unlockedLocations,['trowulan']);
});
test('save and load round-trip the global state and recompute untrusted PP',async()=>{
  const data=new Map();
  await withStorage({getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},async()=>{
    const api=await service(),game=withScores(complete());
    api.saveProgress(game);
    const raw=JSON.parse(data.get(api.PROGRESS_KEY));raw.game.pp=99999;
    data.set(api.PROGRESS_KEY,JSON.stringify(raw));
    const loaded=api.loadProgress(initial);
    assert.equal(loaded.pp,210);assert.equal(loaded.prologSeen,true);assert.equal(loaded.gajahMet,true);
    assert.ok(loaded.artifactsFound.includes('segaran'));
    assert.ok(!loaded.artifactsFound.includes('relief-prajurit'));
    assert.equal(loaded.hasProgress,true);assert.deepEqual(loaded.cardsCollected,['sumpah-palapa']);
    api.clearProgress();assert.equal(data.has(api.PROGRESS_KEY),false);assert.equal(api.loadProgress(initial),null);
  });
});
test('blocked storage falls back to memory for reads, writes, continue, and deletion',async()=>{
  await withStorage({getItem:()=>{throw Error('blocked');},setItem:()=>{throw Error('blocked');},removeItem:()=>{throw Error('blocked');}},async()=>{
    const api=await service();assert.equal(api.loadProgress(initial),null);
    const game=withScores(complete());assert.doesNotThrow(()=>api.saveProgress(game));
    assert.equal(api.loadProgress(initial).pp,210);
    assert.doesNotThrow(()=>api.clearProgress());assert.equal(api.loadProgress(initial),null);
  });
});
test('corrupt and malformed saves do not crash the game or restore impossible values',async()=>{
  await withStorage({getItem:()=>'{broken',setItem:()=>{},removeItem:()=>{}},async()=>{
    const api=await service();assert.equal(api.loadProgress(initial),null);
    assert.equal(api.restoreGame({playerName:'x',playerCharacter:'unknown'},initial),null);
    const restored=api.restoreGame({...complete(),playerName:'NamaSangatPanjang',hearts:999,hints:999,bossScore:999,minigame1Score:999,artifactsFound:['wringin-lawang','wringin-lawang','invalid'],pp:Infinity},initial);
    assert.equal(restored.playerName.length,12);assert.equal(restored.hearts,4);assert.equal(restored.hints,2);
    assert.equal(restored.bossScore,75);assert.equal(restored.minigame1Score,30);
    assert.deepEqual(restored.artifactsFound,['wringin-lawang']);assert.ok(Number.isFinite(restored.pp));
  });
});
