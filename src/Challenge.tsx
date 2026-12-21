import { useEffect, useRef, useState, type FormEvent } from 'react';
import { PixelButton, RpgWindow } from './components';
import { Confirmation } from './Pause';
import { playPixelSound } from './pixel-audio';
import ChallengeArena from './ChallengeArena';
import { duelCount, mapSlots, mapTiles, paregreg, quiz, rounds, teamRoles, type Tile } from './challenge-content';
import {
  TOTAL,
  MIN_TEAM_SIZE,
  MAX_TEAM_SIZE,
  assignTeam,
  emptyTeam,
  formatDuration,
  gradeMap,
  hasDuplicateMembers,
  loadStandings,
  placeTile,
  pointsAt,
  recordStanding,
  scoreFor,
  signed,
  standingScore,
  tileLabel,
  validTeam,
  type Standing,
} from './challenge-logic';

const ink = 'text-[#e5d4a8]';
const gold = 'text-[#f2c14e]';
const primary = '!border-[#f2c14e] !bg-[#e8b844] !text-[#22190f] hover:!bg-[#ffdb78]';
const letters = ['A', 'B', 'C', 'D'];
const freshMap = () => mapSlots.map((): Tile | null => null);
const counts = [paregreg.length + duelCount, mapSlots.length, quiz.length];
const elapsed = (start: number) => Math.floor(Math.max(0, performance.now() - start) / 1000);
const clampScore = (value: number) => Math.max(0, Math.min(100, Math.round(value)));
const API_BASE = (
(import.meta.env.DEV ? 'http://localhost:3001/api' : 'https://majapahit-game-ce4bb.containers.snapdeploy.app/api')
).replace(/\/+$/, '');

type View = 'lobby' | 'run' | 'result' | 'board';

type ApiLeaderboardRow = {
  student_id: number;
  nama_siswa: string;
  kelas: string;
  skor_tertinggi: number;
  waktu_tercepat?: number | null;
};

const rowScore = (row: Standing) => {
  const raw = (row as Standing & { score?: number }).score;
  return clampScore(Number.isFinite(Number(raw)) ? Number(raw) : standingScore(row));
};

function sortStandings(list: Standing[]): Standing[] {
  return [...list].sort((a, b) => {
    const scoreDiff = rowScore(b) - rowScore(a);
    if (scoreDiff !== 0) return scoreDiff;
    const aTime = a.seconds > 0 ? a.seconds : Number.MAX_SAFE_INTEGER;
    const bTime = b.seconds > 0 ? b.seconds : Number.MAX_SAFE_INTEGER;
    if (aTime !== bTime) return aTime - bTime;
    return a.name.localeCompare(b.name);
  });
}

async function fetchRemoteStandings(): Promise<Standing[] | null> {
  try {
    const res = await fetch(`${API_BASE}/leaderboard`, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = (await res.json()) as ApiLeaderboardRow[];
    if (!Array.isArray(data)) return null;
    return sortStandings(
      data.map((row) => ({
        name: row.nama_siswa,
        members: row.kelas && row.kelas !== 'UMUM' ? [row.kelas] : [],
        score: clampScore(Number(row.skor_tertinggi) || 0),
        seconds: Math.max(0, Number(row.waktu_tercepat) || 0),
        correct: 0,
      }))
    );
  } catch {
    return null;
  }
}

async function postChallengeRun(payload: {
  teamName: string;
  members: string[];
  score: number;
  correctCount: number;
  durationSec: number;
  runKey: string;
}): Promise<boolean> {
  try {
    const safeScore = clampScore(payload.score);
    const accuracyPct = TOTAL > 0 ? Number(((payload.correctCount / TOTAL) * 100).toFixed(2)) : 0;
    const kelas = payload.members.filter(Boolean).join(' · ') || 'UMUM';
    const res = await fetch(`${API_BASE}/runs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nama_siswa: payload.teamName,
        kelas,
        mode: 'challenge',
        skor: safeScore,
        stars: safeScore >= 90 ? 3 : safeScore >= 70 ? 2 : 1,
        accuracy_pct: accuracyPct,
        duration_sec: payload.durationSec,
        idempotency_key: payload.runKey,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

function RunClock({ start, finish }: { start: number; finish: number | null }) {
  const [seconds, setSeconds] = useState(() => elapsed(start));
  useEffect(() => {
    if (finish !== null) return;
    const tick = () => setSeconds(elapsed(start));
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [start, finish]);
  return (
    <div className="border-l border-[#947b50] pl-5 text-right leading-none">
      <p className={ink}>Waktu kelompok</p>
      <p role="timer" aria-label="Durasi pengerjaan" className={`mt-1 text-[32px] tabular-nums ${gold}`}>
        {formatDuration(finish ?? seconds)}
      </p>
    </div>
  );
}

function RoundList({ active }: { active?: number }) {
  return (
    <ol className="space-y-3" aria-label="Ronde Challenge">
      {rounds.map((round, i) => (
        <li
          key={round.title}
          aria-current={active === i ? 'step' : undefined}
          className={`flex gap-4 border-2 p-3 ${active === i ? 'border-[#e8b844] bg-[#352a24]' : 'border-[#615641] bg-[#14202f]'}`}
        >
          <span aria-hidden="true" className={`grid h-11 w-11 shrink-0 place-items-center border border-[#aa8c4d] bg-[#232732] text-[30px] ${gold}`}>
            {round.icon}
          </span>
          <div>
            <h2 className={`text-[27px] leading-none ${gold}`}>{`0${i + 1} / ${round.title}`}</h2>
            <p className={`mt-1 text-[23px] leading-none ${ink}`}>{round.description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function MapArt({ selected, checked, place }: { selected: Tile | null; checked: boolean; place: (slot: number) => void }) {
  return (
    <div className="relative aspect-[8/5] overflow-hidden border-2 border-[#b99444] bg-[#1c4959]">
      <svg aria-hidden="true" className="absolute inset-0 h-full w-full" viewBox="0 0 320 200" preserveAspectRatio="none" shapeRendering="crispEdges">
        <defs>
          <pattern id="wave-grid" width="26" height="14" patternUnits="userSpaceOnUse">
            <path d="M3 5h9m5 6h6" stroke="#397482" strokeWidth="2" />
          </pattern>
          <pattern id="field-grid" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M0 16V0h16" stroke="#a59a60" fill="none" />
          </pattern>
        </defs>
        <path d="M0 0h320v200H0z" fill="url(#wave-grid)" />
        <path d="M0 55h42V43h55v10h44v9h34v9h33V60h34v12h47v14h31v114H0Z" fill="#54633b" stroke="#d5ac63" strokeWidth="4" />
        <path d="M0 65h46V53h47v10h44v9h34v9h40V70h27v12h47v14h35v104H0Z" fill="#78824b" />
        <path d="M16 128h84v-22h25v18h44v37h-30v38H16Z" fill="url(#field-grid)" />
        <path d="M-8 169h69v-19h53v-14h50v-20h22V98h48V79" fill="none" stroke="#2f6275" strokeWidth="11" />
        <path d="M-8 169h69v-19h53v-14h50v-20h22V98h48V79" fill="none" stroke="#56a1ac" strokeWidth="5" />
        <path d="M181 157h16v-14h14v14h15v22h-45Zm66-20h46v44h-46Z" fill="#536940" />
        <path d="M47 49h25v5H47zM45 43h6v17h-6zm11 7h4v10h-4zm13-3h5v13h-5z" fill="#a96e41" />
        <path d="M221 127h12v-16h12v16h12v15h-36Zm7-19h21v-4h-21Z" fill="#863e2c" />
      </svg>
      {mapSlots.map(({ x, y, clue }, i) => {
        const style = { left: `${x}%`, top: `${y}%` };
        const marker =
          'absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center border-2 border-[#f2c14e] bg-[#14202f] font-pixel text-[14px] text-[#fff6dc] shadow-[3px_3px_0_#172127]';
        return checked ? (
          <span key={i} style={style} className={marker} aria-hidden="true">
            {letters[i]}
          </span>
        ) : (
          <button
            key={i}
            type="button"
            style={style}
            className={`${marker} world-target ${selected ? 'hover:bg-[#e8b844] hover:text-[#22190f]' : 'cursor-default'}`}
            aria-label={`Pos ${letters[i]} pada peta: ${clue}`}
            aria-disabled={!selected}
            onClick={() => place(i)}
          >
            {letters[i]}
          </button>
        );
      })}
    </div>
  );
}

function MapRound({
  placements,
  selected,
  checked,
  points,
  select,
  place,
}: {
  placements: (Tile | null)[];
  selected: Tile | null;
  checked: boolean;
  points: number[];
  select: (tile: Tile) => void;
  place: (slot: number) => void;
}) {
  return (
    <div className="mt-4 grid grid-cols-[0.9fr_1.1fr] gap-5">
      <div>
        <MapArt selected={selected} checked={checked} place={place} />
        <p className={`mt-1 text-[20px] ${ink}`}>Peta skematis, bukan batas wilayah atau lokasi presisi.</p>
        {!checked && (
          <div role="group" aria-label="Pilihan penanda" className="mt-2 grid grid-cols-3 gap-2">
            {mapTiles.map((tile) => (
              <button
                key={tile.id}
                type="button"
                aria-pressed={selected === tile.id}
                onClick={() => select(tile.id)}
                className={`min-h-12 border-2 px-2 py-2 text-[23px] leading-none ${
                  selected === tile.id
                    ? 'border-[#f2c14e] bg-[#e8b844] text-[#22190f]'
                    : 'border-[#947b50] bg-[#263342] text-[#fff6dc] hover:border-[#f2c14e]'
                }`}
              >
                {tile.label}
                {placements.includes(tile.id) && <span className="block text-[20px]">Pos {letters[placements.indexOf(tile.id)]}</span>}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="space-y-2">
        {mapSlots.map((slot, i) => {
          const right = placements[i] === slot.answer;
          return checked ? (
            <div key={slot.answer} className="border-2 border-[#615641] bg-[#14202f] px-3 py-2 leading-none">
              <p className={right ? 'text-[#b6efb0]' : 'text-[#ffb7a9]'}>
                {letters[i]}. {tileLabel(placements[i])} · {signed(points[i] ?? 0)} poin
              </p>
              {!right && <p className="mt-1">Kunci: {tileLabel(slot.answer)}</p>}
              <p className={`mt-1 text-[21px] ${ink}`}>
                {slot.explanation} <span className={gold}>({slot.source})</span>
              </p>
            </div>
          ) : (
            <button
              key={slot.answer}
              type="button"
              aria-disabled={!selected}
              onClick={() => place(i)}
              className="flex min-h-16 w-full items-center gap-3 border-2 border-[#947b50] bg-[#14202f] px-3 py-2 text-left leading-none hover:border-[#f2c14e]"
            >
              <span className={`font-pixel text-[15px] ${gold}`}>{letters[i]}</span>
              <span>
                {slot.clue}
                <span className={`mt-1 block text-[22px] ${gold}`}>{tileLabel(placements[i])}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Leaderboard({ rows, loading }: { rows: Standing[]; loading: boolean }) {
  const sortedRows = sortStandings(rows);
  if (loading && !sortedRows.length) {
    return (
      <div className="border-2 border-[#615641] bg-[#14202f] p-5">
        <h2 className={`text-[30px] ${gold}`}>Memuat peringkat...</h2>
        <p>Mengambil data leaderboard dari server.</p>
      </div>
    );
  }
  if (!sortedRows.length) {
    return (
      <div className="border-2 border-[#615641] bg-[#14202f] p-5">
        <h2 className={`text-[30px] ${gold}`}>Belum ada peringkat</h2>
        <p>Selesaikan ketiga ronde untuk mencatat poin dan waktu kelompok pertama.</p>
      </div>
    );
  }
  const high = rowScore(sortedRows[0]);
  const low = rowScore(sortedRows[sortedRows.length - 1]);
  return (
    <div>
      <div className="mb-4 grid grid-cols-2 gap-4">
        {[
          ['Tertinggi', high],
          ['Terendah', low],
        ].map(([label, score]) => (
          <div key={String(label)} className="border-2 border-[#8d743d] bg-[#242836] px-4 py-2">
            <p className={ink}>{label}</p>
            <p className={`text-[36px] leading-none ${gold}`}>{score} poin</p>
          </div>
        ))}
      </div>
      <table className="w-full table-fixed border-collapse bg-[#14202f] text-left text-[25px] leading-none">
        <caption className="sr-only">Peringkat kelompok berdasarkan poin tertinggi, lalu waktu tercepat</caption>
        <thead className="bg-[#303749] text-[#f2c14e]">
          <tr>
            <th scope="col" className="w-28 px-3 py-3">Peringkat</th>
            <th scope="col" className="px-3 py-3">Kelompok</th>
            <th scope="col" className="w-20 px-3 py-3 text-right">Poin</th>
            <th scope="col" className="w-28 px-3 py-3 text-right">Waktu</th>
          </tr>
        </thead>
        <tbody>
          {sortedRows.map((row, idx) => (
            <tr key={`${row.name}-${idx}`} className="border-b border-[#615641]">
              <td className="px-3 py-2">
                {sortedRows.findIndex(
                  (other) => rowScore(other) === rowScore(row) && other.seconds === row.seconds
                ) + 1}
              </td>
              <th scope="row" className="break-words px-3 py-2 font-normal">
                {row.name}
                {row.members?.length ? <span className={`mt-1 block text-[20px] leading-tight ${ink}`}>{row.members.join(' · ')}</span> : null}
              </th>
              <td className={`px-3 py-2 text-right ${gold}`}>{rowScore(row)}</td>
              <td className="px-3 py-2 text-right tabular-nums">{formatDuration(row.seconds)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Challenge({ back, boardOnly = false }: { back: () => void; boardOnly?: boolean }) {
  const [view, setView] = useState<View>(boardOnly ? 'board' : 'lobby');
  const [boardReturn, setBoardReturn] = useState<'lobby' | 'result'>('lobby');
  const [name, setName] = useState('');
  const [members, setMembers] = useState(emptyTeam);
  const [start, setStart] = useState(0);
  const [finish, setFinish] = useState<number | null>(null);
  const [rows, setRows] = useState<Standing[]>(() => sortStandings(loadStandings()));
  const [boardLoading, setBoardLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [round, setRound] = useState(0);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [draft, setDraft] = useState<number | null>(null);
  const [duel, setDuel] = useState<boolean | null>(null);
  const [selected, setSelected] = useState<Tile | null>(null);
  const [placements, setPlacements] = useState(freshMap);
  const [mapChecked, setMapChecked] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const runKeyRef = useRef<string>('');
  const submittedRef = useRef<boolean>(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const nextControl = useRef<HTMLButtonElement>(null);
  const body = useRef<HTMLDivElement>(null);

  const questions = round === 0 ? paregreg : quiz;
  const question = questions[index];
  const duelStage = round === 0 ? question.duel : undefined;
  const checked = round === 1 ? mapChecked : chosen !== null && (duelStage === undefined || duel !== null);
  const activeRound = rounds[round];
  const score = clampScore(scoreFor(answers));
  const ready = !!name.trim() && validTeam(members);
  const assigned = assignTeam(members);
  const arenaOpen = view === 'run' && duelStage !== undefined && chosen !== null;
  const lead = round === 1 ? 1 : arenaOpen ? 0 : 2;
  // Poin jawaban pilihan ganda terakhir (jika duel sudah selesai, ada satu penilaian setelahnya).
  const choicePoints = pointsAt(answers, answers.length - (duel === null ? 1 : 2));

  async function refreshBoard() {
    setBoardLoading(true);
    const remote = await fetchRemoteStandings();
    if (remote && remote.length > 0) {
      setRows(sortStandings(remote));
      setSyncStatus('Sinkron dengan server');
    } else {
      setRows(sortStandings(loadStandings()));
      setSyncStatus('Menampilkan cache lokal');
    }
    setBoardLoading(false);
  }

  function quit() {
    if (view === 'run' && finish !== null) setView('result');
    else if (view === 'run') setConfirm(true);
    else if (view === 'board') boardOnly ? back() : setView(boardReturn);
    else back();
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || event.repeat || confirm) return;
      event.preventDefault();
      quit();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    if (body.current) body.current.scrollTop = 0;
    heading.current?.focus();
  }, [view, round, index]);

  useEffect(() => {
    if (checked && view === 'run') nextControl.current?.focus();
  }, [checked, view]);

  useEffect(() => {
    if (view === 'board') void refreshBoard();
  }, [view]);

  useEffect(() => {
    if (answers.length !== TOTAL || finish === null || submittedRef.current) return;
    submittedRef.current = true;
    const memberNames = assigned.map((role) => role.member);
    const localNext = recordStanding(name, answers, finish, memberNames);
    setRows(sortStandings(localNext));
    setSyncStatus('Menyimpan ke server...');
    void (async () => {
      const ok = await postChallengeRun({
        teamName: name,
        members: memberNames,
        score,
        correctCount: answers.filter(Boolean).length,
        durationSec: finish,
        runKey: runKeyRef.current || `${Date.now()}-${name}`,
      });
      const remote = await fetchRemoteStandings();
      if (remote && remote.length > 0) {
        setRows(sortStandings(remote));
        setSyncStatus(ok ? 'Tersimpan di server' : 'Sinkron dengan server');
      } else {
        setSyncStatus(ok ? 'Tersimpan di server' : 'Gagal sinkron, tersimpan lokal');
      }
    })();
  }, [answers, finish, assigned, name, score]);

  function begin(event: FormEvent) {
    event.preventDefault();
    if (!ready) return;
    runKeyRef.current = `chal-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    submittedRef.current = false;
    setSyncStatus(null);
    setName(name.trim());
    setStart(performance.now());
    setFinish(null);
    setAnswers([]);
    setRound(0);
    setIndex(0);
    setChosen(null);
    setDraft(null);
    setDuel(null);
    setSelected(null);
    setPlacements(freshMap());
    setMapChecked(false);
    setView('run');
  }

  function submitChoice() {
    if (chosen !== null || draft === null) return;
    const correct = draft === question.answer;
    const next = [...answers, correct];
    setChosen(draft);
    setAnswers(next);
    if (next.length === TOTAL) {
      setFinish(elapsed(start));
    }
    playPixelSound(correct ? 'correct' : 'wrong');
  }

  function submitDuel(won: boolean) {
    if (duel !== null || !arenaOpen) return;
    const next = [...answers, won];
    setDuel(won);
    setAnswers(next);
    if (next.length === TOTAL) {
      setFinish(elapsed(start));
    }
    playPixelSound(won ? 'correct' : 'wrong');
  }

  function checkMap() {
    if (mapChecked || placements.includes(null)) return;
    const graded = gradeMap(placements);
    const next = [...answers, ...graded];
    setMapChecked(true);
    setAnswers(next);
    if (next.length === TOTAL) {
      setFinish(elapsed(start));
    }
    playPixelSound(graded.every(Boolean) ? 'correct' : 'wrong');
  }

  function advance() {
    if (!checked) return;
    if (round !== 1 && index + 1 < questions.length) {
      setIndex(index + 1);
      setChosen(null);
      setDraft(null);
      setDuel(null);
    } else if (round < rounds.length - 1) {
      setRound(round + 1);
      setIndex(0);
      setChosen(null);
      setDraft(null);
      setDuel(null);
    } else {
      setView('result');
    }
  }

  function showBoard(from: 'lobby' | 'result') {
    setBoardReturn(from);
    setView('board');
  }

  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#132a31]/95 via-[#14202f]/95 to-[#241a20]/95 px-12 py-8">
      <RpgWindow className="flex h-full flex-col overflow-hidden !p-0" inert={confirm}>
        <header className="flex shrink-0 items-center justify-between gap-6 border-b-2 border-[#b99444] bg-[#172432] px-7 py-4">
          <div>
            <p className={`font-pixel text-[12px] tracking-wider ${ink}`}>
              KERAJAAN MAJAPAHIT <span aria-hidden="true">◆</span> TANTANGAN SEJARAH
            </p>
            <h1 className="game-title mt-2 text-[24px] leading-snug">CHALLENGE KELOMPOK</h1>
          </div>
          {view === 'run' && (
            <div className="ml-auto text-right leading-none" aria-live="polite">
              <p className={ink}>
                {answers.length}/{TOTAL} dinilai
              </p>
              <p className={`mt-1 text-[32px] ${gold}`}>{score} poin</p>
            </div>
          )}
          {view === 'run' && <RunClock start={start} finish={finish} />}
          <PixelButton className="!text-[14px]" onClick={quit}>
            {view === 'run' ? (finish === null ? 'Keluar' : 'Lihat Hasil') : view === 'lobby' || view === 'result' || boardOnly ? 'Menu Utama' : 'Kembali'}
          </PixelButton>
        </header>
        <div ref={body} className="min-h-0 flex-1 overflow-y-auto px-7 py-5">
          {view === 'lobby' && (
            <div className="grid grid-cols-[1fr_1fr] gap-7">
              <section>
                <p className={`text-[23px] tracking-wider ${gold}`}>3 RONDE / {TOTAL} PENILAIAN</p>
                <h2 ref={heading} tabIndex={-1} className="mt-2 font-pixel text-[21px] leading-relaxed">
                  Bentuk Kelompok
                </h2>
                <p className={`mt-2 text-[24px] leading-tight ${ink}`}>
                  Main {MIN_TEAM_SIZE}–{MAX_TEAM_SIZE} siswa di satu perangkat. Pilih siapa yang mengisi tiap peran sebelum mulai.
                </p>
                <form onSubmit={begin} className="mt-3">
                  <label htmlFor="challenge-name" className="block text-[25px]">
                    Nama kelompok
                  </label>
                  <input
                    id="challenge-name"
                    required
                    maxLength={24}
                    autoComplete="off"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Contoh: Tim Trowulan"
                    className="min-h-12 w-full border-2 border-[#b99444] bg-[#101b29] px-3 text-[26px] text-[#fff6dc] placeholder:text-[#c3b594]"
                  />
                  <fieldset className="mt-2">
                    <legend className={`text-[21px] ${ink}`}>Nama panggilan anggota</legend>
                    <div className="grid grid-cols-3 gap-2">
                      {members.map((member, i) => (
                        <label key={i} className="min-w-0 text-[21px] leading-none">
                          <span className="block text-[20px]">
                            Anggota {i + 1}
                            {i >= MIN_TEAM_SIZE ? ' (opsional)' : ''}
                          </span>
                          <strong className={`mt-1 block ${gold}`}>{teamRoles[i].title}</strong>
                          <input
                            required={i < MIN_TEAM_SIZE}
                            maxLength={16}
                            autoComplete="off"
                            value={member}
                            onChange={(event) => setMembers((old) => old.map((value, index) => (index === i ? event.target.value : value)))}
                            className="mt-1 w-full border-2 border-[#947b50] bg-[#101b29] px-2 text-[23px] text-[#fff6dc]"
                          />
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  {hasDuplicateMembers(members) && (
                    <p role="status" className="mt-1 text-[21px] text-[#ffb7a9]">
                      Gunakan nama panggilan yang berbeda.
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-3">
                    <PixelButton type="submit" disabled={!ready} className={`${primary} !text-[14px]`}>
                      Mulai Challenge
                    </PixelButton>
                    <PixelButton type="button" className="!text-[14px]" onClick={() => showBoard('lobby')}>
                      Leaderboard
                    </PixelButton>
                  </div>
                </form>
              </section>
              <section aria-label="Ronde dan aturan penilaian">
                <RoundList />
                <details className="mt-2 border-b border-[#947b50] text-[21px] leading-tight">
                  <summary className={`flex min-h-11 cursor-pointer items-center ${gold}`}>+ Lihat tugas setiap anggota</summary>
                  <ul className="space-y-1 pb-2">
                    {teamRoles.map((role, i) => (
                      <li key={role.title}>
                        <strong>
                          Anggota {i + 1} · {role.title}:
                        </strong>{' '}
                        {role.task}
                      </li>
                    ))}
                  </ul>
                </details>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 border-t border-[#947b50] pt-3 text-[24px] leading-none">
                  <span className="text-[#b6efb0]">Semua benar = 100</span>
                  <span className="text-[#ffb7a9]">Salah / kalah duel = tanpa poin</span>
                  <span className={ink}>{TOTAL} penilaian.</span>
                </div>
                <p className={`mt-2 text-[21px] leading-tight ${ink}`}>
                  Peran tetap di semua ronde. Poin tertinggi menentukan peringkat; jika seri, waktu pengerjaan tercepat unggul.
                </p>
              </section>
            </div>
          )}
          {view === 'run' && (
            <section>
              <aside className="mb-3 border-b border-[#947b50] pb-2 text-[21px] leading-tight" aria-label="Pembagian peran kelompok">
                <p className={`mb-1 break-words ${gold}`}>
                  {name} · {assigned.length} anggota
                </p>
                <ul className={`grid gap-2 ${assigned.length === MAX_TEAM_SIZE ? 'grid-cols-5' : 'grid-cols-4'}`}>
                  {assigned.map(({ title, member }, i) => (
                    <li
                      key={title}
                      aria-current={i === lead ? 'true' : undefined}
                      className={`min-w-0 break-words border-l-2 pl-2 ${i === lead ? `border-[#f2c14e] ${gold}` : `border-[#615641] ${ink}`}`}
                    >
                      {title}: <strong className="text-[#fff6dc]">{member}</strong>
                    </li>
                  ))}
                </ul>
              </aside>
              <div className="flex items-start justify-between gap-5">
                <div>
                  <p className={`text-[23px] tracking-wide ${gold}`}>
                    RONDE 0{round + 1} / 0{rounds.length} <span aria-hidden="true">◆</span> {activeRound.title}
                  </p>
                  <h2 ref={heading} tabIndex={-1} className="mt-1 text-[34px] leading-none">
                    {round === 1 ? 'Pasang tiga penanda pada peta' : question.prompt}
                  </h2>
                </div>
                {round !== 1 && (
                  <span className={`shrink-0 border-2 border-[#947b50] bg-[#14202f] px-3 py-1 ${ink}`}>
                    Soal {index + 1}/{questions.length}
                  </span>
                )}
              </div>
              {arenaOpen ? (
                <div className="mt-3 grid grid-cols-[0.37fr_0.63fr] items-start gap-4">
                  <div className="space-y-2 border-2 border-[#947b50] bg-[#14202f] p-3 text-[23px] leading-tight" role="status">
                    <p className={chosen === question.answer ? 'text-[#b6efb0]' : 'text-[#ffb7a9]'}>
                      {chosen === question.answer ? `Benar · ${signed(choicePoints)} poin` : 'Belum tepat · 0 poin'}
                    </p>
                    <p className={gold}>Kunci: {question.choices[question.answer]}</p>
                    <p>{question.explanation}</p>
                    <p className={`text-[21px] ${ink}`}>{question.source}</p>
                  </div>
                  <ChallengeArena key={duelStage} stage={duelStage} player={assigned[0]?.member} paused={confirm} onFinish={submitDuel} winPoints={duel === null ? scoreFor([...answers, true]) - scoreFor(answers) : pointsAt(answers, answers.length - 1)} />
                </div>
              ) : round === 1 ? (
                <>
                  <p className={`mt-2 text-[23px] leading-none ${ink}`}>
                    {checked
                      ? 'Peta sudah dinilai. Periksa kunci dan alasan tiap pos.'
                      : 'Navigator memasang penanda; pemeriksa menjelaskan alasan. Cocokkan semua pos sebelum periksa peta.'}
                  </p>
                  <MapRound
                    placements={placements}
                    selected={selected}
                    checked={mapChecked}
                    points={mapSlots.map((_, i) => pointsAt(answers, counts[0] + i))}
                    select={(tile) => setSelected(tile === selected ? null : tile)}
                    place={(slot) => {
                      if (selected) {
                        setPlacements((old) => placeTile(old, slot, selected));
                        setSelected(null);
                      }
                    }}
                  />
                </>
              ) : chosen === null ? (
                <>
                  <p className={`mt-2 text-[23px] leading-none ${ink}`}>
                    Pilih jawaban, minta pemeriksa menyebut alasannya, lalu kunci setelah kelompok sepakat.
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-3" role="group" aria-label="Pilihan jawaban">
                    {question.choices.map((choice, i) => (
                      <button
                        key={choice}
                        type="button"
                        aria-pressed={draft === i}
                        onClick={() => setDraft(i)}
                        className={`flex min-h-20 gap-4 border-2 px-4 py-3 text-left text-[25px] leading-tight ${
                          draft === i ? 'border-[#f2c14e] bg-[#423525]' : 'border-[#947b50] bg-[#14202f] hover:border-[#f2c14e] hover:bg-[#2a3140]'
                        }`}
                      >
                        <span aria-hidden="true" className={`mt-1 grid h-8 w-8 shrink-0 place-items-center border border-[#aa8c4d] font-pixel text-[14px] ${gold}`}>
                          {letters[i]}
                        </span>
                        {choice}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div aria-live="polite" className="mt-3 space-y-1 border-2 border-[#947b50] bg-[#14202f] px-4 py-3 text-[24px] leading-tight">
                  <p className={`text-[30px] ${chosen === question.answer ? 'text-[#b6efb0]' : 'text-[#ffb7a9]'}`}>
                    {chosen === question.answer ? `Benar · ${signed(choicePoints)} poin` : 'Belum tepat · 0 poin'}
                  </p>
                  {chosen !== question.answer && <p>Pilihan kelompok: {question.choices[chosen]}</p>}
                  <p className={gold}>Kunci: {question.choices[question.answer]}</p>
                  <p>{question.explanation}</p>
                  <p className={`text-[22px] ${ink}`}>{question.source}</p>
                </div>
              )}
            </section>
          )}
          {view === 'result' && (
            <div className="grid grid-cols-2 gap-7">
              <section>
                <p className={`text-[23px] tracking-wider ${gold}`}>RINGKASAN SKOR</p>
                <h2 ref={heading} tabIndex={-1} className="mt-2 font-pixel text-[23px] leading-relaxed">
                  Challenge Selesai
                </h2>
                <p className={`mt-3 text-[62px] leading-none ${gold}`}>
                  {score} <span className="text-[32px]">poin</span>
                </p>
                <p className={`mt-2 text-[27px] ${ink}`}>
                  {name} · {answers.filter(Boolean).length}/{TOTAL} berhasil
                </p>
                <p className="mt-2 text-[28px]">
                  Waktu selesai: <strong className={gold}>{formatDuration(finish ?? 0)}</strong>
                </p>
                {syncStatus && <p className={`mt-1 text-[21px] ${ink}`}>{syncStatus}</p>}
                <p className="mt-2 text-[23px] leading-tight">
                  Percobaan terbaik kelompok disimpan berdasarkan poin (0–100), lalu waktu tercepat.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <PixelButton className={`${primary} !text-[14px]`} onClick={() => showBoard('result')}>
                    Lihat Leaderboard
                  </PixelButton>
                </div>
              </section>
              <section aria-label="Skor per ronde" className="space-y-3">
                {rounds.map((item, i) => {
                  const offset = counts.slice(0, i).reduce((a, b) => a + b, 0);
                  const section = answers.slice(offset, offset + counts[i]);
                  return (
                    <div key={item.title} className="flex items-center justify-between gap-3 border-2 border-[#947b50] bg-[#14202f] px-4 py-3 text-[26px]">
                      <div>
                        <h3>{item.title}</h3>
                        <p className={`text-[22px] ${ink}`}>
                          {section.filter(Boolean).length}/{counts[i]} berhasil
                        </p>
                      </div>
                      <span className={`shrink-0 ${gold}`}>{signed(scoreFor(answers.slice(0, offset + counts[i])) - scoreFor(answers.slice(0, offset)))} poin</span>
                    </div>
                  );
                })}
              </section>
            </div>
          )}
          {view === 'board' && (
            <div className="grid grid-cols-[0.65fr_1.35fr] gap-7">
              <section>
                <p className={`text-[23px] tracking-wider ${gold}`}>PERINGKAT SERVER</p>
                <h2 ref={heading} tabIndex={-1} className="mt-2 font-pixel text-[21px] leading-relaxed">
                  Leaderboard
                </h2>
                <p className={`mt-3 text-[25px] leading-tight ${ink}`}>
                  {rows.length} kelompok telah selesai. Poin tertinggi (0–100) di atas. Jika poin sama, waktu tercepat di atas.
                </p>
                {syncStatus && <p className="mt-3 text-[21px] text-[#b6efb0]">{syncStatus}</p>}
              </section>
              <Leaderboard rows={rows} loading={boardLoading} />
            </div>
          )}
        </div>
        <footer className="flex min-h-[66px] shrink-0 items-center justify-between gap-4 border-t-2 border-[#615641] bg-[#14202f] px-7 py-2">
          <p className={`text-[21px] leading-tight ${ink}`}>
            Rujukan: <cite>Dari Hutan Maja ke Layar</cite> · Slide 5–18
          </p>
          {view === 'run' &&
            (checked ? (
              <button ref={nextControl} type="button" onClick={advance} className={`pixel-button min-h-12 shrink-0 px-5 py-2 text-[14px] ${primary}`}>
                {round === 2 && index === quiz.length - 1
                  ? 'Lihat Hasil'
                  : round === 1 || index === questions.length - 1
                    ? 'Ronde Berikutnya'
                    : 'Soal Berikutnya'}{' '}
                ▸
              </button>
            ) : round === 1 ? (
              <PixelButton onClick={checkMap} disabled={placements.includes(null)} className={`${primary} shrink-0 !text-[14px]`}>
                Periksa Peta
              </PixelButton>
            ) : chosen === null ? (
              <PixelButton onClick={submitChoice} disabled={draft === null} className={`${primary} shrink-0 !text-[14px]`}>
                Kunci Jawaban
              </PixelButton>
            ) : null)}
          {view === 'lobby' && <p className={`text-right text-[21px] leading-tight ${ink}`}>Skor disinkronkan ke server (cache lokal aktif).</p>}
        </footer>
      </RpgWindow>
      {confirm && (
        <Confirmation text="Keluar ke menu? Skor ronde yang belum selesai tidak masuk leaderboard." cancel={() => setConfirm(false)} confirm={back} />
      )}
    </div>
  );
}