import { useState } from 'react';
import { content as c } from './content';
import { PixelButton, RpgWindow } from './components';
import { FocusDialog } from './game-ui';
import type { Screen } from './App';
export function Confirmation({text,confirm,cancel}:{text:string;confirm:()=>void;cancel:()=>void}) {
  return <div data-confirmation className="absolute inset-0 z-[90] flex items-center justify-center bg-[#08121e]/85"><FocusDialog label={text} close={cancel}><RpgWindow className="w-[740px] space-y-7"><p className="text-[30px] leading-9">{text}</p><div className="flex justify-end gap-4"><PixelButton onClick={cancel}>{c.back}</PixelButton><PixelButton onClick={confirm}>{c.next}</PixelButton></div></RpgWindow></FocusDialog></div>;
}
export default function Pause({resume,go,leave}:{resume:()=>void;go:(screen:Screen)=>void;leave:(screen:Screen)=>void}) {
  const [confirmation,setConfirmation]=useState<Screen|null>(null);
  return <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#08121e]/75">
    <FocusDialog label={c.menuLabel}><RpgWindow className="flex w-[570px] flex-col gap-4 !p-8"><PixelButton onClick={resume}>{c.pauseScreen.resume}</PixelButton><PixelButton onClick={()=>go('archive')}>{c.archive}</PixelButton><PixelButton onClick={()=>go('settings')}>{c.menu[3]}</PixelButton><PixelButton onClick={()=>setConfirmation('map')}>{c.backMap}</PixelButton><PixelButton onClick={()=>setConfirmation('menu')}>{c.pauseScreen.menu}</PixelButton></RpgWindow></FocusDialog>
    {confirmation&&<Confirmation text={c.pauseScreen.warning} cancel={()=>setConfirmation(null)} confirm={()=>leave(confirmation)}/>}
  </div>;
}
