import { useState } from 'react';
import { content as c } from './content';
import { PixelButton, RpgWindow } from './components';
import { FocusDialog, GameImage } from './game-ui';
import { SunSeal, arrowNavigation } from './minigame-ui';
import type { AssetKey } from './assets';
import type { Game } from './App';
const a=c.archiveScreen;
export default function Archive({game,back}:{game:Game;back:()=>void}) {
  const [tab,setTab]=useState(0),[detail,setDetail]=useState<number|null>(null),[sketch,setSketch]=useState(false);
  const badges=[c.trowulan.badge,c.minigames.map.badge,c.minigames.timeline.badge,c.boss.perfectBadge];
  const unlocked=[!!game.prologSeen,!!game.gajahMet,game.topicsAsked.includes('raja')];
  const item=detail===null?null:c.trowulan.discoveries[detail];
  return <div className="absolute inset-0 flex flex-col bg-[#14202f]/95 px-12 py-7">
    <h1 className="game-title text-center text-[29px] leading-10">{a.title}</h1>
    <p className="mt-2 text-center text-[22px] leading-none text-[#e5d4a8]">{c.moduleSource}</p>
    <div className="mt-6 flex shrink-0 items-center justify-between"><div role="tablist" aria-label={a.title} onKeyDown={arrowNavigation} className="flex gap-3">{a.tabs.map((text,index)=><PixelButton key={text} id={`archive-tab-${index}`} role="tab" tabIndex={tab===index?0:-1} aria-selected={tab===index} aria-controls={`archive-panel-${index}`} className={tab===index?'!bg-[#f2c14e] !text-[#14202f]':''} onClick={()=>setTab(index)}>{text}</PixelButton>)}</div>{tab===0&&<span className="text-[28px] text-[#f2c14e]">{a.count.replace('{n}',String(game.artifactsFound.length))}</span>}</div>
    <div className="mt-4"><h2 className="mb-2 text-[24px] text-[#f2c14e]">{a.badges}</h2><ul className="grid grid-cols-4 gap-3">{badges.map((badge,index)=><li key={badge} className={`flex min-h-[118px] gap-3 border-2 p-3 ${game.badges.includes(badge)?'border-[#f2c14e] bg-[#3b3e2d]':'border-[#697166] bg-[#202c36] text-[#bcc4ba]'}`}><SunSeal className={`mt-1 shrink-0 ${game.badges.includes(badge)?'':'grayscale'}`}/><div><h3 className="text-[24px] leading-6">{badge}</h3><p className="mt-1 text-[22px] leading-6">{a.conditions[index]}</p></div></li>)}</ul></div>
    <div role="tabpanel" id={`archive-panel-${tab}`} aria-labelledby={`archive-tab-${tab}`} tabIndex={0} className="mt-4 min-h-0 flex-1 overflow-y-auto p-2">
      {tab===0&&<div className="grid grid-cols-5 gap-5">{c.trowulan.discoveries.map((d,index)=>{const found=game.artifactsFound.includes(d.id);return <button key={d.id} disabled={!found} aria-label={found?d.title:a.unknown} onClick={()=>setDetail(index)} className={`min-w-0 border-2 p-2 pb-3 shadow-[4px_4px_0_#08121e] ${found?'border-[#e6d5a7] bg-[#fff6dc] text-[#14202f] hover:border-[#f2c14e]':'border-[#59645b] bg-[#253036] text-[#fff6dc]'}`}><div className="relative" aria-hidden={!found}><GameImage asset={d.asset as AssetKey} fallbackOnlyOnError className={`h-[166px] w-full ${found?'':'brightness-0'}`}/>{!found&&<span className="absolute inset-0 flex items-center justify-center text-[35px]">{a.unknown}</span>}</div><span className="mt-3 block min-h-12 text-[24px] leading-6">{found?d.title:a.unknown}</span></button>;})}</div>}
      {tab===1&&<><p className="mb-3 text-[22px] leading-none text-[#e5d4a8]">{a.imageNote}</p><div className="grid grid-cols-3 gap-6">{a.people.map((person,index)=><RpgWindow key={person.name} className="!p-3 text-center"><div aria-hidden={!unlocked[index]}><GameImage asset={(index===0&&sketch?'potret_raden_wijaya_sketsa':person.asset) as AssetKey} fallbackOnlyOnError className={`mx-auto h-[142px] w-[180px] ${unlocked[index]?'':'brightness-0'} ${index===0&&sketch?'grayscale contrast-125':''}`}/></div><h2 className="mt-2 text-[28px] text-[#f2c14e]">{unlocked[index]?person.name:a.locked}</h2>{unlocked[index]&&<><p className="text-[22px] leading-6">{person.description}</p><p className="text-[21px] text-[#e5d4a8]">Modul, {person.page}</p></>}{index===0&&unlocked[0]&&<div className="mt-2 flex justify-center gap-2"><PixelButton className="!min-h-11 !px-3 !py-2 !text-[14px]" aria-pressed={!sketch} onClick={()=>setSketch(false)}>{a.illustration}</PixelButton><PixelButton className="!min-h-11 !px-3 !py-2 !text-[14px]" aria-pressed={sketch} onClick={()=>setSketch(true)}>{a.sketch}</PixelButton></div>}</RpgWindow>)}</div></>}
      {tab===2&&(game.cardsCollected.includes('sumpah-palapa')?<RpgWindow className="flex gap-7 !p-5"><GameImage asset="potret_gajah_mada" fallbackOnlyOnError className="h-[222px] w-[170px] shrink-0"/><div><h2 className="font-pixel text-[17px] leading-7 text-[#f2c14e]">{c.trowulan.knowledge.heading}</h2><h3 className="my-2 text-[29px]">{c.trowulan.knowledge.title}</h3><ul className="space-y-2">{c.trowulan.knowledge.facts.map(fact=><li key={fact} className="flex gap-3 text-[24px] leading-6"><span aria-hidden="true" className="text-[#f2c14e]">◆</span>{fact}</li>)}</ul><p className="mt-2 text-[22px] text-[#e5d4a8]">Modul, {c.trowulan.knowledge.page}</p></div></RpgWindow>:<RpgWindow className="py-20 text-center text-[29px]">{a.empty}</RpgWindow>)}
      {tab===3&&<div className="grid grid-cols-2 gap-4">{a.chapters.map(chapter=><section key={chapter.number} className="border-2 border-[#92784a] bg-[#1b2433] p-4">
        <p className="text-[21px] leading-none text-[#e5d4a8]">BAB {chapter.number} · {chapter.page}</p>
        <h2 className="mt-1 text-[28px] leading-none text-[#f2c14e]">{chapter.title}</h2>
        <p className="mt-2 text-[24px] leading-tight">{chapter.text}</p>
      </section>)}</div>}
    </div>
    <PixelButton className="mt-4 shrink-0 self-start" onClick={back}>{c.back}</PixelButton>
    {item&&<div className="absolute inset-0 z-50 flex items-center justify-center bg-[#08121e]/80"><FocusDialog label={item.title} close={()=>setDetail(null)}><RpgWindow className="flex w-[1050px] items-center gap-8 !p-8"><div className="-rotate-2 bg-[#fff6dc] p-3 pb-6"><GameImage asset={item.asset as AssetKey} fallbackOnlyOnError className="h-[320px] w-[340px]"/></div><div className="flex-1"><h2 className="mb-5 font-pixel text-[22px] leading-9 text-[#f2c14e]">{item.title}</h2><p className="text-[28px] leading-8">{item.text}</p><p className="my-5 text-[23px] text-[#f2e2b8]">Rujukan materi: Modul, {item.page}</p><PixelButton onClick={()=>setDetail(null)}>{c.close}</PixelButton></div></RpgWindow></FocusDialog></div>}
  </div>;
}
