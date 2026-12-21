import { useEffect, useState } from 'react';
import { content } from './content';
import { PixelButton, RpgWindow } from './components';
import { FocusDialog, GameImage } from './game-ui';
import { useNotifications } from './game-systems';

const c=content.trowulan;
type Props={name:string;topics:string[];completed:boolean;reduced:boolean;ask:(id:string)=>void;knowledge:()=>void;repeat:()=>void;close:()=>void};
type Phase='intro'|'choices'|'topic'|'gift'|'repeat';
export default function Dialogue(p:Props) {
  const [phase,setPhase]=useState<Phase>(p.completed?'repeat':'intro');
  const [line,setLine]=useState(0);
  const [selected,setSelected]=useState(0);
  const [letters,setLetters]=useState(0);
  const notify=useNotifications();
  const text=(phase==='intro'?c.intro[line]:phase==='topic'?c.topics[selected].text:phase==='gift'?c.gift:phase==='repeat'?c.repeatLine:'').replace('{nama}',p.name);
  useEffect(()=>{setLetters(p.reduced?text.length:0);if(p.reduced)return;const timer=setInterval(()=>setLetters(n=>Math.min(text.length,n+1)),30);return()=>clearInterval(timer);},[text,p.reduced]);
  useEffect(()=>{
    const selector=phase==='choices'?'button[data-dialogue-topic]:not(:disabled)':'button[data-advance]';
    document.querySelector<HTMLButtonElement>(selector)?.focus({preventScroll:true});
  },[phase]);
  const advance=()=>{
    if(letters<text.length){setLetters(text.length);return;}
    if(phase==='intro'){if(line<3)setLine(n=>n+1);else setPhase('choices');}
    else if(phase==='topic'){p.ask(c.topics[selected].id);notify(c.topicReward);setPhase('choices');}
    else if(phase==='gift')p.knowledge();
  };
  const previous=()=>{if(phase==='intro' && line>0)setLine(n=>n-1);else if(phase==='choices'){setLine(3);setPhase('intro');}else if(phase==='topic'||phase==='gift')setPhase('choices');};
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      if((e.key===' '||e.key==='Enter') && phase!=='choices' && phase!=='repeat' && (!(e.target instanceof HTMLButtonElement)||e.target.dataset.advance==='true')){
        e.preventDefault();if(!e.repeat)advance();
      }
    };
    window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);
  });
  const asked=c.topics.filter(t=>p.topics.includes(t.id)).length;
  return <div className="absolute inset-0 z-30 bg-[#08121e]/75"><FocusDialog label={c.npc} close={p.close} className="absolute inset-0">
    <div className="absolute left-20 top-14 w-[300px]">
      <RpgWindow className="!p-3"><GameImage asset="potret_gajah_mada" fallbackOnlyOnError className="dialogue-portrait-image h-[314px] sepia-[.3]"/></RpgWindow>
      <div className="mt-3 border-2 border-[#b99444] bg-[#14202f] px-2 py-1 text-center text-[26px] text-[#f2c14e]">{c.npc}</div>
    </div>
    {phase==='choices' && <RpgWindow className="dialogue-choices absolute right-16 top-16 flex w-[700px] flex-col gap-3">
      {c.topics.map((t,i)=><button data-dialogue-topic key={t.id} disabled={p.topics.includes(t.id)} onClick={()=>{setSelected(i);setPhase('topic');}} className="flex min-h-14 w-full items-center gap-4 border-2 border-[#b99444] bg-[#14202f] px-4 py-2 text-left text-[26px] text-[#fff6dc] enabled:hover:border-[#f2c14e] enabled:hover:bg-[#344134] disabled:border-[#5e7359] disabled:text-[#bcd2b1]"><span className="text-[#f2c14e]">{p.topics.includes(t.id)?'✓':'▸'}</span>{t.title}</button>)}
      <PixelButton className="w-full" disabled={asked<2} onClick={()=>setPhase('gift')}>{c.ready}</PixelButton>
    </RpgWindow>}
    {phase==='repeat' && <RpgWindow className="absolute right-16 top-40 flex w-[700px] gap-4"><PixelButton onClick={p.repeat}>{c.repeat}</PixelButton><PixelButton onClick={p.close}>{content.close}</PixelButton></RpgWindow>}
    <RpgWindow className="dialogue-text absolute bottom-8 left-12 right-12 flex min-h-[224px] flex-col justify-between !px-8 !py-5">
      <div className="flex cursor-pointer items-start gap-5" onClick={()=>phase!=='choices'&&phase!=='repeat'&&advance()}>
        <p className="min-h-[110px] flex-1 text-[29px] leading-[1.2]">{phase==='choices'?c.intro[3]:text.slice(0,letters)}</p>
        {phase==='topic'&&selected===2&&<GameImage asset="potret_hayam_wuruk" fallbackOnlyOnError className="h-[130px] w-[112px] shrink-0 border-2 border-[#b99444]"/>}
      </div>
      <div className="mt-3 flex items-center justify-between">
        <PixelButton className="!text-[12px]" disabled={phase==='repeat'||(phase==='intro'&&line===0)} onClick={previous}>{c.previous}</PixelButton>
        {phase!=='choices'&&phase!=='repeat'&&<button data-advance="true" onClick={advance} className="npc-bounce min-h-12 px-4 text-[27px] text-[#f2c14e]">{c.next}</button>}
      </div>
    </RpgWindow>
  </FocusDialog></div>;
}
