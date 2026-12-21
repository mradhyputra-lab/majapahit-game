import { content } from './content';
import { PixelButton } from './components';
import { GameImage } from './game-ui';
const c=content.trowulan.knowledge;
export default function Knowledge({save,reread}:{save:()=>void;reread:()=>void}) {
  return <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#08121e]/90">
    <section aria-label={c.heading} className="relative h-[656px] w-[1152px] overflow-hidden border-[5px] border-[#f2c14e] bg-[#1b2433] p-6 shadow-[inset_0_0_0_3px_#7e2a1c,0_10px_0_#08121e] motion-safe:animate-[card-flip_.65s_ease-out]">
      <div className="pointer-events-none absolute -inset-y-20 -left-1/2 w-1/3 rotate-12 bg-gradient-to-r from-transparent via-[#f2c14e]/15 to-transparent motion-safe:animate-[foil_6s_linear_infinite]"/>
      <h1 className="relative text-center font-pixel text-[22px] leading-9 text-[#f2c14e]">{c.heading}</h1>
      <div className="relative mt-5 grid grid-cols-[280px_1fr] gap-8">
        <div className="border-4 border-[#b99444] bg-[#14202f] p-2"><GameImage asset="potret_gajah_mada" fallbackOnlyOnError className="h-[300px] sepia-[.3]"/><div className="mt-2 flex items-center justify-center text-[24px] leading-none text-[#f2c14e]" aria-hidden="true">✦ ━ ✦</div></div>
        <div><h2 className="game-title mb-5 font-pixel text-[26px] leading-10">{c.title}</h2><ul className="space-y-4">{c.facts.map(fact=><li key={fact} className="flex gap-3 text-[26px] leading-7"><span className="text-[#f2c14e]" aria-hidden="true">◆</span><p>{fact}</p></li>)}</ul><p className="mt-3 text-[23px] text-[#e5d4a8]">Rujukan: Modul, {c.page}</p></div>
      </div>
      <div className="relative mt-5 flex justify-end gap-4"><PixelButton autoFocus onClick={reread}>{c.reread}</PixelButton><PixelButton onClick={save}>{content.trowulan.save}</PixelButton></div>
    </section>
  </div>;
}
