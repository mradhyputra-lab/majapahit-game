import type { Game } from './App';

export function scoreParts(game: Game) {
  return {
    discoveries: new Set(game.artifactsFound).size * (game.playerCharacter === 'saudagar' ? 15 : 10),
    topics: new Set(game.topicsAsked).size * 5,
    map: game.minigame1Score,
    timeline: game.minigame2Score,
    boss: game.bossScore,
    perfect: game.perfectBonus || 0,
    hintCost: game.mapHintCost || 0,
  };
}
export function withScores(game: Game): Game {
  const scores = scoreParts(game);
  return { ...game, discoveriesScore: scores.discoveries, topicsScore: scores.topics,
    pp: Math.max(0, scores.discoveries + scores.topics + scores.map + scores.timeline + scores.boss + scores.perfect - scores.hintCost),
    unlockedLocations: game.missionsCompleted.includes('trowulan') ? ['trowulan', 'tuban'] : ['trowulan'],
  };
}
