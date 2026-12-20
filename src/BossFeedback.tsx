import { content as c } from './content';
import { PixelButton, RpgWindow } from './components';
import { FocusDialog } from './game-ui';
import type { BossQuestion, BossRun } from './boss-logic';
export default function BossFeedback({ run, question, next }: { run: BossRun; question: BossQuestion; next: () => void }) {
  const answer = run.answer;
  if (!answer) return null;
  const heading = answer.correct ? c.boss.correct : answer.timeout ? c.boss.timeout : c.boss.wrong;
  return <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#08121e]/60">
    <FocusDialog label={heading}>
      <RpgWindow className={`w-[1000px] space-y-5 !p-8 ${answer.correct ? '!border-[#8bc67d] !bg-[#193c2b]' : '!border-[#e1a17c] !bg-[#542e29]'}`}>
        <div className="flex items-center justify-between gap-4"><h2 className="font-pixel text-[27px] leading-10 text-[#fff6dc]">{heading}</h2>{answer.correct&&<span className="text-[29px] text-[#ffe599]">{c.boss.combo.replace('{n}',String(run.combo))}</span>}</div>
        {answer.correct ? <div className="flex flex-wrap items-center gap-5 text-[32px] text-[#ffe599]"><span>{c.boss.points}</span>{answer.fast&&<span>{c.boss.fast}</span>}</div> : <p className="text-[28px] leading-8 text-[#ffe7b7]">{c.boss.correctAnswer.replace('{answer}',question.options[question.correct])}</p>}
        <p className="text-[28px] leading-8 text-[#fff6dc]">{question.explanation}</p>
        {run.perfectBonus>0&&<p className="border-t border-[#8bc67d] pt-4 text-[31px] text-[#ffe599]">{c.boss.perfect}</p>}
        <div className="flex justify-end"><PixelButton onClick={next}>{run.index===4?c.boss.results:c.next}</PixelButton></div>
      </RpgWindow>
    </FocusDialog>
  </div>;
}
