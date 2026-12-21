import { useEffect, useRef, useState } from 'react';
import { PixelButton, RpgWindow, Sprite } from './components';
import { FocusDialog } from './game-ui';
import { MISSION_WORLDS, isMissionWalkable } from './mission-worlds';
import type { MissionId } from './mission-data';
import type { Point } from './trowulan-world';
import MissionScenery from './MissionScenery';

type Props = {
  missionId: MissionId;
  step: number; // 0: temui pemandu, 1-3: petunjuk, 4: lapor
  onStep: (step: number) => void;
  onBack: () => void;
  onStartQuiz: (cluesCollected: number) => void;
};
type Talk = { title: string; lines: string[]; page?: number; finish?: () => void; action?: string };

const at = (p: Point) => ({ left: `${p.x / 12.8}%`, top: `${p.y / 7.2}%` });

export default function MissionWorld({ missionId, step, onStep, onBack, onStartQuiz }: Props) {
  const config = MISSION_WORLDS[missionId];
  const [position, setPosition] = useState<Point>(config.spawn);
  const [target, setTarget] = useState<Point | null>(null);
  const [talk, setTalk] = useState<Talk | null>(null);
  const [line, setLine] = useState(0);
  const keys = useRef(new Set<string>());
  const posRef = useRef<Point>(config.spawn);
  const stageRef = useRef<HTMLDivElement>(null);
  const blocked = talk !== null;

  const clue = step >= 1 && step <= 3 ? config.clues[step - 1] : null;
  const goal = clue ?? config.guide;
  const goalText = step === 0 ? `Temui ${config.guide.name}` : clue ? clue.goal : `Kembali dan lapor ke ${config.guide.name}`;
  const near = (p: Point) => Math.hypot(posRef.current.x - p.x, posRef.current.y - p.y) <= 75;
  const open = (next: Talk) => { setLine(0); setTalk(next); };

  const interact = () => {
    if (clue && near(clue)) {
      open({ title: clue.title, lines: [clue.text], page: clue.page, action: 'Simpan petunjuk', finish: () => onStep(step + 1) });
    } else if (near(config.guide)) {
      const g = config.guide;
      if (step === 0) open({ title: g.name, lines: g.lines, action: 'Mulai menjelajah', finish: () => onStep(1) });
      else if (step === 4) open({ title: g.name, lines: g.done, action: 'Mulai kuis', finish: () => onStartQuiz(3) });
      else open({ title: g.name, lines: [`Tugasmu sekarang: ${goalText.toLowerCase()}.`] });
    } else if (near(config.extra)) {
      open({ title: config.extra.name, lines: config.extra.lines });
    }
  };
  const canInteract = near(config.guide) || near(config.extra) || (clue !== null && near(clue));

  useEffect(() => {
    if (blocked) { keys.current.clear(); setTarget(null); return; }
    stageRef.current?.focus({ preventScroll: true });
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        e.preventDefault(); keys.current.add(k); setTarget(null);
      }
      if (k === 'e' && !e.repeat) { e.preventDefault(); interact(); }
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    const blur = () => keys.current.clear();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  });

  useEffect(() => {
    if (blocked) return;
    let raf = 0;
    let prev = 0;
    const speed = 220;

    const tick = (time: number) => {
      const dt = Math.min((time - prev) / 1000 || 0, 0.04);
      prev = time;
      const pos = posRef.current;

      let dx =
        Number(keys.current.has('d') || keys.current.has('arrowright')) -
        Number(keys.current.has('a') || keys.current.has('arrowleft'));
      let dy =
        Number(keys.current.has('s') || keys.current.has('arrowdown')) -
        Number(keys.current.has('w') || keys.current.has('arrowup'));

      if (!dx && !dy && target) {
        dx = target.x - pos.x;
        dy = target.y - pos.y;
        if (Math.hypot(dx, dy) < 6) {
          dx = 0;
          dy = 0;
          setTarget(null);
        }
      }

      const len = Math.hypot(dx, dy);
      if (len > 0) {
        const dist = target ? Math.min(speed * dt, len) : speed * dt;
        const nx = pos.x + (dx / len) * dist;
        const ny = pos.y + (dy / len) * dist;
        const x = isMissionWalkable(config, nx, pos.y) ? nx : pos.x;
        const y = isMissionWalkable(config, x, ny) ? ny : pos.y;
        if (x !== pos.x || y !== pos.y) {
          posRef.current = { x, y };
          setPosition({ x, y });
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [blocked, target, config]);

  const last = talk !== null && line >= talk.lines.length - 1;
  const advance = () => {
    if (!last) return setLine(line + 1);
    const done = talk?.finish;
    setTalk(null);
    done?.();
  };

  return (
    <div ref={stageRef} tabIndex={-1} className="absolute inset-0 overflow-hidden bg-[#14202f] outline-none">
      <div
        className="absolute inset-0"
        onPointerDown={(e) => {
          if (blocked) return;
          const r = e.currentTarget.getBoundingClientRect();
          setTarget({ x: ((e.clientX - r.left) * 1280) / r.width, y: ((e.clientY - r.top) * 720) / r.height });
        }}
      >
        <MissionScenery id={missionId} ground={config.ground} from={position} to={goal} />

        {config.clues.map((c, i) => (
          <div
            key={c.title}
            style={at(c)}
            className={`absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center border-2 text-[26px] ${
              i + 1 === step ? 'border-[#f2c14e] bg-[#14202f] text-[#fff1a3] shadow-[0_0_18px_#f2c14e]' : 'border-[#14202f]/60 bg-[#14202f]/70 text-[#e5d4a8]'
            }`}
          >
            {step > i + 1 ? '✓' : i + 1 === step ? '✦' : i + 1}
          </div>
        ))}

        {[config.guide, config.extra].map((n) => (
          <div key={n.name} style={at(n)} className="absolute -translate-x-1/2 -translate-y-3/4">
            <span className="npc-idle block"><Sprite color={n.color} /></span>
            <span className="block whitespace-nowrap border border-[#b99444] bg-[#14202f] px-2 text-[18px]">{n.name}</span>
          </div>
        ))}

        <div style={at({ x: goal.x, y: goal.y - (clue ? 48 : 90) })} className="firefly pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-[34px] text-[#f2c14e] [text-shadow:2px_2px_#14202f]">▼</div>

        <div style={at(position)} className="pointer-events-none absolute -translate-x-1/2 -translate-y-3/4">
          <Sprite color="#58b6bd" />
        </div>
      </div>

      <RpgWindow className="absolute left-4 right-4 top-3 z-10 flex items-center justify-between gap-4 !px-4 !py-2">
        <div>
          <p className="text-[18px] text-[#e5d4a8]">{config.title} ({config.place})</p>
          <p className="text-[26px] text-[#f2c14e]" role="status">{goalText}</p>
        </div>
        <ol className="flex gap-1 text-[18px]">
          {['Pemandu', 'Petunjuk 1', 'Petunjuk 2', 'Petunjuk 3', 'Lapor'].map((label, i) => (
            <li key={label} className={`border px-2 ${i === step ? 'border-[#f2c14e] bg-[#f2c14e] text-[#14202f]' : 'border-[#b99444]/60'}`}>
              {i < step ? '✓ ' : ''}{label}
            </li>
          ))}
        </ol>
        <PixelButton onClick={onBack}>Peta</PixelButton>
      </RpgWindow>

      {canInteract && !blocked && (
        <PixelButton className="absolute bottom-5 right-5 z-10 !text-[22px]" onClick={interact}>Interaksi (E)</PixelButton>
      )}

      {talk && (
        <div className="absolute inset-0 z-30 flex items-end justify-center bg-[#08121e]/65 pb-8">
          <FocusDialog label={talk.title} close={() => setTalk(null)}>
            <RpgWindow className="w-[940px] max-w-[94vw] space-y-3">
              <h2 className="font-pixel text-[18px] text-[#f2c14e]">{talk.title}</h2>
              <p className="text-[27px] leading-8">{talk.lines[line]}</p>
              {talk.page && <p className="text-[18px] text-[#e5d4a8]">Rujukan: Modul, hlm. {talk.page}</p>}
              <div className="text-right">
                <PixelButton onClick={advance}>{last ? talk.action ?? 'Tutup' : 'Lanjut'}</PixelButton>
              </div>
            </RpgWindow>
          </FocusDialog>
        </div>
      )}
    </div>
  );
}
