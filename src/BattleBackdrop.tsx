export default function BattleBackdrop() {
  return <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1280 720" shapeRendering="crispEdges" aria-hidden="true">
    <defs>
      <pattern id="battle-floor" width="80" height="48" patternUnits="userSpaceOnUse"><rect width="80" height="48" fill="#26333a"/><path d="M0 0H80V48H0ZM0 24H80M40 0V24M20 24V48M60 24V48" fill="none" stroke="#35454a" strokeWidth="2"/></pattern>
      <pattern id="battle-brick" width="40" height="24" patternUnits="userSpaceOnUse"><rect width="40" height="24" fill="#7e2a1c"/><path d="M0 0H40M0 12H40M20 0V12M0 12V24" stroke="#4f2822" strokeWidth="3"/></pattern>
    </defs>
    <rect width="1280" height="720" fill="#14202f"/><path d="M210 0H1070V184L1280 720H0L210 184Z" fill="url(#battle-floor)"/>
    {[22,1160].map(x=><g key={x}><rect x={x} y="30" width="98" height="560" fill="url(#battle-brick)"/><path d={`M${x-9} 30h116v18h-116ZM${x-5} 576h108v22h-108Z`} fill="#bd8243"/><path d={`M${x+24} 51h50v110l-25-15-25 15Z`} fill="#b5432a"/><path d={`M${x+39} 70h20v20h-20Z`} fill="#f2c14e"/><path d={`M${x+31} 305h36v35h-36Z`} fill="#b99444"/><path d={`M${x+38} 307v-24h22v24Z`} fill="#f2c14e" className="firefly"/></g>)}
    <path d="M0 672H1280M210 184H1070" stroke="#b99444" strokeWidth="3"/>
    {Array.from({length:12},(_,i)=><rect key={i} className="firefly" x={150+(i*127)%980} y={50+(i*89)%580} width="3" height="3" fill="#f2c14e" style={{animationDelay:`${i*.21}s`}}/>)}
  </svg>;
}
