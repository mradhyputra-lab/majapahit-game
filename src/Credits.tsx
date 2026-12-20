import { content as c } from './content';
import { PixelButton, RpgWindow } from './components';
export default function Credits({back}:{back:()=>void}) {
  const credit=c.creditsScreen;
  return <div className="absolute inset-0 bg-[#14202f]/95 p-12">
    <h1 className="game-title text-center text-[30px]">{credit.title}</h1>
    <RpgWindow tabIndex={0} aria-label={credit.title} className="absolute left-12 right-12 top-[104px] h-[422px] overflow-y-auto !py-3"><table className="w-full text-left text-[23px]"><thead className="sticky top-0 bg-[#1b2433] text-[#f2c14e]"><tr>{[credit.asset,credit.source,credit.license].map(text=><th key={text} className="border-b-2 border-[#b99444] px-3 py-2 font-normal">{text}</th>)}</tr></thead><tbody>{credit.rows.map(row=><tr key={row.key} className="border-b border-[#b99444]/30"><th scope="row" className="px-3 py-1 font-normal">{row.key}</th><td className="px-3 py-1">{row.source}</td><td className="px-3 py-1">{row.license}</td></tr>)}</tbody></table></RpgWindow>
    <div className="absolute left-16 right-16 top-[548px] space-y-1 text-[24px] leading-7">{credit.lines.map(text=><p key={text}>{text}</p>)}</div>
    <PixelButton className="absolute bottom-5 right-12" onClick={back}>{c.back}</PixelButton>
  </div>;
}
