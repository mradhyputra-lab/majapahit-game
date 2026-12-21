import { useEffect, useRef, useState } from 'react';
import { Sprite } from './components';
import { playPixelSound } from './pixel-audio';
import { arenaOpponents, canAct, enemyShield, ENERGY, fightAction, fightControls, fightTick, FIGHT_TICKS, HP, initialFight, TICK_MS, warningFor, type FightAction } from './arena-logic';
import { signed } from './challenge-logic';

function Health({ label, hp, enemy = false }: { label: string; hp: number; enemy?: boolean }) {
  return <div>
    <div className="flex justify-between gap-2 text-[22px] leading-none"><span>{label}</span><span>{hp}/{HP} HP</span></div>
    <div role="progressbar" aria-label={`HP ${label}`} aria-valuemin={0} aria-valuemax={HP} aria-valuenow={hp} className="mt-1 h-4 border-2 border-[#b99444] bg-[#0e1823] p-px">
      <div style={{ width: `${hp}%` }} className={`h-full transition-[width] ${enemy ? 'ml-auto bg-[#e77562]' : 'bg-[#b3d868]'}`}/>
    </div>
  </div>;
}

export default function ChallengeArena({ stage, player, paused, onFinish, winPoints }: { stage: 0 | 1; player: string; paused: boolean; onFinish: (win: boolean) => void; winPoints: number }) {
  const [fight, setFight] = useState(() => initialFight(stage));
  const [started, setStarted] = useState(false);
  const root = useRef<HTMLElement>(null);
  const startButton = useRef<HTMLButtonElement>(null);
  const firstControl = useRef<HTMLButtonElement>(null);
  const reported = useRef(false);
  const lastImpact = useRef(0);
  const { outcome } = fight;
  const time = Math.ceil((FIGHT_TICKS - fight.tick) * TICK_MS / 1000);
  const impact = fight.impact;
  const opponent = arenaOpponents[stage];
  const warning = warningFor(fight);
  const guarding = fight.guardSince !== null;
  const shield = enemyShield(fight);

  useEffect(() => { (started ? firstControl : startButton).current?.focus(); }, [started]);
  useEffect(() => {
    if (!started || paused || outcome) return;
    const timer = window.setInterval(() => {
      if (root.current && !root.current.closest('[inert]')) setFight(fightTick);
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [started, paused, outcome]);
  useEffect(() => {
    if (!started || paused || outcome) return;
    const keydown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || root.current?.closest('[inert]')) return;
      const key = event.key.toUpperCase();
      const action = key === 'ARROWLEFT' ? 'back' : key === 'ARROWRIGHT' ? 'forward' : fightControls.find(control => control.key === key)?.id;
      if (!action) return;
      event.preventDefault();
      if (!event.repeat || action === 'back' || action === 'forward') setFight(old => fightAction(old, action));
    };
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, [started, paused, outcome]);
  useEffect(() => {
    if (impact && impact.id > lastImpact.current) {
      lastImpact.current = impact.id;
      playPixelSound(impact.to === 'opponent' ? 'slash' : 'warning');
    }
  }, [impact]);
  useEffect(() => {
    if (!outcome || reported.current) return;
    reported.current = true;
    onFinish(outcome === 'win');
  }, [outcome, onFinish]);

  const takeAction = (action: FightAction) => {
    if (started && !paused) setFight(old => fightAction(old, action));
  };
  return <section ref={root} aria-label="Duel pixel Paregreg" className="min-w-0 border-2 border-[#b99444] bg-[#22222f] p-3">
    <div className="mb-2 flex items-center justify-between gap-3">
      <h3 className="break-words text-[23px] leading-none text-[#f2c14e]">Duel {stage + 1}/{arenaOpponents.length} · {opponent.name}{player ? ` · ${player}` : ''}</h3>
      <span role="timer" aria-label="Waktu duel tersisa" className="font-pixel text-[15px] text-[#fff6dc]">{time}s</span>
    </div>
    <div className="grid grid-cols-2 gap-3"><Health label="Tim" hp={fight.playerHP}/><Health label="Lawan" hp={fight.opponentHP} enemy/></div>
    <div className="mt-2 flex items-center gap-3 text-[21px] leading-none text-[#e5d4a8]">
      <span>Stamina {fight.energy}/{ENERGY}</span>
      <div role="progressbar" aria-label="Stamina" aria-valuemin={0} aria-valuemax={ENERGY} aria-valuenow={fight.energy} className="h-3 max-w-32 flex-1 border border-[#ab925f] bg-[#101b29]"><div style={{ width: `${fight.energy}%` }} className="h-full bg-[#76c5cb]"/></div>
      {opponent.armored && <span className="ml-auto">{shield ? 'Perisai lawan aktif' : 'Lawan terbuka'}</span>}
    </div>
    <div className={`relative mt-2 h-[144px] overflow-hidden border-2 ${warning && !warning.blockable ? 'border-[#ff9b67]' : 'border-[#857451]'} bg-gradient-to-b from-[#253c4a] to-[#77594a]`} aria-hidden="true">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 360 120" preserveAspectRatio="none" shapeRendering="crispEdges">
        <path d="M0 67h28V51h32V38h29v14h19v11h40V45h56v-8h27v13h40V34h24v14h33v13h32v59H0Z" fill="#594044"/>
        <path d="M128 27h19V16h66v11h19v18h-15v44h-25V66h-24v23h-25V45h-15Z" fill="#8a4c3c"/>
        <path d="M127 44h106m-90 9h25m24 0h25m-74 12h25m24 0h25" fill="none" stroke="#5a3638" strokeWidth="3"/>
        <path d="M0 94h360v26H0Z" fill="#4a3735"/><path d="M0 94h360m-360 11h360m-340 0-12 15m64-15-12 15m64-15-12 15m66-15-12 15m66-15-12 15m65-15-12 15m65-15-12 15" fill="none" stroke="#bb8862" strokeWidth="2"/>
      </svg>
      {([
        { side: 'player', x: fight.x, color: '#4b9c9e', guard: guarding, warn: false },
        { side: 'opponent', x: fight.rival, color: opponent.color, guard: shield, warn: warning !== null },
      ] as const).map(unit => {
        const flash = impact && fight.tick - impact.at < 4 ? impact : null;
        const hit = flash?.to === unit.side;
        return <div key={unit.side} style={{ left: `${8 + unit.x * 10}%` }} className="absolute bottom-3 -translate-x-1/2 transition-[left] duration-100">
          {unit.warn && <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[25px] leading-none text-[#fff6dc]">!</span>}
          <div className={unit.side === 'opponent' ? '-scale-x-100' : ''}>
            <div key={flash?.id ?? 'idle'} className={`[&_svg]:h-[92px] [&_svg]:w-[70px] ${hit ? 'motion-safe:animate-[player-flinch_.25s_steps(3)]' : flash ? 'motion-safe:animate-[boss-slash_.25s_steps(3)]' : ''} ${unit.guard ? 'drop-shadow-[0_0_5px_#a5e7ff]' : ''}`}><Sprite color={unit.color} large/></div>
          </div>
          {hit && <span key={flash.id} className="absolute -right-4 top-4 bg-[#18202a] px-1 text-[27px] leading-none text-[#ffd99a] motion-safe:animate-[star-pop_.2s_steps(3)]">−{flash.damage}</span>}
        </div>;
      })}
      {outcome && <div className="absolute inset-0 grid place-items-center bg-[#0e1622]/55 text-center font-pixel text-[21px] text-[#fff6dc]">{outcome === 'time' ? 'WAKTU HABIS' : 'K.O.'}</div>}
    </div>
    {started && !outcome && <p className={`mt-1 min-h-6 text-[23px] leading-none ${warning && !warning.blockable ? 'text-[#ffb7a9]' : 'text-[#f2c14e]'}`}>{warning
      ? `${warning.label} · ${warning.blockable ? 'Blok atau elak' : 'Tak bisa diblokir — elak!'}`
      : fight.tick < fight.exposedUntil ? 'Lawan terbuka · kesempatan membalas' : 'Amati gerakan lawan'}</p>}
    <p role="status" className="my-2 min-h-6 text-[22px] leading-none text-[#fff6dc]">{outcome
      ? outcome === 'win' ? `Menang K.O. · ${signed(winPoints)} poin` : `${outcome === 'loss' ? 'Tim kalah K.O.' : 'Waktu duel habis'} · 0 poin`
      : fight.message}</p>
    {!started ? <><p className="mb-2 text-[21px] leading-tight text-[#e5d4a8]">{opponent.style}</p><button ref={startButton} type="button" onClick={() => setStarted(true)} className="pixel-button min-h-12 px-4 text-[14px]">Mulai Duel</button></>
      : !outcome && <div role="group" aria-label="Kontrol duel" className="grid grid-cols-6 gap-2 [@media(pointer:coarse)]:grid-cols-3">
        {fightControls.map((control, i) => <button key={control.id} type="button" ref={i === 0 ? firstControl : undefined} aria-disabled={!canAct(fight, control.id)} aria-pressed={control.id === 'guard' ? guarding : undefined} onClick={() => takeAction(control.id)} className={`min-h-12 border-2 border-[#947b50] px-1 py-1 text-[21px] leading-none hover:border-[#f2c14e] aria-disabled:text-[#c4b8a0] ${control.id === 'guard' && guarding ? 'bg-[#e8b844] text-[#22190f]' : 'bg-[#14202f] text-[#fff6dc]'}`}>
          {control.label} <span aria-hidden="true" className="block text-[19px]">[{control.key}]</span>
        </button>)}
      </div>}
    {!outcome && <p className="mt-2 text-[20px] leading-tight text-[#e5d4a8]">Cepat: 15 damage, jangkauan 2 langkah. Kuat: 30 damage, harus dekat. Ketuk blok sesaat sebelum terkena untuk menangkis. Elak memakai stamina; lepaskan blok untuk memulihkannya.</p>}
    <p className="mt-2 text-[20px] leading-none text-[#e5d4a8]">Simulasi fiksi; bukan reka ulang hasil Perang Paregreg.</p>
  </section>;
}
