import { useEffect, useRef, useState } from 'react';
import { content } from './content';
import { PixelButton, Polaroid, RpgWindow, Sprite } from './components';
import { FocusDialog } from './game-ui';
import { BLOCKS, NPCS, TILE, TileWorld, WORLD, walkable, type Point } from './trowulan-world';
import Dialogue from './Dialogue';
import Knowledge from './Knowledge';
import type { Game, Screen } from './App';
import type { AssetKey } from './assets';
import { useNotifications, useSuspended } from './game-systems';
import { AnimatedNumber } from './presentation';
import { LocationBanner } from './PolishEffects';

const c=content.trowulan;
type Props={game:Game;screen:'explore'|'dialog'|'knowledge';go:(s:Screen)=>void;discover:(id:string)=>void;ask:(id:string)=>void;saveCard:()=>void};
type Direction='up'|'down'|'left'|'right';
type Nearby={kind:'npc';index:number}|{kind:'discovery';index:number};
const cameraAt=(position:Point)=>({x:Math.round(Math.max(0,Math.min(WORLD.width-1280,position.x-640))),y:Math.round(Math.max(0,Math.min(WORLD.height-720,position.y-360)))});
function nearbyAt(position:Point,found:string[]):Nearby[]{
  return [...NPCS.map((n,i)=>({kind:'npc' as const,index:i,distance:Math.hypot(position.x-n.x,position.y-n.y)})),...c.discoveries.filter(d=>!found.includes(d.id)).map(d=>({kind:'discovery' as const,index:c.discoveries.indexOf(d),distance:Math.hypot(position.x-d.x,position.y-d.y)}))].filter(n=>n.distance<=TILE).sort((a,b)=>a.distance-b.distance);
}
function Walker({color,direction,moving}:{color:string;direction:Direction;moving:boolean}) {
  return <div className="relative h-16 w-12">
    {moving&&<><span className="absolute bottom-0 left-0 h-2 w-3 bg-[#dfca91] motion-safe:animate-[dust_.5s_steps(3)_infinite]"/><span className="absolute -bottom-1 right-1 h-1 w-2 bg-[#dfca91] motion-safe:animate-[dust_.7s_steps(3)_infinite]"/></>}
    <svg width="48" height="64" viewBox="0 0 24 32" shapeRendering="crispEdges" className={moving?'motion-safe:animate-[footstep_.28s_steps(2)_infinite]':''} aria-hidden="true">
      <ellipse cx="12" cy="30" rx="10" ry="2" fill="#14202f" opacity=".35"/>
      <g transform={direction==='left'?'translate(24 0) scale(-1 1)':undefined}>
        <path d="M6 6H8V3H16V6H18V15H16V18H8V15H6Z" fill="#e6ae72"/>
        <path d="M6 7V3H9V1H16V3H18V7Z" fill="#493128"/><path d="M8 3H16V5H8Z" fill="#f2c14e"/>
        {direction==='up'?<path d="M6 7H18V14H6Z" fill="#493128"/>:direction==='left'||direction==='right'?<path d="M16 10H18V12H16ZM18 12H20V14H18Z" fill="#493128"/>:<path d="M8 10H10V12H8ZM14 10H16V12H14Z" fill="#14202f"/>}
        <path d="M6 18H9V16H15V18H18V26H6Z" fill={color}/><path d="M6 24H18V26H6Z" fill="#f2c14e"/><path d="M8 26H11V30H6V28H8ZM14 26H18V30H14Z" fill="#493128"/><path d="M4 19H6V25H4ZM18 19H20V25H18Z" fill="#e6ae72"/>
      </g>
    </svg>
  </div>;
}
function Minimap({position,found}:{position:Point;found:string[]}) {
  return <svg width="200" height="120" viewBox="0 0 1920 1152" role="img" aria-label={c.title} className="border-2 border-[#b99444] bg-[#2f6b2f]">
    <path d="M960 1104V300M192 624H1632M1008 624V800" stroke="#d1c390" strokeWidth="60"/>
    <rect x="624" y="480" width="480" height="288" fill="#3b8fd0"/><rect x="624" y="600" width="480" height="48" fill="#d1c390"/>
    {BLOCKS.filter(b=>b.w>60&&!((b.x===624)&&(b.y===480||b.y===648))).map((b,i)=><rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} fill="#b5432a"/>)}
    {c.discoveries.filter(d=>found.includes(d.id)).map(d=><rect key={d.id} x={d.x-19} y={d.y-19} width="38" height="38" fill="#f2c14e"/>)}
    <circle cx={position.x} cy={position.y} r="28" fill="#fff6dc" stroke="#14202f" strokeWidth="14"/>
  </svg>;
}
export default function Trowulan(p:Props) {
  const [position,setPosition]=useState<Point>({x:960,y:984});
  const [direction,setDirection]=useState<Direction>('up');
  const [moving,setMoving]=useState(false);
  const [target,setTarget]=useState<Point|null>(null);
  const [finding,setFinding]=useState<number|null>(null);
  const [speech,setSpeech]=useState<'guard'|'merchant'|null>(null);
  const [guardMet,setGuardMet]=useState(false);
  const setToast=useNotifications();
  const keys=useRef(new Set<string>());
  const stage=useRef<HTMLDivElement>(null);
  const worldLayer=useRef<HTMLDivElement>(null),playerLayer=useRef<HTMLDivElement>(null);
  const positionRef=useRef(position);
  const uiPosition=useRef(position);
  const edgeCooldown=useRef(0);
  const suspended=useSuspended();
  const blocked=suspended||p.screen!=='explore'||finding!==null||speech!==null;
  const camera=cameraAt(positionRef.current);
  const color=content.characters.find(ch=>ch.id===p.game.playerCharacter)?.color || '#58b6bd';
  const nearby=nearbyAt(positionRef.current,p.game.artifactsFound);
  const activate=(item:Nearby)=>{
    if(blocked)return;
    if(item.kind==='npc'){if(item.index===0)p.go('dialog');else{setSpeech(item.index===1?'guard':'merchant');if(item.index===1)setGuardMet(true);}}
    else if(!p.game.artifactsFound.includes(c.discoveries[item.index].id))setFinding(item.index);
  };
  const interact=()=>{const current=nearbyAt(positionRef.current,p.game.artifactsFound);if(current[0])activate(current[0]);};
  useEffect(()=>{
    if(!guardMet&&p.screen==='explore'&&Math.hypot(position.x-NPCS[1].x,position.y-NPCS[1].y)<100){setGuardMet(true);setSpeech('guard');}
  },[position,guardMet,p.screen]);
  useEffect(()=>{if(blocked){keys.current.clear();setMoving(false);setTarget(null);}else stage.current?.focus({preventScroll:true});},[blocked]);
  useEffect(()=>{
    const down=(e:KeyboardEvent)=>{
      if(blocked)return;
      const k=e.key.toLowerCase();
      if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){e.preventDefault();keys.current.add(k);setTarget(null);}
      if(k==='e'){e.preventDefault();if(!e.repeat)interact();}
    };
    const up=(e:KeyboardEvent)=>keys.current.delete(e.key.toLowerCase());
    const blur=()=>keys.current.clear();
    window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur);
    return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);};
  });
  useEffect(()=>{
    if(blocked)return;
    let frame=0,previous=0,lastUi=0;
    const tick=(time:number)=>{
      const pos=positionRef.current;
      const step=Math.min((time-previous)/1000||0,.035)*TILE*4;previous=time;
      let dx=Number(keys.current.has('d')||keys.current.has('arrowright'))-Number(keys.current.has('a')||keys.current.has('arrowleft'));
      let dy=Number(keys.current.has('s')||keys.current.has('arrowdown'))-Number(keys.current.has('w')||keys.current.has('arrowup'));
      if(!dx&&!dy&&target){dx=target.x-pos.x;dy=target.y-pos.y;if(Math.hypot(dx,dy)<4){dx=0;dy=0;}}
      const length=Math.hypot(dx,dy);
      if(length){
        setDirection(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up');
        const distance=target?Math.min(step,length):step;
        const nx=pos.x+dx/length*distance,ny=pos.y+dy/length*distance;
        if(ny>1088&&pos.x>864&&pos.x<1056&&time-edgeCooldown.current>2200){setToast(c.exitLine);edgeCooldown.current=time;}
        const x=walkable(nx,pos.y)?nx:pos.x;
        const y=walkable(x,ny)?ny:pos.y;
        const changed=x!==pos.x||y!==pos.y;
        setMoving(changed);if(changed){
          positionRef.current={x,y};
          const view=cameraAt(positionRef.current);
          if(worldLayer.current)worldLayer.current.style.transform=`translate3d(${-view.x}px,${-view.y}px,0)`;
          if(playerLayer.current)playerLayer.current.style.transform=`translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`;
          if(time-lastUi>=50){lastUi=time;uiPosition.current={x,y};setPosition({x,y});}
        }
        else if(uiPosition.current.x!==pos.x||uiPosition.current.y!==pos.y){uiPosition.current=pos;setPosition(pos);}
      }else{setMoving(false);if(uiPosition.current.x!==pos.x||uiPosition.current.y!==pos.y){uiPosition.current=pos;setPosition(pos);}}
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);
  },[blocked,target]);
  const saveFinding=()=>{
    if(finding===null)return;
    const item=c.discoveries[finding];
    const all=c.discoveries.every(d=>d.id===item.id||p.game.artifactsFound.includes(d.id));
    p.discover(item.id);setFinding(null);if(all)setToast(c.allFound);
  };
  return <div ref={stage} tabIndex={-1} className="explore-scene absolute inset-0 overflow-hidden outline-none">
    <div ref={worldLayer} className="absolute left-0 top-0 z-0 will-change-transform" style={{width:WORLD.width,height:WORLD.height,transform:`translate3d(${-camera.x}px,${-camera.y}px,0)`}}>
      <TileWorld/>
      <div className="absolute inset-0" aria-hidden="true" onPointerDown={e=>{if(blocked)return;const r=stage.current!.getBoundingClientRect(),view=cameraAt(positionRef.current);setTarget({x:(e.clientX-r.left)*1280/r.width+view.x,y:(e.clientY-r.top)*720/r.height+view.y});}}/>
      {c.discoveries.map((d,i)=>{
        const found=p.game.artifactsFound.includes(d.id);if(found)return null;
        const near=nearby.some(n=>n.kind==='discovery'&&n.index===i);
        return <button key={d.id} aria-label={d.title} aria-disabled={!near} tabIndex={near?0:-1} onClick={()=>near&&activate({kind:'discovery',index:i})} className={`world-target absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center text-[34px] text-[#fff1a3] ${near?'border-2 border-[#f2c14e] bg-[#14202f]/80 shadow-[0_0_16px_#f2c14e]':''}`} style={{left:d.x,top:d.y}}>
          <span className="firefly [text-shadow:2px_2px_#14202f]" aria-hidden="true">✦</span>{near&&<span className="absolute -top-8 border border-[#f2c14e] bg-[#14202f] px-2 text-[22px]">{c.interact}</span>}
        </button>;
      })}
      {NPCS.map((n,i)=>{const near=nearby.some(item=>item.kind==='npc'&&item.index===i);return <button key={n.id} aria-label={n.name} aria-disabled={!near} tabIndex={near?0:-1} onClick={()=>near&&activate({kind:'npc',index:i})} className={`world-target absolute -translate-x-1/2 -translate-y-full ${near?'drop-shadow-[0_0_5px_#f2c14e]':''}`} style={{left:n.x,top:n.y}}>
        {i===0&&<span className="firefly absolute -top-8 left-4 text-[32px] text-[#f2c14e]">!</span>}<span className="npc-idle block"><Sprite color={n.color}/></span>
        {near&&<span className="absolute -top-9 left-4 border border-[#f2c14e] bg-[#14202f] px-2 text-[22px]">{c.interact}</span>}
        <span className="absolute left-1/2 top-full -translate-x-1/2 whitespace-nowrap border border-[#b99444] bg-[#14202f] px-2 text-[22px]">{n.name}</span>
      </button>;})}
      <div ref={playerLayer} className="pointer-events-none absolute left-0 top-0 -translate-x-1/2 -translate-y-full will-change-transform" style={{transform:`translate3d(${Math.round(positionRef.current.x)}px,${Math.round(positionRef.current.y)}px,0)`}}><Walker color={color} direction={direction} moving={moving}/></div>
    </div>
    <div className="explore-light pointer-events-none absolute inset-0 z-[1]" aria-hidden="true"/>
    <LocationBanner/>
    <RpgWindow className="absolute left-5 top-5 z-10 flex min-w-[305px] items-center gap-4 !px-4 !py-2"><div className="border-2 border-[#b99444] bg-[#14202f] px-1"><Sprite color={color}/></div><div><p className="text-[28px]">{p.game.playerName}</p><p className="text-[27px] text-[#f2c14e]">{content.pp} <AnimatedNumber value={p.game.pp}/></p></div></RpgWindow>
    <RpgWindow className="absolute left-5 top-[124px] z-10 max-w-[430px] !px-4 !py-2"><p className="text-[24px]">{c.count.replace('{count}',String(p.game.artifactsFound.length))}</p><p className="text-[24px]">{c.objective}</p></RpgWindow>
    <div className="absolute right-5 top-5 z-10 flex items-start gap-3"><Minimap position={position} found={p.game.artifactsFound}/><PixelButton onClick={()=>p.go('pause')}>{content.menuLabel}</PixelButton></div>
    <div className="virtual-dpad absolute bottom-5 left-5 z-10 grid grid-cols-3 gap-1 [@media(pointer:fine)]:hidden">{c.directions.map((label,i)=><button key={label} aria-label={label} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);if(!blocked){keys.current.add(['w','a','s','d'][i]);setTarget(null);}}} onPointerUp={()=>keys.current.clear()} onPointerCancel={()=>keys.current.clear()} className={`h-14 w-14 touch-none border-2 border-[#b99444] bg-[#14202f]/95 text-[26px] text-[#f2c14e] ${i===0?'col-start-2':i===1?'col-start-1':''}`}>{['▲','◀','▼','▶'][i]}</button>)}</div>
    {nearby.length>0&&!blocked&&<PixelButton className="absolute bottom-6 right-6 z-10 !text-[22px]" onClick={interact}>{c.interact}</PixelButton>}
    {finding!==null&&<div className="absolute inset-0 z-30 flex items-center justify-center bg-[#08121e]/75"><FocusDialog label={c.discovered}>
      <RpgWindow className="relative flex w-[1000px] items-center gap-10 !p-9">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">{[0,1,2,3,4].map(i=><span key={i} className="firefly absolute text-[32px] text-[#f2c14e]" style={{left:`${12+i*19}%`,top:`${8+(i%3)*30}%`,animationDelay:`${i*.2}s`}}>✦</span>)}</div>
        <div className="w-[315px] shrink-0"><Polaroid asset={c.discoveries[finding].asset as AssetKey} caption={c.discoveries[finding].title} imageClassName="h-[300px] w-full"/></div>
        <div className="relative flex-1"><h2 className="mb-5 font-pixel text-[21px] leading-8 text-[#f2c14e]">{c.discovered}</h2><h3 className="mb-4 text-[34px] text-[#f2e2b8]">{c.discoveries[finding].title}</h3><p className="text-[28px] leading-8">{c.discoveries[finding].text}</p><p className="mt-2 text-[23px] text-[#e5d4a8]">Rujukan: Modul, {c.discoveries[finding].page}</p><p className="my-4 text-[38px] text-[#f2c14e]">{c.reward.replace('{pp}',String(p.game.playerCharacter==='saudagar'?15:10))}</p><PixelButton onClick={saveFinding}>{c.save}</PixelButton></div>
      </RpgWindow>
    </FocusDialog></div>}
    {speech&&<div className="absolute inset-0 z-30 flex items-end justify-center bg-[#08121e]/50 pb-8"><FocusDialog label={speech==='guard'?c.guard:c.merchant} close={()=>setSpeech(null)}><RpgWindow className="w-[1100px] space-y-4"><h2 className="font-pixel text-[17px] text-[#f2c14e]">{speech==='guard'?c.guard:c.merchant}</h2><p className="text-[29px]">{speech==='guard'?c.guardLine:c.merchantLine}</p><div className="text-right"><PixelButton onClick={()=>setSpeech(null)}>{content.close}</PixelButton></div></RpgWindow></FocusDialog></div>}
    {p.screen==='dialog'&&<Dialogue name={p.game.playerName} topics={p.game.topicsAsked} completed={p.game.missionsCompleted.includes('trowulan')} reduced={p.game.settings.reduceMotion} ask={p.ask} knowledge={()=>p.go('knowledge')} repeat={()=>p.go('minigame1')} close={()=>p.go('explore')}/>}
    {p.screen==='knowledge'&&<Knowledge save={p.saveCard} reread={()=>p.go('dialog')}/>}
  </div>;
}
