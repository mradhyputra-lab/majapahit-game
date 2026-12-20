import { useEffect, useRef, useState } from 'react';
import { content as c } from './content';
import { PixelButton, RpgWindow, Toast } from './components';
import { FocusDialog, GameImage } from './game-ui';
import { MiniFrame, FlagIcon, SunSeal, arrowNavigation, useGameSound, useMiniToast } from './minigame-ui';
import { PalapaMap, MAP_HEIGHT, MAP_WIDTH } from './PalapaMap';
import { newMapRound, placeMapFlag, shuffled } from './minigame-logic';
import type { Game } from './App';
const m=c.minigames.map;
type Props={game:Game;menu:()=>void;next:()=>void;spendHint:()=>void;finish:(score:number,badge?:string)=>void};
export default function MinigameMap(p:Props) {
  const [started,setStarted]=useState(false);
  const [order]=useState(()=>shuffled(m.flags));
  const [round,setRound]=useState(newMapRound);
  const [selected,setSelected]=useState<string|null>(null);
  const [wrong,setWrong]=useState<string|null>(null);
  const [hints,setHints]=useState(0);
  const [highlight,setHighlight]=useState<string|null>(null);
  const [done,setDone]=useState(false);
  const settled=useRef(false);
  const sound=useGameSound(p.game.settings.sfx);
  const {toast,showToast}=useMiniToast();
  useEffect(()=>{if(!highlight)return;const t=setTimeout(()=>setHighlight(null),2000);return()=>clearTimeout(t);},[highlight,hints]);
  useEffect(()=>{if(!wrong)return;const t=setTimeout(()=>setWrong(null),650);return()=>clearTimeout(t);},[wrong]);
  const pick=(id:string)=>{if(done||round.placed.includes(id))return;setSelected(id);setWrong(null);sound('pickup');};
  const place=(id:string|null,target:string)=>{
    if(!id||done||settled.current)return;
    const result=placeMapFlag(round,id,target);
    if(!result.accepted)return;
    sound('drop');setRound(result.round);setSelected(null);setHighlight(null);
    if(result.correct){
      sound('correct');showToast(m.correct);
      if(result.round.placed.length===6){
        settled.current=true;setDone(true);
        p.finish(result.round.firstTry.length*5,result.round.firstTry.length===6?m.badge:undefined);
      }
    }else{sound('wrong');setWrong(id);showToast(m.wrong);}
  };
  const hint=()=>{
    if(!selected||hints>=2||p.game.pp<3||done)return;
    p.spendHint();setHints(n=>n+1);setHighlight(selected);
  };
  return <MiniFrame game={p.game} title={m.title} instruction={m.instruction} menu={p.menu}>
    <div className="palapa-board absolute left-10 right-10 top-[163px] h-[376px] overflow-hidden border-[8px] border-[#d0b478] bg-[#2a6fb0] shadow-[0_0_0_3px_#7e2a1c,inset_0_0_0_2px_#f2e2b8]">
      <PalapaMap complete={done}/>
      <div className="absolute inset-0" onKeyDown={arrowNavigation}>
        {m.flags.map((flag,index)=>{
          const planted=round.placed.includes(flag.id), lit=highlight===flag.id;
          return <button key={flag.id} aria-label={planted?flag.name:m.target.replace('{nomor}',String(index+1))} disabled={planted||done} onClick={()=>place(selected,flag.id)} onDragOver={e=>{e.preventDefault();e.dataTransfer.dropEffect='move';}} onDrop={e=>{e.preventDefault();place(e.dataTransfer.getData('text/plain'),flag.id);}} className={`absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center border-[3px] text-[30px] ${planted?'border-[#fff1a3] bg-[#765024]':'border-[#f2c14e] bg-[#14202f]/95 text-[#f2c14e] marker-glow'} ${lit?'outline-4 outline-offset-4 outline-[#fff6dc] shadow-[0_0_36px_#f2c14e]':''}`} style={{left:`${flag.x/MAP_WIDTH*100}%`,top:`${flag.y/MAP_HEIGHT*100}%`}}>
            {planted?<span className="motion-safe:animate-[plant_.4s_steps(4)]"><FlagIcon planted/></span>:'?'}
            {planted&&<span className="absolute left-1/2 top-[49px] flex -translate-x-1/2 items-center gap-1 whitespace-nowrap border-2 border-[#f2c14e] bg-[#7e2a1c] px-2 text-[23px] leading-7 text-[#fff6dc]"><SunSeal/>{flag.name}</span>}
          </button>;
        })}
      </div>
      {done&&<div aria-hidden="true" className="pointer-events-none absolute inset-16 rounded-full border-8 border-[#ffe397] motion-safe:animate-[gold-ripple_1.5s_ease-out_infinite]"/>}
    </div>
    <div className="flag-tray absolute left-10 right-10 top-[555px] flex h-[103px] items-center gap-3" onKeyDown={arrowNavigation}>
      {order.map(flag=><button key={flag.id} draggable={!round.placed.includes(flag.id)&&!done} disabled={round.placed.includes(flag.id)||done} aria-pressed={selected===flag.id} onDragStart={e=>{e.dataTransfer.setData('text/plain',flag.id);e.dataTransfer.effectAllowed='move';pick(flag.id);}} onClick={()=>pick(flag.id)} className={`flex h-[76px] min-w-0 flex-1 items-center justify-center gap-1 border-[3px] px-2 text-[26px] disabled:border-[#59624b] disabled:text-[#b7c3ad] ${selected===flag.id?'border-[#fff1a3] bg-[#754629] text-[#fff6dc]':'border-[#b99444] bg-[#1b2433]'} ${wrong===flag.id?'shake border-[#f09b7f]':''}`}>
        <FlagIcon/>{round.placed.includes(flag.id)?'✓ ':''}{flag.name}
      </button>)}
    </div>
    <div className="map-hint absolute right-12 top-[103px] flex items-center gap-3"><span className="text-[24px] text-[#f2e2b8]">{m.hintDetail.replace('{sisa}',String(2-hints))}</span><PixelButton className="!px-4 !py-2 !text-[12px]" disabled={!selected||hints>=2||p.game.pp<3||done} onClick={hint}>{m.hint}</PixelButton></div>
    {!started&&<div className="absolute inset-0 z-30 flex items-center justify-center bg-[#08121e]/80"><FocusDialog label={m.title}><RpgWindow className="flex w-[900px] items-center gap-8 !p-8"><GameImage asset="potret_gajah_mada" fallbackOnlyOnError className="h-[330px] w-[255px] shrink-0 border-2 border-[#f2c14e]"/><div><h2 className="mb-6 font-pixel text-[22px] leading-9 text-[#f2c14e]">{m.title}</h2><p className="mb-8 text-[31px] leading-9">{m.intro}</p><PixelButton onClick={()=>{setStarted(true);sound('pickup');}}>{c.start}</PixelButton></div></RpgWindow></FocusDialog></div>}
    {done&&<div className="absolute inset-0 z-30 flex items-center justify-center bg-[#08121e]/60"><FocusDialog label={m.complete}><RpgWindow className="w-[690px] space-y-8 text-center"><div className="flex justify-center"><SunSeal className="!h-16 !w-16"/></div><h2 className="game-title font-pixel text-[27px] leading-10">{m.complete}</h2><p className="text-[38px] text-[#f2c14e]">{c.minigames.score.replace('{score}',String(round.firstTry.length*5)).replace('{max}','30')}</p><PixelButton onClick={p.next}>{c.next}</PixelButton></RpgWindow></FocusDialog></div>}
    {toast&&<div className="pointer-events-none absolute inset-0 z-40"><Toast text={toast}/></div>}
  </MiniFrame>;
}
