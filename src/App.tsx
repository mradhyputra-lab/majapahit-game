import { useEffect, useRef, useState, type ReactNode } from 'react';
import { content as c } from './content';
import { RpgWindow, PixelButton, Portrait, Polaroid, Sprite, ProgressBar, Toast } from './components';
import World from './World';
import GameApplication from './GameApplication';
import { GameSystemsProvider } from './game-systems';
import { GameImage } from './game-ui';
import { Confirmation } from './Pause';
import { missionStars } from './boss-logic';
import { AnimatedNumber } from './presentation';

export type Screen =
  | 'menu' | 'prolog' | 'character' | 'map' | 'explore' | 'dialog' | 'knowledge'
  | 'minigame1' | 'minigame2' | 'boss' | 'feedback' | 'result'
  | 'archive' | 'pause' | 'settings' | 'credits' | 'challenge' | 'leaderboard'
  | 'mission2' | 'mission3' | 'mission4';
type Character = 'pelajar' | 'bhayangkara' | 'saudagar';
type Settings = { music: boolean; sfx: boolean; textSize: 'normal' | 'large'; reduceMotion: boolean };
export type Game = { extraStars?: Record<string, number>; playerName: string; playerCharacter: Character; pp: number; hearts: number; hints: number; artifactsFound: string[]; topicsAsked: string[]; minigame1Score: number; minigame2Score: number; bossScore: number; missionsCompleted: string[]; unlockedLocations: string[]; cardsCollected: string[]; badges: string[]; settings: Settings; discoveriesScore?:number;topicsScore?:number;perfectBonus?:number;mapHintCost?:number;prologSeen?:boolean;gajahMet?:boolean;hasProgress?:boolean;earnedStars?:number };
export const initial: Game = { playerName: c.defaultName, playerCharacter: 'pelajar', pp: 0, hearts: 3, hints: 2, artifactsFound: [], topicsAsked: [], minigame1Score: 0, minigame2Score: 0, bossScore: 0, missionsCompleted: [], unlockedLocations: ['trowulan'], cardsCollected: [], badges: [], settings: { music: true, sfx: true, textSize: 'normal', reduceMotion: false } };
type Navigate = (screen: Screen) => void;
function Sun({ small = false }: { small?: boolean }) { return <svg width={small ? 32 : 68} height={small ? 32 : 68} viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M32 1L37 18 54 10 46 27 63 32 46 37 54 54 37 46 32 63 27 46 10 54 18 37 1 32 18 27 10 10 27 18Z" fill="#f2c14e"/><circle cx="32" cy="32" r="13" fill="#82482a"/><circle cx="32" cy="32" r="9" stroke="#f2c14e" strokeWidth="2"/></svg>; }
function Modal({ children, close }: { children: ReactNode; close: () => void }) {
  useEffect(() => { const previous = document.activeElement as HTMLElement; const el = document.querySelector<HTMLDivElement>('[role=dialog]'); el?.querySelector<HTMLButtonElement>('button')?.focus(); const listener = (e: KeyboardEvent) => { if(e.key === 'Escape') { e.stopPropagation(); close(); } if(e.key === 'Tab' && el) { const list = Array.from(el.querySelectorAll<HTMLElement>('button,input')); const index = list.indexOf(document.activeElement as HTMLElement); e.preventDefault(); list[(index + (e.shiftKey ? -1 : 1) + list.length) % list.length]?.focus(); } }; window.addEventListener('keydown', listener); return () => { window.removeEventListener('keydown', listener); previous?.focus(); }; }, [close]);
  return <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#08121e]/80"><div role="dialog" aria-modal="true" aria-label={c.menu[5]}><RpgWindow className="w-[680px] space-y-6">{children}</RpgWindow></div></div>;
}
export function MenuScreen({ go, seen, saved, resume }: { go: Navigate; seen: boolean; saved: boolean; resume:()=>void }) {
  const [selection, setSelection] = useState(0); const [help, setHelp] = useState(false);
  const entries = [...c.menu.slice(0, 2), c.challengeMenu, 'Leaderboard', ...c.menu.slice(2)];
  const activate = (index: number) => { if (index === 0) go(seen ? 'character' : 'prolog'); if (index === 1 && saved) resume(); if (index === 2) go('challenge'); if (index === 3) go('leaderboard'); if (index === 4) go('archive'); if (index === 5) go('settings'); if (index === 6) go('credits'); if(index === 7) setHelp(true); };
  useEffect(() => { const listener = (e: KeyboardEvent) => { if(help) return; if(['ArrowDown','s','ArrowUp','w'].includes(e.key)) { e.preventDefault(); const direction = ['ArrowDown','s'].includes(e.key) ? 1 : -1; let next = (selection + direction + entries.length) % entries.length; if(next === 1 && !saved) next += direction; setSelection(next); if((e.target as HTMLElement).tagName === 'BUTTON') document.querySelectorAll<HTMLButtonElement>('.menu-item')[next]?.focus(); } if((e.target as HTMLElement).tagName !== 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); activate(selection); } }; window.addEventListener('keydown',listener); return () => window.removeEventListener('keydown',listener); });
  return <>
    <div className="absolute inset-0 bg-gradient-to-r from-[#0c1d22]/95 via-[#10252b]/45 to-[#10202a]/15" />
    <div className="absolute left-14 top-10 flex items-center gap-3 text-[12px] tracking-[3px] text-[#f2dfaa]"><Sun small />{c.tagline}</div>
    <div className="absolute bottom-12 left-14 w-[410px]"><div className="relative"><Portrait asset="keyart_pahlawan" className="h-[560px] w-full object-bottom drop-shadow-[12px_16px_0_#07181d80]" /><div className="absolute -bottom-3 left-1/2 h-5 w-64 -translate-x-1/2 bg-[#081a20]/40" /></div></div>
    <div className="menu-stack absolute left-[520px] top-[14px] w-[650px] text-center">
      <div className="mb-2 flex justify-center"><Sun /></div>
      <h1 className="game-title menu-logo text-[43px] leading-[1.5] tracking-[2px]">{c.title[0]}<br/><span className="text-[51px]">{c.title[1]}</span></h1>
      <div className="mx-auto mt-3 flex items-center gap-4 text-[11px] tracking-[2px] text-[#fff1b9]"><span className="h-px flex-1 bg-[#d9b85e]"/>{c.tagline}<span className="h-px flex-1 bg-[#d9b85e]"/></div>
      <RpgWindow className="menu-window mx-auto mt-3 w-[410px] !px-4 !py-3 text-left">
        {entries.map((label,i) => <button key={label} disabled={i === 1 && !saved} onMouseEnter={() => setSelection(i)} onFocus={() => setSelection(i)} onClick={() => activate(i)} className={`menu-item flex min-h-[36px] w-full items-center gap-4 px-3 text-[13px] disabled:cursor-not-allowed disabled:text-[#89929b] ${selection === i ? 'bg-[#b99444]/15 text-[#f2c14e]' : i === 2 || i === 3 ? 'text-[#f2c14e]' : 'text-[#fff6dc]'}`}><span aria-hidden="true" className="w-6 text-[22px]">{selection === i ? '☛' : i === 2 ? '◆' : i === 3 ? '★' : ''}</span>{label}{i === 1 && !saved && <span aria-hidden="true" className="ml-auto text-[16px]">▣</span>}</button>)}
      </RpgWindow>
    </div>
    <div className="absolute bottom-16 right-[260px]"><span className="npc-bounce absolute -top-8 left-4 text-[32px] text-[#ffe36c]">!</span><Sprite /></div>
    <footer className="absolute bottom-0 flex h-12 w-full items-center justify-center border-t border-[#c8ae69]/25 bg-[#101d29]/90 text-[22px] tracking-[1px] text-[#d9cfb0]">{c.footer}</footer>
    {help && <Modal close={() => setHelp(false)}><h2 className="font-pixel text-xl text-[#f2c14e]">{c.menu[5]}</h2>{c.help.map(t => <p key={t}>{t}</p>)}<PixelButton onClick={() => setHelp(false)}>{c.close}</PixelButton></Modal>}
  </>;
}
export function PrologScreen({ done, reduced }: { done: () => void; reduced: boolean }) {
  const [slide, setSlide] = useState(0); const [letters, setLetters] = useState(0);
  useEffect(() => { setLetters(reduced ? 1000 : 0); if(reduced) return; const timer = setInterval(() => setLetters(n => n+1), 28); return () => clearInterval(timer); }, [slide, reduced]);
  const next = () => { if(letters < c.prolog[slide].length) setLetters(1000); else if(slide === 3) done(); else setSlide(n => n+1); };
  useEffect(() => { const key = (e: KeyboardEvent) => { if((e.target as HTMLElement).tagName === 'BUTTON') return; if(['Enter',' ','e','E'].includes(e.key)) { e.preventDefault(); next(); } }; window.addEventListener('keydown',key); return () => window.removeEventListener('keydown',key); });
  return <div className="absolute inset-0 bg-[#101b20]"><div key={slide} className={`absolute inset-0 flex items-center justify-center bg-gradient-to-b ${slide === 1 ? 'from-[#1c4b32]' : 'from-[#6a4a22]'} to-[#101b20] ${reduced ? '' : 'cinematic'}`}>{slide === 0 && <Portrait asset="potret_raden_wijaya" className="h-[520px]"/>}{slide === 1 && <Polaroid asset="foto_buah_maja"/>}{slide === 2 && <h1 className="game-title text-[28px]">{c.equation.slice(0, letters)}</h1>}{slide === 3 && <Portrait asset="foto_wringin_lawang" className="h-[520px]"/>}</div><div className="absolute top-0 h-14 w-full bg-black"/><div className="absolute bottom-0 h-14 w-full bg-black"/><PixelButton className="absolute right-10 top-16" onClick={done}>{c.skip}</PixelButton><RpgWindow className="absolute bottom-16 left-16 right-16 flex min-h-36 items-center gap-8"><p className="flex-1 text-[28px]">{c.prolog[slide].slice(0, letters)}<span className="text-[#f2c14e]">▌</span></p><PixelButton onClick={next}>{c.next}</PixelButton></RpgWindow></div>;
}
export function CharacterScreen({ game, begin, go }: { game: Game; begin: (name: string, char: Character) => void; go: Navigate }) {
  const [selected, setSelected] = useState<Character | null>(null); const [name, setName] = useState(game.playerName);
  useEffect(() => { const key = (e: KeyboardEvent) => { if((e.target as HTMLElement).tagName === 'INPUT') return; if(['ArrowRight','d','ArrowLeft','a'].includes(e.key)) { e.preventDefault(); const i = c.characters.findIndex(x => x.id === selected); setSelected(c.characters[(i + (['ArrowRight','d'].includes(e.key) ? 1 : 2) + 3) % 3].id as Character); } }; window.addEventListener('keydown',key); return () => window.removeEventListener('keydown',key); }, [selected]);
  return <div className="absolute inset-0 flex flex-col bg-[#10202d]/85 px-20 py-10">
    <h1 className="game-title shrink-0 text-center text-[30px]">{c.choose}</h1>
    <div className="mt-6 grid min-h-0 flex-1 grid-cols-3 gap-6">{c.characters.map(char => <button key={char.id} aria-pressed={selected === char.id} onClick={() => setSelected(char.id as Character)} className={`character-card relative min-h-0 overflow-y-auto border-4 bg-[#1b2433]/95 px-5 py-5 text-center ${selected === char.id ? 'border-[#f2c14e] shadow-[0_0_25px_#f2c14e33]' : 'border-[#6b705c]'}`}>{selected === char.id && <span className="npc-bounce absolute left-1/2 top-1 text-[#f2c14e]">▼</span>}<div className={`character-sprite mb-3 flex h-32 items-center justify-center ${selected === char.id ? 'npc-bounce' : ''}`}><Sprite color={char.color} large/></div><h2 className="font-pixel min-h-12 text-[15px] leading-6 text-[#f2c14e]">{char.name}</h2><p className="mt-3 min-h-16 text-[24px] leading-7">{char.description}</p><p className="mt-3 border-t border-[#b99444]/50 pt-3 text-[22px] leading-6 text-[#edda9b]">{char.skill}</p></button>)}</div>
    <div className="mt-5 flex shrink-0 items-center justify-between"><PixelButton onClick={() => go('menu')}>{c.back}</PixelButton><label className="flex items-center gap-5">{c.name}<input maxLength={12} value={name} onChange={e => setName(e.target.value)} className="w-64 border-2 border-[#b99444] bg-[#14202f] px-4 py-2 text-[25px]"/></label><PixelButton disabled={!selected} onClick={() => selected && begin(name.trim() || c.defaultName, selected)}>{c.start} ▸</PixelButton></div>
  </div>;
}
export function HudBar({ game, go }: { game: Game; go: Navigate }) {
  return <RpgWindow className="hud-bar absolute left-6 right-6 top-5 z-10 flex h-[92px] items-center justify-between !py-2"><div className="flex items-center gap-4"><Sprite color={c.characters.find(x => x.id === game.playerCharacter)?.color}/><div><p className="text-[28px]">{game.playerName}</p><p className="text-[22px] text-[#f2c14e]">{c.ranks[Math.min(3, Math.floor(game.pp/50))]}</p></div></div><div><p className="mb-1 text-[24px] text-[#f2c14e]">{c.pp} <AnimatedNumber value={game.pp}/></p><ProgressBar value={game.pp >= 150 ? 100 : (game.pp % 50)*2}/></div><div className="flex gap-4"><PixelButton onClick={() => go('archive')}>{c.archive}</PixelButton><PixelButton onClick={() => go('menu')}>{c.menuLabel}</PixelButton></div></RpgWindow>;
}
export function LocationMarker({ location, locked, onClick, shaking, stars=0 }: { location: typeof c.locations[number]; locked: boolean; onClick: () => void; shaking: boolean; stars?:number }) {
  return <button onClick={onClick} className={`absolute z-10 -translate-x-1/2 text-center ${shaking ? 'shake' : ''}`} style={{left:`${location.x}%`,top:`${location.y}%`}}><div className={`mx-auto mb-2 flex h-14 w-14 items-center justify-center border-4 border-[#edcd7a] bg-[#9d3e2b] font-pixel text-[24px] shadow-[4px_4px_0_#263327] ${!locked ? 'marker-glow' : ''}`}>{stars?'✓':locked ? '▣' : '!'}</div><div className="border-2 border-[#bba369] bg-[#14202f]/95 px-4 py-1"><p className="text-[26px] text-[#fff1c6]">{location.name}</p><p className="text-[22px] text-[#d7cfaf]">{location.subtitle}</p>{stars>0&&<span aria-label={`${stars}/3`} className="block text-[23px] leading-6 text-[#f2c14e]">{'★'.repeat(stars)}</span>}</div></button>;
}
export function MapScreen({ game, go }: { game: Game; go: Navigate }) {
  const [location, setLocation] = useState<typeof c.locations[number] | null>(null);
  const [locked, setLocked] = useState('');
  const [toast, setToast] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(false);
      setLocked('');
    }, 2300);
    return () => clearTimeout(timer);
  }, [toast, locked]);

  const unlockedIds = new Set<string>(['trowulan', ...(game.unlockedLocations || [])]);
  c.locations.forEach((loc, idx) => {
    const prev = c.locations[idx - 1];
    if (prev && game.missionsCompleted.includes(prev.id)) unlockedIds.add(loc.id);
  });

  const isUnlocked = (id: string) => (id === 'tuban' ? unlockedIds.has(id) : true);

  const startLocation = (id: string) => {
    if (id === 'tuban') go('mission2');
    else if (id === 'brantas') go('mission3');
    else if (id === 'bejijong') go('mission4');
    else go('explore');
  };

  return (
    <>
      <World map />
      <div className="pointer-events-none absolute inset-3 border-[6px] border-[#d0b478] shadow-[inset_0_0_0_3px_#6d492c]" />
      <HudBar game={game} go={go} />
      <h1 className="game-title absolute left-0 right-0 top-36 text-center text-[26px]">{c.mapTitle}</h1>
      {c.locations.map((l) => (
        <LocationMarker
          key={l.id}
          location={l}
          locked={!isUnlocked(l.id)}
          stars={l.id === 'trowulan' && game.missionsCompleted.includes('trowulan') ? game.earnedStars || missionStars(game.pp) : game.missionsCompleted.includes(l.id) ? game.extraStars?.[l.id] || 1 : 0}
          shaking={locked === l.id}
          onClick={() => {
            if (isUnlocked(l.id)) setLocation(l);
            else {
              setLocked(l.id);
              setToast(true);
            }
          }}
        />
      ))}
      {location && (
        <Modal close={() => setLocation(null)}>
          <h2 className="font-pixel text-xl text-[#f2c14e]">{location.name}</h2>
          <p className="text-[28px]">{location.subtitle}</p>
          <div className="flex gap-4">
            <PixelButton onClick={() => startLocation(location.id)}>{c.beginMission}</PixelButton>
            <PixelButton onClick={() => setLocation(null)}>{c.close}</PixelButton>
          </div>
        </Modal>
      )}
      {toast && <Toast text={c.locked} />}
    </>
  );
}

export function SettingsScreen({ settings, update, go, back, erase }: { settings: Settings; update: (s: Settings) => void; go: Navigate; back: () => void; erase:()=>void }) {
  const [confirm,setConfirm]=useState(false);
  return <div className="absolute inset-0 flex items-center justify-center bg-[#101b29]/80"><RpgWindow className="w-[650px]"><h1 className="game-title mb-7 text-center text-[28px]">{c.settings}</h1>{(['music','sfx','reduceMotion'] as const).map(key => <div className="flex min-h-16 items-center justify-between border-b border-[#b99444]/30" key={key}><span>{c[key]}</span><button role="switch" aria-label={c[key]} aria-checked={settings[key]} onClick={() => update({...settings, [key]:!settings[key]})} className={`flex h-11 w-20 items-center border-2 border-[#b99444] p-1 ${settings[key] ? 'justify-end bg-[#477742]' : 'justify-start bg-[#101b29]'}`}><span className="h-7 w-7 bg-[#f2c14e]"/></button></div>)}<div className="my-6 flex items-center justify-between"><span>{c.textSize}</span><div className="flex gap-2">{(['normal','large'] as const).map(v => <PixelButton key={v} aria-pressed={settings.textSize === v} className={settings.textSize === v ? '!bg-[#f2c14e] !text-[#14202f]' : ''} onClick={() => update({...settings,textSize:v})}>{c[v]}</PixelButton>)}</div></div><div className="flex flex-col gap-4"><PixelButton onClick={() => go('prolog')}>{c.replay}</PixelButton><PixelButton onClick={()=>setConfirm(true)}>{c.pauseScreen.erase}</PixelButton><PixelButton onClick={back}>{c.back}</PixelButton></div></RpgWindow>{confirm&&<Confirmation text={c.pauseScreen.eraseWarning} cancel={()=>setConfirm(false)} confirm={erase}/>}</div>;
}
export function PlaceholderScreen({ go }: { go: Navigate }) { return <div className="absolute inset-0 flex items-center justify-center bg-[#14202f]/80"><RpgWindow className="space-y-8 text-center"><h1 className="game-title text-[32px]">{c.soon}</h1><PixelButton onClick={() => go('map')}>{c.backMap}</PixelButton></RpgWindow></div>; }
export default function App(){return <GameSystemsProvider><GameApplication/></GameSystemsProvider>;}