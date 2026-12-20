import { content as c } from './content';
import { PixelButton, RpgWindow } from './components';
import { SunSeal } from './minigame-ui';
import { missionStars, type BossRun } from './boss-logic';
import BattleBackdrop from './BattleBackdrop';
import type { Game, Screen } from './App';
import { AnimatedNumber } from './presentation';
const r=c.result;
function MedalStars({count}:{count:number}) {
  return <div className="flex items-center justify-center gap-3" aria-label={`${count}/3`}>
    {[0,1,2].map(i=><svg key={i} width="48" height="48" viewBox="0 0 32 32" aria-hidden="true" className={i<count?'motion-safe:animate-[star-pop_.4s_ease-out_both]':''} style={{animationDelay:`${i*.18}s`}}><path d="M16 1L20 10H30V16L23 21 26 31 16 25 6 31 9 21 2 16V10H12Z" fill={i<count?'#f2c14e':'#26333a'} stroke={i<count?'#ffe6a1':'#8d815f'} strokeWidth="2"/></svg>)}
  </div>;
}
export default function MissionResult({game,run,go}:{game:Game;run:BossRun;go:(screen:Screen)=>void}) {
  const failed=run.status==='failed';
  const stars=missionStars(game.pp), rank=r.ranks[stars-1];
  const rows=[
    [r.discoveries,game.artifactsFound.length*(game.playerCharacter==='saudagar'?15:10)],
    [r.dialogue,game.topicsAsked.length*5],
    [r.map,game.minigame1Score-(game.mapHintCost||0)],[r.timeline,game.minigame2Score],
    [r.boss,game.bossScore+run.perfectBonus],
  ] as const;
  const badgeNames=[c.trowulan.badge,c.minigames.map.badge,c.minigames.timeline.badge,c.boss.perfectBadge,...r.ranks];
  return <div className="absolute inset-0 flex items-center justify-center bg-[#14202f]">
    <BattleBackdrop/>
    {failed?<RpgWindow className="relative w-[970px] space-y-8 !border-[#dfac86] !bg-[#3f2928] !p-10 text-center">
      <h1 className="game-title text-[28px] leading-11">{r.failureTitle}</h1>
      <p className="text-[31px] leading-9">{r.failureText}</p>
      <div className="flex justify-center gap-5"><PixelButton autoFocus onClick={()=>go('boss')}>{r.retry}</PixelButton><PixelButton onClick={()=>go('map')}>{c.backMap}</PixelButton></div>
    </RpgWindow>:<>
      <div className="result-confetti pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">{Array.from({length:32},(_,i)=><span key={i} className="absolute h-2 w-2 bg-[#f2c14e] motion-safe:animate-[mission-confetti_3.5s_linear_infinite]" style={{left:`${(i*37)%100}%`,top:`${(i*23)%100}%`,animationDelay:`${i*-.17}s`,background:i%3===0?'#f2e2b8':'#f2c14e'}}/>)}</div>
      <RpgWindow className="relative flex h-[656px] w-[1152px] flex-col !p-6">
        <h1 className="game-title text-center text-[30px] leading-11">{r.successTitle}</h1>
        {run.perfectBonus>0&&<p className="text-center text-[27px] text-[#f2c14e]">{c.boss.perfect}</p>}
        <div className="mt-5 grid min-h-0 flex-1 grid-cols-[310px_1fr] gap-8">
          <div className="flex flex-col items-center justify-center gap-6">
            <div className="flex h-[156px] w-[156px] items-center justify-center rounded-full border-[6px] border-[#f2c14e] bg-[#845126] shadow-[0_0_0_5px_#7e2a1c,0_8px_0_#101821]"><SunSeal className="!h-[120px] !w-[120px]"/></div>
            <MedalStars count={stars}/>
            <h2 className="font-pixel text-center text-[19px] leading-9 text-[#f2c14e]">{rank}</h2>
          </div>
          <div tabIndex={0} aria-label={r.total} className="min-h-0 overflow-y-auto">
            <table className="mission-score-table w-full text-[26px]"><tbody>
              {rows.map(([label,value])=><tr key={label} className="border-b border-[#b99444]/40"><th scope="row" className="py-1.5 text-left font-normal">{label}</th><td className="py-1.5 text-right text-[#fff6dc]"><AnimatedNumber value={value} fromZero/></td></tr>)}
              <tr className="bg-[#3b3e2d] text-[30px] text-[#f2c14e]"><th scope="row" className="px-3 py-1.5 text-left font-normal">{r.total}</th><td className="px-3 py-1.5 text-right"><AnimatedNumber value={game.pp} fromZero/></td></tr>
            </tbody></table>
            <ul className="mt-4 flex flex-wrap gap-2">{game.badges.filter(badge=>badgeNames.includes(badge)).map(badge=><li key={badge} className="flex items-center gap-2 border border-[#b99444] bg-[#14202f] px-3 py-1 text-[22px] text-[#f2e2b8]"><SunSeal className="!h-5 !w-5"/>{badge}</li>)}</ul>
          </div>
        </div>
        <div className="mt-5 flex justify-center gap-4"><PixelButton autoFocus onClick={()=>go('map')}>{r.continue}</PixelButton><PixelButton onClick={()=>go('boss')}>{r.repeat}</PixelButton><PixelButton onClick={()=>go('archive')}>{r.archive}</PixelButton></div>
      </RpgWindow>
    </>}
  </div>;
}
