import type { Game } from './App';
import { withScores } from './score.ts';
import { content } from './content.ts';
export const PROGRESS_KEY = 'kerajaan-majapahit-progress-v1';
let memory: Game | null = null;
let storageBlocked = false;
const strings = (value: unknown, fallback: string[]) => Array.isArray(value)
  ? [...new Set(value.filter((item): item is string => typeof item === 'string' && item.length < 120))].slice(0, 100) : fallback;
const number = (value: unknown, fallback: number, max: number) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(max, Math.floor(value))) : fallback;
export function restoreGame(value: unknown, initial: Game): Game | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Partial<Game>;
  if (!['pelajar','bhayangkara','saudagar'].includes(v.playerCharacter || '') || typeof v.playerName !== 'string') return null;
  const settings = v.settings || initial.settings;
  return withScores({
    ...initial, playerName: v.playerName.slice(0,12) || initial.playerName, playerCharacter: v.playerCharacter!,
    hearts: number(v.hearts,3,4), hints: number(v.hints,2,2),
    artifactsFound: [...new Set(strings(v.artifactsFound,[]).map(id=>id==='relief-prajurit'?'segaran':id))].filter(id=>content.trowulan.discoveries.some(discovery=>discovery.id===id)),
    topicsAsked: strings(v.topicsAsked,[]).filter(id=>['palapa','wilayah','raja','catatan'].includes(id)),
    minigame1Score: number(v.minigame1Score,0,30), minigame2Score: number(v.minigame2Score,0,20),
    bossScore: number(v.bossScore,0,75), perfectBonus: number(v.perfectBonus,0,15), mapHintCost: number(v.mapHintCost,0,6),
    cardsCollected: strings(v.cardsCollected,[]).filter(id=>id==='sumpah-palapa'),
    badges: strings(v.badges,[]), missionsCompleted: strings(v.missionsCompleted,[]).filter(id=>['trowulan','tuban','brantas','bejijong'].includes(id)),
    extraStars: Object.fromEntries(['tuban','brantas','bejijong'].map(id=>[id,number(v.extraStars?.[id],0,3)])),
    prologSeen: v.prologSeen === true, gajahMet: v.gajahMet === true,
    hasProgress: v.hasProgress === true, earnedStars: number(v.earnedStars,0,3),
    settings: {
      music: typeof settings.music==='boolean'?settings.music:true,
      sfx: typeof settings.sfx==='boolean'?settings.sfx:true,
      reduceMotion: settings.reduceMotion===true,
      textSize: settings.textSize==='large'?'large':'normal',
    },
  });
}
export function loadProgress(initial: Game): Game | null {
  if (storageBlocked) return memory;
  try {
    const raw = globalThis.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return memory;
    const record = JSON.parse(raw);
    const restored = restoreGame(record?.version===1?record.game:record,initial);
    if (restored) memory = restored;
    return restored || memory;
  } catch { storageBlocked = true; return memory; }
}
export function saveProgress(game: Game) {
  memory = game;
  if (storageBlocked) return;
  try { globalThis.localStorage.setItem(PROGRESS_KEY, JSON.stringify({version:1,game})); }
  catch { storageBlocked = true; }
}
export function clearProgress() {
  memory = null;
  try { globalThis.localStorage.removeItem(PROGRESS_KEY); }
  catch { storageBlocked = true; }
}
