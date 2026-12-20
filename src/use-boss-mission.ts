import { useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { content } from './content';
import { advanceBoss, answerBoss, createBossRun, retryBoss, startBoss, useBossHint, type BossUpdate } from './boss-logic';
import type { Game, Screen } from './App';
import { useNotifications } from './game-systems';

export function useBossMission(game: Game, setGame: Dispatch<SetStateAction<Game>>, setScreen: Dispatch<SetStateAction<Screen>>) {
  const [run, setRun] = useState(createBossRun);
  const notify=useNotifications();
  const snapshot = useRef({ game, run });
  snapshot.current = { game, run };
  const commit = (update: BossUpdate) => {
    snapshot.current = update; setGame(update.game); setRun(update.run);
    return update;
  };
  return {
    run,
    enter() {
      const current = snapshot.current;
      commit(retryBoss(current.game, current.run)); setScreen('boss');
    },
    start() {
      const current = snapshot.current;
      commit(startBoss(current.game, current.run));
    },
    answer(chosen: number | null, elapsed: number) {
      const current = snapshot.current;
      const next = answerBoss(current.game, current.run, content.boss.questions[current.run.index], chosen, elapsed, content.boss.perfectBadge);
      if (next.run === current.run) return;
      commit(next); setScreen('feedback');
      if(next.run.answer?.correct)notify(`${content.boss.points}${next.run.answer.fast?' · '+content.boss.fast:''}`);
      if(next.run.perfectBonus)notify(content.boss.perfect);
    },
    hint() {
      const current = snapshot.current;
      commit(useBossHint(current.game, current.run, content.boss.questions[current.run.index]));
    },
    next() {
      const current = snapshot.current;
      const next = commit(advanceBoss(current.game, current.run, content.result.ranks));
      setScreen(next.run.status === 'active' ? 'boss' : 'result');
    },
  };
}
