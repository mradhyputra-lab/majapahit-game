import { useState } from 'react';
import { PixelButton, RpgWindow } from './components';
import { extraMissions, type MissionId } from './mission-data';
import { MISSION_WORLDS } from './mission-worlds';
import MissionWorld from './MissionWorld';

// Semua pasangan diambil dari modul
const PAIRS: Record<MissionId, [string, string][]> = {
  tuban: [['Gobog', 'Koin tembaga atau perunggu'], ['Masa', 'Koin emas'], ['Kupang', 'Koin perak'], ['Ujung Galuh', 'Pelabuhan di Surabaya']],
  brantas: [['Dawuhan', 'Sistem irigasi'], ['Mpu Prapanca', 'Nagarakretagama'], ['Mpu Tantular', 'Sutasoma'], ['Sektor agraris', 'Lembah Brantas dan Bengawan Solo']],
  bejijong: [['1404–1406 M', 'Perang Paregreg'], ['1478 M', 'Sirna ilang kertaning bumi'], ['1527 M', 'Penaklukan menurut tradisi Jawa'], ['Raden Patah', 'Kesultanan Demak']],
};
type Step = 'explore' | 'card' | 'match' | 'quiz' | 'result';

export default function ExtraMission({ missionId, onBack, onComplete }: {
  missionId: MissionId;
  onBack: () => void;
  onComplete: (missionId: MissionId, ppEarned: number, badge: string, stars: number) => void;
}) {
  const mission = extraMissions[missionId];
  const pairs = PAIRS[missionId];
  const [step, setStep] = useState<Step>('explore');
  const [worldStep, setWorldStep] = useState(0);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [hearts, setHearts] = useState(3);
  const [correct, setCorrect] = useState(0);

  if (step === 'explore') {
    return <MissionWorld missionId={missionId} step={worldStep} onStep={setWorldStep} onBack={onBack} onStartQuiz={() => setStep('card')} />;
  }

  const matching = step === 'match';
  const question = mission.questions[index];
  // urutan pilihan digeser supaya jawaban tidak selalu di posisi yang sama
  const order = [2, 0, 3, 1].map((n) => (n + index) % 4);
  const prompt = matching ? `Cocokkan: ${pairs[index][0]}` : question?.prompt;
  const choices = matching ? order.map((n) => pairs[n][1]) : question?.choices ?? [];
  const answer = matching ? order.indexOf(index) : question?.answer;
  const total = matching ? pairs.length : mission.questions.length;
  const ppEarned = correct * 15 + 15;

  const pick = (i: number) => {
    if (chosen !== null) return;
    setChosen(i);
    if (i !== answer) setHearts((h) => h - 1);
    else if (!matching) setCorrect((n) => n + 1);
  };
  const next = () => {
    setChosen(null);
    if (hearts <= 0) return setStep('result');
    if (index + 1 < total) return setIndex(index + 1);
    setIndex(0);
    if (matching) return setStep('quiz');
    setStep('result');
    onComplete(missionId, ppEarned, mission.badge, hearts);
  };
  const retry = () => { setHearts(3); setCorrect(0); setIndex(0); setChosen(null); setStep('card'); };

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-[#0d1924]/90 px-14 py-6">
      <RpgWindow className="flex max-h-full w-full max-w-[1040px] flex-col gap-4 overflow-y-auto">
        <div className="flex items-center justify-between gap-4 border-b-2 border-[#b99444]/60 pb-3">
          <div className="min-w-0">
            <p className="text-[21px] text-[#f2c14e]">{mission.subtitle}</p>
            <h1 className="game-title mt-1 text-[22px] leading-8">{mission.title}</h1>
          </div>
          <div className="flex shrink-0 gap-2 whitespace-nowrap">
            <PixelButton className="whitespace-nowrap" onClick={() => setStep('explore')}>Jelajah</PixelButton>
            <PixelButton className="whitespace-nowrap" onClick={onBack}>Peta</PixelButton>
          </div>
        </div>

        {step === 'card' && (
          <div className="space-y-3">
            <h2 className="text-[28px] text-[#f2c14e]">Kartu pengetahuan</h2>
            {MISSION_WORLDS[missionId].clues.map((c) => (
              <p key={c.title} className="text-[22px] leading-6"><span className="text-[#f2c14e]">{c.title}. </span>{c.text}</p>
            ))}
            <PixelButton onClick={() => setStep('match')}>Mulai tantangan</PixelButton>
          </div>
        )}

        {(step === 'match' || step === 'quiz') && (
          <div className="space-y-3">
            <div className="flex justify-between text-[22px] text-[#e5d4a8]">
              <span>{matching ? 'Tantangan 1: Cocokkan' : 'Tantangan 2: Kuis'} ({index + 1}/{total})</span>
              <span aria-label={`Nyawa ${hearts}`} className="text-[#ff9c8a]">{'♥'.repeat(Math.max(0, hearts))}{'♡'.repeat(3 - Math.max(0, hearts))}</span>
            </div>
            <h2 className="text-[28px] leading-8">{prompt}</h2>
            <div className="grid grid-cols-2 gap-3">
              {choices.map((choice, i) => (
                <button key={choice} type="button" disabled={chosen !== null} onClick={() => pick(i)}
                  className={`min-h-16 border-2 px-4 py-2 text-left text-[23px] leading-tight ${
                    chosen === null ? 'border-[#947b50] bg-[#14202f] hover:border-[#f2c14e]'
                      : i === answer ? 'border-[#8ee084] bg-[#1f3b26]' : i === chosen ? 'border-[#ff9c8a] bg-[#3f2020]' : 'border-[#615641] opacity-70'
                  }`}>
                  {choice}
                </button>
              ))}
            </div>
            {chosen !== null && (
              <div className="space-y-2 text-[22px]" role="status">
                <p className={chosen === answer ? 'text-[#b6efb0]' : 'text-[#ffb7a9]'}>{chosen === answer ? 'Benar!' : 'Belum tepat, nyawa berkurang.'}</p>
                {!matching && <p>{question.explanation} ({question.source})</p>}
                <PixelButton onClick={next}>Lanjut</PixelButton>
              </div>
            )}
          </div>
        )}

        {step === 'result' && (
          <div className="space-y-4 text-center">
            <p className="text-[52px] text-[#f2c14e]">{'★'.repeat(Math.max(0, hearts))}{'☆'.repeat(3 - Math.max(0, hearts))}</p>
            <p className="text-[28px]">{hearts > 0 ? `Misi selesai! Lencana: ${mission.badge}. Jawaban kuis benar: ${correct}.` : 'Nyawa habis. Baca lagi kartunya, lalu coba lagi.'}</p>
            <div className="flex justify-center gap-4">
              <PixelButton onClick={retry}>Ulangi tantangan</PixelButton>
              <PixelButton onClick={onBack}>Kembali ke peta</PixelButton>
            </div>
          </div>
        )}
      </RpgWindow>
    </div>
  );
}
