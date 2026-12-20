import { useRef, useState } from 'react';
import { content as c } from './content';
import { PixelButton, RpgWindow } from './components';
import { FocusDialog, GameImage } from './game-ui';
import { MiniFrame, ScrollIcon, arrowNavigation, useGameSound } from './minigame-ui';
import { checkTimeline, placeTimelineCard, shuffled, type TimelineSlots } from './minigame-logic';
import type { Game } from './App';
import type { AssetKey } from './assets';
const t=c.minigames.timeline;
type Props={game:Game;menu:()=>void;next:()=>void;finish:(score:number,badge?:string)=>void};
function EventCard({id,year=false,compact=false}:{id:number;year?:boolean;compact?:boolean}) {
  const event=t.events[id];
  return <div className={`flex h-full w-full items-center ${compact?'gap-2 p-2 text-[22px]':'gap-3 p-3 text-[24px]'}`}>
    <div className={`flex shrink-0 items-center justify-center ${compact?'h-[72px] w-[54px]':'h-[88px] w-[68px]'}`}>{event.asset?<GameImage asset={event.asset as AssetKey} fallbackOnlyOnError className="h-full w-full"/>:<ScrollIcon/>}</div>
    <div className="min-w-0"><p className={`break-words text-left leading-[1.05] ${compact?'text-[22px]':'text-[24px]'}`}>{event.title}</p>{year&&<span className="mt-1 block text-center text-[24px] text-[#ffe19a]">{event.year}</span>}</div>
  </div>;
}
export default function MinigameTimeline(p:Props) {
  const [started,setStarted]=useState(false);
  const [order]=useState(()=>shuffled([0,1,2,3]));
  const [slots,setSlots]=useState<TimelineSlots>([null,null,null,null]);
  const [selected,setSelected]=useState<number|null>(null);
  const [attempts,setAttempts]=useState(0);
  const [feedback,setFeedback]=useState<boolean[]|null>(null);
  const [revealed,setRevealed]=useState<number[]>([]);
  const [result,setResult]=useState<{score:number;showAnswer:boolean}|null>(null);
  const settled=useRef(false);
  const sound=useGameSound(p.game.settings.sfx);
  const pick=(id:number)=>{if(result)return;setSelected(id);sound('pickup');};
  const place=(id:number,index:number)=>{
    if(result||id<0||id>3)return;
    setSlots(old=>placeTimelineCard(old,id,index));setSelected(null);setFeedback(null);sound('drop');
  };
  const check=()=>{
    if(slots.some(id=>id===null)||settled.current)return;
    const checked=checkTimeline(slots), attempt=attempts+1;
    setAttempts(attempt);setFeedback(checked.correct);setSelected(null);
    setRevealed(old=>[...new Set([...old,...slots.filter((id,index)=>id!==null&&checked.correct[index]) as number[]])]);
    sound(checked.complete?'correct':'wrong');
    if(checked.complete||attempt===2){
      settled.current=true;
      setResult({score:checked.score,showAnswer:!checked.complete});
      if(!checked.complete){setSlots([0,1,2,3]);setRevealed([0,1,2,3]);}
      p.finish(checked.score,checked.complete&&attempt===1?t.badge:undefined);
    }
  };
  const dropped=(data:string,index:number)=>{if(!data.trim())return;const id=Number(data);if(Number.isInteger(id))place(id,index);};
  return <MiniFrame game={p.game} title={t.title} instruction={t.instruction} menu={p.menu}>
    <div className="timeline-tray absolute left-10 right-10 top-[170px] grid h-[175px] grid-cols-4 gap-4" onKeyDown={arrowNavigation}>
      {order.map(id=><div key={id} className="min-w-0">{!slots.includes(id)&&<button draggable aria-pressed={selected===id} onClick={()=>pick(id)} onDragStart={e=>{e.dataTransfer.setData('text/plain',String(id));e.dataTransfer.effectAllowed='move';pick(id);}} className={`h-full w-full border-[3px] bg-[#1b2433] shadow-[4px_4px_0_#080f18] ${selected===id?'border-[#fff1a3] bg-[#4a3d2a]':'border-[#b99444]'}`}><EventCard id={id} year={revealed.includes(id)}/></button>}</div>)}
    </div>
    <div className="timeline-rail absolute left-20 right-20 top-[410px] h-2 bg-[#b99444]" aria-hidden="true"/>
    <div className="timeline-slots absolute left-10 right-10 top-[367px] grid grid-cols-4 gap-4" onKeyDown={arrowNavigation}>
      {t.slots.map((label,index)=><div key={label} className="min-w-0"><div className="relative mb-3 text-center text-[26px] text-[#f2e2b8]"><span className="bg-[#14202f] px-4">{label}</span><span className="mx-auto mt-1 block h-3 w-3 rotate-45 border-2 border-[#14202f] bg-[#f2c14e]"/></div>
        <button key={`${index}-${attempts}`} aria-label={slots[index]===null?label:`${label}: ${t.events[slots[index]!].title}${result||feedback?.[index]?', '+c.boss.correct:feedback?', '+c.boss.wrong:''}`} aria-pressed={selected!==null&&slots[index]===selected} draggable={slots[index]!==null&&!result} onDragStart={e=>{const id=slots[index];if(id===null)return;e.dataTransfer.setData('text/plain',String(id));e.dataTransfer.effectAllowed='move';pick(id);}} onDragOver={e=>{e.preventDefault();e.dataTransfer.dropEffect='move';}} onDrop={e=>{e.preventDefault();dropped(e.dataTransfer.getData('text/plain'),index);}} onClick={()=>{if(selected!==null)place(selected,index);else if(slots[index]!==null)pick(slots[index]!);}} className={`relative flex h-[176px] w-full items-center justify-center border-[3px] text-[30px] ${result?'border-[#8fc977] bg-[#253d2a]':feedback?feedback[index]?'border-[#8fc977] bg-[#253d2a]':'shake border-[#f09b7f] bg-[#542d29]':selected!==null&&slots[index]===selected?'border-[#fff1a3] bg-[#4a3d2a]':'border-[#b99444] bg-[#1b2433]'}`}>
          {(feedback||result)&&<span aria-hidden="true" className="absolute right-2 top-1 text-[26px] text-[#fff6dc]">{result||feedback?.[index]?'✓':'×'}</span>}
          {slots[index]===null?<span className="text-[#f2c14e]" aria-hidden="true">?</span>:<EventCard id={slots[index]!} compact year={!!result||revealed.includes(slots[index]!)}/>}
        </button>
      </div>)}
    </div>
    <div className="timeline-actions absolute bottom-14 left-10 right-10 flex items-center justify-between"><span className="text-[25px] text-[#f2e2b8]">{t.attempts.replace('{count}',String(2-attempts))}</span><PixelButton disabled={slots.some(id=>id===null)||!!result} onClick={check}>{t.check}</PixelButton></div>
    {!started&&<div className="absolute inset-0 z-30 flex items-center justify-center bg-[#08121e]/80"><FocusDialog label={t.title}><RpgWindow className="w-[780px] space-y-7 text-center"><div className="flex justify-center"><ScrollIcon/></div><h2 className="game-title font-pixel text-[24px] leading-10">{t.title}</h2><p className="text-[32px] leading-9">{t.intro}</p><PixelButton onClick={()=>{setStarted(true);sound('pickup');}}>{c.start}</PixelButton></RpgWindow></FocusDialog></div>}
    {result&&<div className="absolute inset-0 z-30 flex items-center justify-center bg-[#08121e]/75"><FocusDialog label={t.complete}><RpgWindow className={`${result.showAnswer?'w-[1140px]':'w-[760px]'} space-y-5 text-center`}>
      <h2 className="game-title font-pixel text-[26px] leading-10">{t.complete}</h2>
      <p className="text-[35px] text-[#f2c14e]">{c.minigames.score.replace('{score}',String(result.score)).replace('{max}','20')}</p>
      {result.showAnswer&&<div className="grid grid-cols-4 gap-3">{[0,1,2,3].map(id=><div key={id} className="h-[201px] border-2 border-[#b99444] bg-[#14202f]"><EventCard id={id} compact year/></div>)}</div>}
      <p className="text-[31px] text-[#f2e2b8]">{t.summary}</p>
      <PixelButton onClick={p.next}>{c.next}</PixelButton>
    </RpgWindow></FocusDialog></div>}
  </MiniFrame>;
}
