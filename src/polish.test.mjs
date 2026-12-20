import test from 'node:test';
import assert from 'node:assert/strict';
import { content } from './content.ts';

test('every configured asset has an Indonesian image description and all five requested tips exist',()=>{
  assert.deepEqual(Object.keys(content.polish.alt).sort(),content.creditsScreen.rows.map(row=>row.key).sort());
  assert.equal(content.polish.tips.length,5);
  assert.ok(Object.values(content.polish.alt).every(text=>text.length>10&&!text.includes('_')));
});
test('panel, parchment and accent text pairs meet AA contrast',()=>{
  const luminance=hex=>{
    const rgb=hex.replace('#','').match(/../g).map(value=>parseInt(value,16)/255).map(value=>value<=.04045?value/12.92:((value+.055)/1.055)**2.4);
    return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
  };
  for(const [text,background] of [['#fff6dc','#1b2433'],['#f2c14e','#14202f'],['#231b15','#f2c14e'],['#14202f','#fff6dc'],['#aab1b5','#202b37'],['#fff6dc','#244b32'],['#fff6dc','#633328'],['#bcc4ba','#202c36']]){
    const values=[luminance(text),luminance(background)].sort((a,b)=>b-a);
    assert.ok((values[0]+.05)/(values[1]+.05)>=4.5,`${text} on ${background}`);
  }
});
test('pixel sounds cannot create audio before interaction and respect the SFX toggle',async()=>{
  const previous=Object.getOwnPropertyDescriptor(globalThis,'AudioContext');
  let created=0,started=0;
  class MockAudio {
    currentTime=0;
    destination={};
    constructor(){created++;}
    resume(){return Promise.resolve();}
    createOscillator(){return {type:'square',frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},start(){started++;},stop(){}};}
    createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}};}
  }
  Object.defineProperty(globalThis,'AudioContext',{configurable:true,value:MockAudio});
  try{
    const audio=await import('./pixel-audio.ts?test');
    audio.configurePixelAudio(true);audio.playPixelSound('toast');assert.equal(created,0);
    audio.unlockPixelAudio();audio.configurePixelAudio(false);audio.playPixelSound('correct');assert.equal(created,0);
    audio.configurePixelAudio(true);audio.playPixelSound('correct');assert.equal(created,1);assert.equal(started,2);
    audio.configurePixelAudio(false);audio.playPixelSound('wrong');assert.equal(started,2);
    audio.configurePixelAudio(true);
    for(const kind of ['hover','click','confirm','discovery','wrong','slash','level-up','toast','warning'])audio.playPixelSound(kind);
    assert.ok(started>10);assert.equal(created,1);
  }finally{
    if(previous)Object.defineProperty(globalThis,'AudioContext',previous);else delete globalThis.AudioContext;
  }
});
