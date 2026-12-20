import { useCallback, useEffect, useRef, useState, type ReactNode, type KeyboardEvent } from 'react';
import { content as c } from './content';
import { PixelButton, RpgWindow, Sprite } from './components';
import type { Game } from './App';
import { useNotifications } from './game-systems';
import { playPixelSound } from './pixel-audio';
import { AnimatedNumber } from './presentation';

export type Sound = 'pickup' | 'drop' | 'correct' | 'wrong';
export function useGameSound(enabled: boolean) {
  return useCallback((kind: Sound) => {
    if(enabled)playPixelSound(kind);
  }, [enabled]);
}
export function useMiniToast() {
  const notify=useNotifications();
  return {toast:null as string|null,showToast:notify};
}
export function MiniFrame({ game, title, instruction, menu, children }: { game: Game; title: string; instruction: string; menu: () => void; children: ReactNode }) {
  const color = c.characters.find(item => item.id === game.playerCharacter)?.color;
  return <div data-mini-kind={title===c.minigames.timeline.title?'timeline':'map'} className="absolute inset-0 bg-[#14202f]">
    <div className="pointer-events-none absolute inset-0 opacity-30" style={{ backgroundImage: 'repeating-linear-gradient(0deg,transparent 0 46px,#344635 46px 48px),repeating-linear-gradient(90deg,transparent 0 46px,#344635 46px 48px)' }}/>
    <RpgWindow className="mini-hud absolute left-6 right-6 top-4 flex h-[76px] items-center justify-between !px-5 !py-1">
      <div className="flex items-center gap-4"><Sprite color={color}/><span className="text-[28px]">{game.playerName}</span></div>
      <span className="text-[30px] text-[#f2c14e]">{c.pp} <AnimatedNumber value={game.pp}/></span>
      <PixelButton onClick={menu}>{c.menuLabel}</PixelButton>
    </RpgWindow>
    <h1 className="game-title mini-title absolute inset-x-0 top-[110px] text-center text-[25px]">{title}</h1>
    {children}
    <p className="absolute inset-x-8 bottom-3 text-center text-[24px] text-[#fff6dc]">{instruction}</p>
  </div>;
}
export function SunSeal({ className = '' }: { className?: string }) {
  return <svg className={className} width="24" height="24" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 1L37 18 54 10 46 27 63 32 46 37 54 54 37 46 32 63 27 46 10 54 18 37 1 32 18 27 10 10 27 18Z" fill="#f2c14e"/><circle cx="32" cy="32" r="12" fill="#7e2a1c"/><circle cx="32" cy="32" r="7" fill="#f2c14e"/></svg>;
}
export function FlagIcon({ planted = false }: { planted?: boolean }) {
  return <svg width="34" height="38" viewBox="0 0 34 38" shapeRendering="crispEdges" aria-hidden="true"><path d="M5 2H9V36H5Z" fill="#f2c14e"/><path d="M9 4H31V24L20 19 9 24Z" fill={planted ? '#f2c14e' : '#b5432a'}/><path d="M16 8H24V15H16Z" fill={planted ? '#7e2a1c' : '#f2c14e'}/><path d="M1 36H14V38H1Z" fill="#d3bd83"/></svg>;
}
export function ScrollIcon() {
  return <svg width="62" height="68" viewBox="0 0 31 34" shapeRendering="crispEdges" aria-hidden="true"><path d="M6 2H28V7H25V30H5V9H2V4H6Z" fill="#f2e2b8"/><path d="M6 2V8H2V4M25 7V30H5V26H22M9 11H21M9 16H21M9 21H19" fill="none" stroke="#ad8143" strokeWidth="2"/></svg>;
}
export function arrowNavigation(event: KeyboardEvent<HTMLElement>) {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
  const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
  const index = buttons.indexOf(event.target as HTMLButtonElement);
  if (index < 0 || !buttons.length) return;
  event.preventDefault();
  const offset = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
  buttons[(index + offset + buttons.length) % buttons.length]?.focus();
}
