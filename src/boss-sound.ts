import { useCallback } from 'react';
import { playPixelSound, warmPixelAudio } from './pixel-audio';
type BossSound = 'correct' | 'wrong' | 'slash' | 'warning';
export function useBossSound(enabled: boolean) {
  const ensure = useCallback(() => {
    if(enabled)return warmPixelAudio();
    return null;
  }, [enabled]);
  const play = useCallback((kind: BossSound) => {
    if(enabled)playPixelSound(kind);
  }, [enabled]);
  return { play, unlock: ensure };
}
