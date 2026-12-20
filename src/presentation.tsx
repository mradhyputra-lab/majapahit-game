import { createContext, useContext, useEffect, useRef, useState } from 'react';

export const MotionContext = createContext(false);
export function useMediaQuery(query: string) {
  const [matches,setMatches]=useState(()=>typeof window!=='undefined'&&window.matchMedia(query).matches);
  useEffect(()=>{const media=window.matchMedia(query),update=()=>setMatches(media.matches);update();media.addEventListener('change',update);return()=>media.removeEventListener('change',update);},[query]);
  return matches;
}
export function AnimatedNumber({value,fromZero=false}:{value:number;fromZero?:boolean}) {
  const reduced=useContext(MotionContext);
  const [shown,setShown]=useState(fromZero&&!reduced?0:value);
  const current=useRef(shown);
  useEffect(()=>{
    if(reduced){current.current=value;setShown(value);return;}
    const start=current.current,time=performance.now();let frame=0;
    const tick=(now:number)=>{const t=Math.min(1,(now-time)/650),next=Math.round(start+(value-start)*(1-(1-t)**2));current.current=next;setShown(next);if(t<1)frame=requestAnimationFrame(tick);};
    frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);
  },[value,reduced]);
  return <span className="tabular-nums" aria-label={String(value)} data-value={value}><span aria-hidden="true">{shown}</span></span>;
}
