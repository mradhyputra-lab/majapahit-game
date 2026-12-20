import { useEffect, useRef, useState } from 'react';
import { content as c } from './content';
import { Heart, PixelButton, RpgWindow, Sprite } from './components';
import { FocusDialog, GameImage } from './game-ui';
import { QUESTION_TIME, type BossRun } from './boss-logic';
import { useBossSound } from './boss-sound';
import BattleBackdrop from './BattleBackdrop';
import BossFeedback from './BossFeedback';
import MissionResult from './MissionResult';
import type { AssetKey } from './assets';
import type { Game, Screen } from './App';
import { useSuspended } from './game-systems';
import { AnimatedNumber } from './presentation';

type Props={
  game:Game;run:BossRun;screen:'boss'|'feedback'|'result';go:(screen:Screen)=>void;
  start:()=>void;answer:(chosen:number|null,elapsed:number)=>void;hint:()=>void;next:()=>void;
};
export default function BossMission(p:Props) {
  const [remaining,setRemaining]=useState(QUESTION_TIME);
  const [heartPulse,setHeartPulse]=useState(false);
  const oldHearts=useRef(p.game.hearts);
  useEffect(()=>{const lost=p.game.hearts<oldHearts.current;oldHearts.current=p.game.hearts;if(!lost)return;setHeartPulse(true);const timer=setTimeout(()=>setHeartPulse(false),400);return()=>clearTimeout(timer);},[p.game.hearts]);
  const deadline=useRef(0),locked=useRef(true),warned=useRef(false);
  const clockIndex=useRef(-1),remainingRef=useRef(QUESTION_TIME);
  const stage=useRef<HTMLDivElement>(null);
  const {play,unlock}=useBossSound(p.game.settings.sfx);
  const question=c.boss.questions[p.run.index];
  const paused=useSuspended();
  const active=p.run.status==='active'&&p.screen==='boss'&&!paused;
  const answerRef=useRef(p.answer);answerRef.current=p.answer;
  const activeRef=useRef(active);activeRef.current=active;
  const submit=(chosen:number|null)=>{
    if(!activeRef.current||locked.current)return;
    if(chosen!==null&&p.run.eliminated.includes(chosen))return;
    locked.current=true;
    const elapsed=Math.max(0,QUESTION_TIME-(deadline.current-performance.now()));
    answerRef.current(chosen,elapsed);
  };
  const submitRef=useRef(submit);submitRef.current=submit;
  useEffect(()=>{
    if(!active){locked.current=true;if(p.run.status==='intro'){setRemaining(QUESTION_TIME);remainingRef.current=QUESTION_TIME;clockIndex.current=-1;}return;}
    locked.current=false;
    if(clockIndex.current!==p.run.index){remainingRef.current=QUESTION_TIME;warned.current=false;clockIndex.current=p.run.index;}
    deadline.current=performance.now()+remainingRef.current;setRemaining(remainingRef.current);
    stage.current?.focus({preventScroll:true});
    const tick=()=>{
      const left=Math.max(0,deadline.current-performance.now());remainingRef.current=left;setRemaining(left);
      if(left<=5000&&!warned.current){warned.current=true;play('warning');}
      if(left===0)submitRef.current(null);
    };
    const interval=setInterval(tick,60);
    return()=>{remainingRef.current=Math.max(0,deadline.current-performance.now());clearInterval(interval);};
  },[active,p.run.index,p.run.status,play]);
  useEffect(()=>{
    const answer=p.run.answer;if(p.run.status!=='feedback'||!answer)return;
    if(answer.correct){play('correct');play('slash');}else play('wrong');
  },[p.run.status,p.run.index,play]);
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      if(!active||e.repeat)return;
      const k=e.key.toUpperCase();
      const index=/^[1-4]$/.test(k)?Number(k)-1:c.boss.letters.indexOf(k);
      if(index>=0){e.preventDefault();submitRef.current(index);}
    };
    window.addEventListener('keydown',key);
    return()=>window.removeEventListener('keydown',key);
  },[active]);
  if(p.screen==='result')return <MissionResult game={p.game} run={p.run} go={p.go}/>;
  const answered=p.run.status==='feedback',correct=!!p.run.answer?.correct;
  const color=c.characters.find(ch=>ch.id===p.game.playerCharacter)?.color;
  const maxHearts=p.game.playerCharacter==='bhayangkara'?4:3;
  const seconds=Math.ceil(remaining/1000);
  const timerColor=remaining>8000?'#8bc67d':remaining>4000?'#f2c14e':'#e98769';
  return <div ref={stage} tabIndex={-1} className={`boss-scene absolute inset-0 overflow-hidden bg-[#14202f] outline-none ${answered&&!correct?'motion-safe:animate-[battle-shake_.35s_steps(4)]':''}`}>
    <BattleBackdrop/>
    <RpgWindow className="absolute left-1/2 top-3 flex h-[108px] w-[440px] -translate-x-1/2 items-center gap-5 !px-4 !py-2">
      <div className="relative"><GameImage asset="potret_gajah_mada" fallbackOnlyOnError className="h-[84px] w-[74px] border-2 border-[#b99444]"/>
        {answered&&correct&&<svg className="pointer-events-none absolute -inset-4 h-[120px] w-[110px] opacity-0 motion-safe:animate-[boss-slash_.5s_steps(4)]" viewBox="0 0 100 100" aria-hidden="true"><path d="M95 3L24 88 7 97 66 25Z" fill="#fff6dc"/><path d="M95 3L24 88 7 97" fill="none" stroke="#f2c14e" strokeWidth="5"/></svg>}
      </div>
      <div className="flex-1"><p className="mb-2 text-[25px] text-[#f2e2b8]">{c.boss.understanding}</p><div role="progressbar" aria-label={c.boss.understanding} aria-valuemin={0} aria-valuemax={5} aria-valuenow={5-p.run.correctCount} className="flex gap-2">{[0,1,2,3,4].map(i=><span key={i} className={`h-6 flex-1 border-2 border-[#b99444] ${i<5-p.run.correctCount?'bg-[#f2c14e]':'bg-[#14202f]'}`}/>)}</div></div>
    </RpgWindow>
    <div className="absolute left-16 right-16 top-[125px] flex justify-between text-[24px] text-[#f2e2b8]"><span>{p.run.index+1}/5</span><span aria-live="off">{c.boss.time.replace('{seconds}',String(seconds))}</span></div>
    <div role="progressbar" aria-label={c.boss.time.replace('{seconds}',String(seconds))} aria-valuemin={0} aria-valuemax={15} aria-valuenow={seconds} className="absolute left-16 right-16 top-[162px] h-4 border-2 border-[#c9b778] bg-[#101821]"><div className="h-full" style={{width:`${remaining/QUESTION_TIME*100}%`,background:timerColor}}/></div>
    <RpgWindow className="boss-question absolute left-16 right-16 top-[194px] flex h-[202px] items-center gap-8 !p-5">
      {question.image&&<div className="-rotate-2 bg-[#fff6dc] p-2 pb-4 shadow-[4px_4px_0_#101821]"><GameImage asset={question.image as AssetKey} fallbackOnlyOnError className="h-[132px] w-[212px]"/></div>}
      <h1 className="flex-1 !font-['VT323'] text-[33px] leading-9 text-[#fff6dc]">{question.question}</h1>
    </RpgWindow>
    <div className="boss-answers absolute left-16 right-16 top-[414px] grid grid-cols-2 gap-3">
      {question.options.map((option,index)=>{
        const eliminated=p.run.eliminated.includes(index);
        const isCorrect=answered&&index===question.correct,chosen=answered&&index===p.run.answer?.chosen;
        return <button key={`${p.run.index}-${index}`} aria-label={`${c.boss.letters[index]}. ${option}${isCorrect?', '+c.boss.correct:chosen?', '+c.boss.wrong:''}`} aria-pressed={chosen} disabled={!active||eliminated} onClick={()=>submit(index)} className={`boss-answer flex min-h-[82px] items-center gap-4 border-[3px] px-5 py-3 text-left text-[26px] leading-7 ${isCorrect?'border-[#91cf7f] bg-[#244b32] text-[#fff6dc]':chosen?'border-[#edab89] bg-[#633328] text-[#fff6dc]':eliminated?'border-[#59616a] bg-[#202b37] text-[#aab1b5]':'border-[#b99444] bg-[#1b2433] text-[#fff6dc] enabled:hover:border-[#fff1a3] enabled:hover:bg-[#344134]'}`}><span className="font-pixel text-[17px] text-[#f2c14e]">{c.boss.letters[index]}</span><span className="min-w-0 flex-1">{option}</span>{(isCorrect||chosen)&&<span aria-hidden="true" className="ml-auto text-[32px]">{isCorrect?'✓':'×'}</span>}</button>;
      })}
    </div>
    <RpgWindow className={`absolute bottom-4 left-12 flex h-[91px] w-[436px] items-center gap-4 !px-4 !py-2 ${answered&&!correct?'motion-safe:animate-[player-flinch_.4s_steps(3)]':''}`}><Sprite color={color}/><div className="min-w-0 flex-1"><p className="truncate text-[25px]">{p.game.playerName}</p><span className="text-[23px] text-[#f2c14e]">{c.pp} <AnimatedNumber value={p.game.pp}/></span></div><div role="img" aria-label={c.boss.lives.replace('{count}',String(p.game.hearts))} className={`flex gap-1 ${heartPulse?'hearts-lost':''}`}>{Array.from({length:maxHearts},(_,i)=>i<p.game.hearts?<Heart key={i}/>:<svg key={i} width="24" height="24" viewBox="0 0 12 12" aria-hidden="true"><path d="M1 2H5V3H7V2H11V7H9V9H7V11H5V9H3V7H1Z" fill="#14202f" stroke="#bb8b75" strokeWidth=".7"/></svg>)}</div></RpgWindow>
    <RpgWindow className="boss-hint-window absolute bottom-4 right-12 flex h-[91px] w-[690px] items-center justify-between gap-4 !px-5 !py-2"><PixelButton className="!px-4 !text-[12px]" disabled={!active||p.game.hints<=0||p.run.eliminated.length>0} onClick={()=>{if(performance.now()>=deadline.current)submit(null);else p.hint();}}>{c.boss.hint.replace('{hints}',String(p.game.hints))}</PixelButton><span className="whitespace-nowrap text-[29px] text-[#f2c14e]">{c.boss.combo.replace('{n}',String(p.run.combo))}</span></RpgWindow>
    {answered&&correct&&<div className="pointer-events-none absolute inset-0 z-20 bg-[#f2c14e] opacity-0 motion-safe:animate-[battle-flash_.35s_ease-out]"/>}
    {p.run.status==='intro'&&<div className="absolute inset-0 z-30 flex items-center justify-center bg-[#08121e]/80"><FocusDialog label={c.boss.title}><RpgWindow className="flex w-[980px] items-center gap-9 !p-9"><GameImage asset="potret_gajah_mada" fallbackOnlyOnError className="h-[350px] w-[270px] shrink-0 border-4 border-[#b99444]"/><div className="min-w-0 flex-1"><h2 className="game-title mb-7 font-pixel text-[25px] leading-10">{c.boss.title}</h2><p className="mb-8 text-[32px] leading-9">{c.boss.intro.replace('{nama}',p.game.playerName)}</p><PixelButton onClick={()=>{unlock();p.start();}}>{c.start}</PixelButton></div></RpgWindow></FocusDialog></div>}
    {p.screen==='feedback'&&<BossFeedback run={p.run} question={question} next={p.next}/>}
  </div>;
}
