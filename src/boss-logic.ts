import type { Game } from './App';
import { withScores } from './score.ts';

export const QUESTION_TIME = 15_000;
export type BossQuestion = { question: string; options: string[]; image: string | null; correct: number; explanation: string };
export type BossAnswer = { chosen: number | null; correct: boolean; fast: boolean; timeout: boolean; reward: number };
export type BossRun = {
  status: 'intro' | 'active' | 'feedback' | 'failed' | 'success';
  index: number; correctCount: number; combo: number; lostHeart: boolean;
  creditedPP: number; perfectBonus: number; eliminated: number[]; answer: BossAnswer | null;
};
export type BossUpdate = { game: Game; run: BossRun };
export function createBossRun(): BossRun {
  return { status: 'intro', index: 0, correctCount: 0, combo: 0, lostHeart: false, creditedPP: 0, perfectBonus: 0, eliminated: [], answer: null };
}
export function retryBoss(game: Game, run: BossRun): BossUpdate {
  return { game: withScores({ ...game, bossScore: 0, perfectBonus: 0 }), run: createBossRun() };
}
export function startBoss(game: Game, run: BossRun): BossUpdate {
  if (run.status !== 'intro') return { game, run };
  return {
    game: withScores({ ...game, hearts: game.playerCharacter === 'bhayangkara' ? 4 : 3, hints: game.playerCharacter === 'pelajar' ? 2 : 1, bossScore: 0, perfectBonus: 0 }),
    run: { ...createBossRun(), status: 'active' },
  };
}
export function answerBoss(game: Game, run: BossRun, question: BossQuestion, chosen: number | null, elapsed: number, perfectBadge: string): BossUpdate {
  if (run.status !== 'active') return { game, run };
  if (chosen !== null && (!Number.isInteger(chosen) || chosen < 0 || chosen > 3 || run.eliminated.includes(chosen))) return { game, run };
  const timeout = chosen === null || elapsed >= QUESTION_TIME;
  const correct = !timeout && chosen === question.correct;
  const fast = correct && elapsed <= 8000;
  const reward = correct ? 10 + (fast ? 5 : 0) : 0;
  const correctCount = run.correctCount + Number(correct);
  const lostHeart = run.lostHeart || !correct;
  const perfectBonus = run.index === 4 && correctCount === 5 && !lostHeart ? 15 : 0;
  return {
    game: withScores({
      ...game, hearts: Math.max(0, game.hearts - Number(!correct)),
      bossScore: game.bossScore + reward, perfectBonus,
      badges: perfectBonus && !game.badges.includes(perfectBadge) ? [...game.badges, perfectBadge] : game.badges,
    }),
    run: {
      ...run, status: 'feedback', correctCount, lostHeart, combo: correct ? run.combo + 1 : 0,
      creditedPP: run.creditedPP + reward + perfectBonus, perfectBonus,
      answer: { chosen: timeout ? null : chosen, correct, fast, timeout, reward },
    },
  };
}
export function useBossHint(game: Game, run: BossRun, question: BossQuestion, random: () => number = Math.random): BossUpdate {
  if (run.status !== 'active' || game.hints <= 0 || run.eliminated.length) return { game, run };
  const wrong = [0, 1, 2, 3].filter(index => index !== question.correct);
  for (let i = wrong.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.max(0, Math.floor(random() * (i + 1))));
    [wrong[i], wrong[j]] = [wrong[j], wrong[i]];
  }
  return { game: { ...game, hints: game.hints - 1 }, run: { ...run, eliminated: wrong.slice(0, 2) } };
}
export function missionStars(pp: number): 1 | 2 | 3 {
  return pp >= 150 ? 3 : pp >= 100 ? 2 : 1;
}
export function advanceBoss(game: Game, run: BossRun, ranks: string[]): BossUpdate {
  if (run.status !== 'feedback') return { game, run };
  if (game.hearts === 0) return { game, run: { ...run, status: 'failed' } };
  if (run.index === 4) {
    const rank = ranks[missionStars(game.pp) - 1];
    return {
      game: withScores({
        ...game,
        missionsCompleted: game.missionsCompleted.includes('trowulan') ? game.missionsCompleted : [...game.missionsCompleted, 'trowulan'],
        badges: game.badges.includes(rank) ? game.badges : [...game.badges, rank],
        earnedStars: Math.max(game.earnedStars||0,missionStars(game.pp)),
      }),
      run: { ...run, status: 'success' },
    };
  }
  return { game, run: { ...run, status: 'active', index: run.index + 1, eliminated: [], answer: null } };
}
