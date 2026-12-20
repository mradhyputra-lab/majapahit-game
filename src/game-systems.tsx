import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { playPixelSound } from './pixel-audio';

const Notifications = createContext<(text:string)=>void>(()=>{});
const ClearNotifications=createContext<()=>void>(()=>{});
export const SuspendedContext = createContext(false);
export const useSuspended = () => useContext(SuspendedContext);
export const useNotifications = () => useContext(Notifications);
export const useClearNotifications=()=>useContext(ClearNotifications);
const QueueContext = createContext<{id:number;text:string}|null>(null);
export function GameSystemsProvider({children}:{children:ReactNode}) {
  const [queue,setQueue]=useState<{id:number;text:string}[]>([]);
  const serial=useRef(0);
  const notify=useCallback((text:string)=>{if(text)setQueue(q=>[...q,{id:++serial.current,text}]);},[]);
  const clear=useCallback(()=>setQueue([]),[]);
  const current=queue[0];
  useEffect(()=>{if(!current)return;const timer=setTimeout(()=>setQueue(q=>q.slice(1)),2500);return()=>clearTimeout(timer);},[current?.id]);
  return <Notifications.Provider value={notify}><ClearNotifications.Provider value={clear}><QueueContext.Provider value={current||null}>{children}</QueueContext.Provider></ClearNotifications.Provider></Notifications.Provider>;
}
export function ToastViewport() {
  const current=useContext(QueueContext);
  useEffect(()=>{if(current)playPixelSound('toast');},[current?.id]);
  return <div aria-live="polite" aria-atomic="true" className="pointer-events-none absolute right-6 top-6 z-[100] max-w-[540px]">
    {current&&<div key={current.id} className="border-4 border-[#b99444] bg-[#1b2433]/95 px-5 py-4 text-[25px] text-[#fff6dc] shadow-[inset_0_0_0_2px_#7e2a1c,0_6px_0_#0b151e] motion-safe:animate-[toast-in_.25s_steps(5)]">{current.text}</div>}
  </div>;
}
