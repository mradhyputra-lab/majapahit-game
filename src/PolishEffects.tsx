import { memo, useEffect, useRef, useState } from 'react';
import { assets } from './assets';
import { content as c } from './content';
import { SunSeal } from './minigame-ui';
import { useMediaQuery } from './presentation';
import { configurePixelAudio, playPixelSound, unlockPixelAudio } from './pixel-audio';
import type { Game, Screen } from './App';

let loadedInMemory=false;
export function useBootSequence(){
  const [loading,setLoading]=useState(()=>{if(loadedInMemory)return false;try{return sessionStorage.getItem('majapahit-visuals-ready')!=='1';}catch{return true;}});
  const [progress,setProgress]=useState(0);
  const [tip]=useState(()=>c.polish.tips[Math.floor(Math.random()*c.polish.tips.length)]);
  useEffect(()=>{
    if(!loading)return;
    let disposed=false,finished=0,completed=false;const started=performance.now(),timers:ReturnType<typeof setTimeout>[]=[];
    const complete=()=>{if(disposed||completed)return;completed=true;setProgress(100);timers.push(setTimeout(()=>{if(disposed)return;loadedInMemory=true;try{sessionStorage.setItem('majapahit-visuals-ready','1');}catch{/* In-memory fallback. */}setLoading(false);},Math.max(100,700-(performance.now()-started))));};
    const image=(src:string)=>new Promise<void>(resolve=>{const img=new Image();img.onload=()=>resolve();img.onerror=()=>resolve();img.src=src;if(img.complete)resolve();});
    const tasks=[document.fonts?.ready||Promise.resolve(),image(assets.keyart_pahlawan),image(assets.potret_gajah_mada)];
    Promise.allSettled(tasks.map(task=>Promise.resolve(task).finally(()=>{if(!disposed&&!completed)setProgress(Math.round(++finished/tasks.length*90));}))).then(complete);
    timers.push(setTimeout(complete,1800));
    return()=>{disposed=true;timers.forEach(clearTimeout);};
  },[loading]);
  return {loading,progress,tip};
}
export function usePresentationAudio(game:Game){
  const previous=useRef({pp:game.pp,found:game.artifactsFound.length,badges:game.badges.length});
  useEffect(()=>configurePixelAudio(game.settings.sfx),[game.settings.sfx]);
  useEffect(()=>{
    const activate=()=>unlockPixelAudio();
    const button=(target:EventTarget|null)=>target instanceof Element?target.closest<HTMLButtonElement>('button:not(:disabled)'):null;
    const hover=(event:PointerEvent)=>{const el=button(event.target);if(el&&!el.contains(event.relatedTarget as Node|null))playPixelSound('hover');};
    const click=(event:MouseEvent)=>{const el=button(event.target);if(el&&!el.closest('[inert]'))playPixelSound(el.closest('[role="dialog"]')?'confirm':'click');};
    document.addEventListener('pointerdown',activate,true);document.addEventListener('keydown',activate,true);
    document.addEventListener('pointerover',hover);document.addEventListener('click',click);
    return()=>{document.removeEventListener('pointerdown',activate,true);document.removeEventListener('keydown',activate,true);document.removeEventListener('pointerover',hover);document.removeEventListener('click',click);};
  },[]);
  useEffect(()=>{
    const old=previous.current;
    if(game.artifactsFound.length>old.found)playPixelSound('discovery');
    if(game.badges.length>old.badges||Math.floor(game.pp/50)>Math.floor(old.pp/50))playPixelSound('level-up');
    previous.current={pp:game.pp,found:game.artifactsFound.length,badges:game.badges.length};
  },[game.pp,game.artifactsFound.length,game.badges.length]);
}
export function usePresentationPreferences(requested:boolean){
  const system=useMediaQuery('(prefers-reduced-motion: reduce)');
  const portrait=useMediaQuery('(max-width: 699px) and (orientation: portrait)');
  return {reduced:requested||system,portrait};
}
const DissolveTiles=memo(function DissolveTiles(){
  return <div className="absolute inset-0 grid grid-cols-16" aria-hidden="true" style={{gridTemplateRows:'repeat(9,1fr)'}}>{Array.from({length:144},(_,i)=><span key={i} className="dissolve-tile bg-[#14202f]" style={{animationDelay:`${(i*47)%101}ms`}}/>)}</div>;
});
export function ScreenDissolve({screen,reduced}:{screen:Screen;reduced:boolean}){
  const previous=useRef(screen),[serial,setSerial]=useState(0),[visible,setVisible]=useState(false);
  useEffect(()=>{if(previous.current===screen)return;previous.current=screen;setSerial(n=>n+1);setVisible(true);const timer=setTimeout(()=>setVisible(false),reduced?140:400);return()=>clearTimeout(timer);},[screen]);
  if(!visible)return null;
  return <div key={serial} className="pointer-events-none absolute inset-0 z-[85]" aria-hidden="true">{reduced?<div className="quick-screen-fade absolute inset-0 bg-[#14202f]"/>:<DissolveTiles/>}</div>;
}
export function LoadingScreen({progress,tip}:{progress:number;tip:string}){
  return <div role="status" aria-label={c.title.join(' ')} className="absolute inset-0 z-[120] flex flex-col items-center justify-center gap-9 bg-[#14202f] p-20">
    <SunSeal className="!h-28 !w-28"/><div role="progressbar" aria-label={c.title.join(' ')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} className="h-5 w-[520px] border-[3px] border-[#b99444] bg-[#1b2433] p-0.5"><div className="h-full bg-[#f2c14e]" style={{width:`${progress}%`}}/></div><p className="max-w-[850px] text-center text-[30px] leading-9 text-[#fff6dc]">{tip}</p>
  </div>;
}
export function PortraitNotice({visible}:{visible:boolean}){
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{if(visible)ref.current?.focus();},[visible]);
  if(!visible)return null;
  return <div ref={ref} tabIndex={-1} role="status" className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-8 bg-[#0e1420] px-8 text-center text-[#fff6dc]"><SunSeal className="!h-20 !w-20"/><p className="max-w-sm text-[30px] leading-9">{c.polish.rotate}</p></div>;
}
export function LocationBanner(){
  const [visible,setVisible]=useState(true);
  useEffect(()=>{const timer=setTimeout(()=>setVisible(false),2000);return()=>clearTimeout(timer);},[]);
  if(!visible)return null;
  return <div role="status" className="location-banner pointer-events-none absolute left-1/2 top-7 z-20 w-[440px] -translate-x-1/2 border-y-[3px] border-[#f2c14e] bg-[#14202f]/95 px-6 py-3 text-center shadow-[0_5px_0_#14202f80]"><h2 className="font-pixel text-[23px] text-[#f2c14e]">{c.polish.location}</h2><p className="mt-2 text-[25px]">{c.polish.locationSubtitle}</p></div>;
}
