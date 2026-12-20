import { useEffect, useRef, useState, type ReactNode } from 'react';
import { assets, type AssetKey } from './assets';
import { content } from './content';

// Scoped to new game screens; existing portraits and prologue remain untouched.
export function GameImage({ asset, className = '', fallbackOnlyOnError = false }: { asset: AssetKey; className?: string; fallbackOnlyOnError?: boolean }) {
  const [failed,setFailed]=useState(false);
  return <div className={`relative ${className}`}>{(!fallbackOnlyOnError||failed)&&<span aria-hidden={!failed} role={failed?'img':undefined} aria-label={failed?content.polish.alt[asset]:undefined} className={`absolute inset-0 flex items-center justify-center break-all border-2 border-[#b99444] bg-[#14202f] p-3 text-center ${fallbackOnlyOnError?'overflow-hidden text-[14px]':'text-[22px]'}`}>{asset}</span>}<img src={assets[asset]} alt={content.polish.alt[asset]} style={{imageRendering:'auto',visibility:failed?'hidden':undefined}} className="relative h-full w-full object-contain" onError={()=>setFailed(true)}/></div>;
}
export function FocusDialog({ children, label, className = '', close }: { children: ReactNode; label: string; className?: string; close?: () => void }) {
  const ref=useRef<HTMLDivElement>(null);
  const closeRef=useRef(close); closeRef.current=close;
  useEffect(()=>{
    const old=document.activeElement as HTMLElement;
    ref.current?.querySelector<HTMLElement>('button:not(:disabled),[tabindex="0"]')?.focus();
    const key=(e:KeyboardEvent)=>{
      if(ref.current?.closest('[inert]'))return;
      const dialogs=Array.from(document.querySelectorAll('[role="dialog"]')).filter(el=>!el.closest('[inert]'));
      if(dialogs[dialogs.length-1]!==ref.current)return;
      if(e.key==='Escape' && closeRef.current) {e.preventDefault();e.stopImmediatePropagation();closeRef.current();}
      if(e.key!=='Tab') return;
      const items=Array.from(ref.current?.querySelectorAll<HTMLElement>('button:not(:disabled),[tabindex="0"]') || []);
      if(!items.length) return; e.preventDefault();
      const i=items.indexOf(document.activeElement as HTMLElement);
      items[(i+(e.shiftKey?-1:1)+items.length)%items.length]?.focus();
    };
    window.addEventListener('keydown',key,true);
    return ()=>{window.removeEventListener('keydown',key,true);old?.focus({preventScroll:true});};
  },[]);
  return <div ref={ref} role="dialog" aria-modal="true" aria-label={label} className={className}>{children}</div>;
}
