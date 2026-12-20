export type PixelSound='hover'|'click'|'confirm'|'discovery'|'correct'|'wrong'|'slash'|'level-up'|'toast'|'pickup'|'drop'|'warning';
let unlocked=false,enabled=false;
let context:AudioContext|null=null;
const recent=new Map<PixelSound,number>();
export function configurePixelAudio(sfx:boolean){enabled=sfx;}
export function unlockPixelAudio(){unlocked=true;}
export function warmPixelAudio(){
  if(!unlocked||!enabled||typeof globalThis.AudioContext==='undefined')return null;
  try{context=context||new AudioContext();void context.resume().catch(()=>{});return context;}catch{return null;}
}
export function playPixelSound(kind:PixelSound){
  const audio=warmPixelAudio();if(!audio)return;
  const now=performance.now();
  if(now-(recent.get(kind)??-1000)<(kind==='hover'?80:kind==='level-up'?300:30))return;
  recent.set(kind,now);
  const notes:Record<PixelSound,number[]>={
    hover:[520],click:[320],confirm:[520,780],discovery:[660,880,1320],
    correct:[660,880],wrong:[180,110],slash:[1200],'level-up':[523,659,784,1047],
    toast:[780],pickup:[440],drop:[240],warning:[440,440],
  };
  try{notes[kind].forEach((frequency,index)=>{
    const oscillator=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+index*.07;
    oscillator.type=kind==='wrong'?'triangle':kind==='slash'?'sawtooth':'square';
    oscillator.frequency.setValueAtTime(frequency,start);
    if(kind==='slash')oscillator.frequency.exponentialRampToValueAtTime(180,start+.12);
    const length=kind==='hover'?.035:.095;
    gain.gain.setValueAtTime(kind==='hover'?.009:.022,start);
    gain.gain.exponentialRampToValueAtTime(.001,start+length);
    oscillator.connect(gain);gain.connect(audio.destination);oscillator.start(start);oscillator.stop(start+length+.01);
  });}catch{/* Sound never blocks play. */}
}
