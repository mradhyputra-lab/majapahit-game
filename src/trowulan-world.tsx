import { memo } from 'react';
import { content } from './content';
export const TILE = 48;
export const WORLD = { width: 40*TILE, height: 24*TILE };
export type Point = { x: number; y: number };
type Rect = { x: number; y: number; w: number; h: number };
export const NPCS = [
  { id: 'gajah', x: 1008, y: 336, name: content.trowulan.npc, color: '#b5432a' },
  { id: 'guard', x: 1060, y: 1008, name: content.trowulan.guard, color: '#b5432a' },
  { id: 'merchant', x: 408, y: 700, name: content.trowulan.merchant, color: '#9772b3' },
];
export const TREES = [
  ...[288,432,576].flatMap(x => [192,288].map(y=>({x,y}))),
  ...[192,384,576,1344,1536,1728].map(x=>({x,y:912})),
  ...[144,336,528,1392,1584,1776].map(x=>({x,y:120})),
  {x:1776,y:384},{x:1776,y:816},{x:1296,y:432},
];
export const STALLS = [192,312,432].map(x=>({x,y:576,w:96,h:72}));
export const BLOCKS: Rect[] = [
  {x:0,y:0,w:1920,h:48},{x:0,y:0,w:48,h:1152},{x:1872,y:0,w:48,h:1152},
  {x:0,y:1104,w:864,h:48},{x:1056,y:1104,w:864,h:48},
  {x:816,y:120,w:384,h:168},
  {x:624,y:480,w:480,h:120},{x:624,y:648,w:480,h:120},
  {x:1512,y:432,w:192,h:192},{x:1512,y:624,w:66,h:96},{x:1638,y:624,w:66,h:96},
  {x:768,y:936,w:96,h:168},{x:1056,y:936,w:96,h:168},
  {x:48,y:360,w:60,h:240},
  ...STALLS,
  ...TREES.map(t=>({x:t.x-22,y:t.y-12,w:44,h:36})),
];
export function walkable(x: number,y: number) {
  const radius=11;
  return x>=60 && x<=1860 && y>=70 && y<=1090 &&
    !BLOCKS.some(b=>x+radius>b.x && x-radius<b.x+b.w && y+radius>b.y && y-radius<b.y+b.h) &&
    !NPCS.some(n=>Math.hypot(n.x-x,n.y-y)<24);
}
export const TileWorld = memo(function TileWorld() {
  const c = content.trowulan;
  return <svg className="absolute inset-0" width={WORLD.width} height={WORLD.height} viewBox="0 0 1920 1152" shapeRendering="crispEdges" aria-hidden="true">
    <defs>
      <pattern id="tw-grass" width="48" height="48" patternUnits="userSpaceOnUse"><rect width="48" height="48" fill="#5fa83a"/><path d="M5 13L8 17 11 12M31 36L34 40 37 35" fill="none" stroke="#82bd4f" strokeWidth="2"/><path d="M19 27H23M21 25V29" stroke="#427f32" strokeWidth="2"/></pattern>
      <pattern id="tw-stone" width="48" height="48" patternUnits="userSpaceOnUse"><rect width="48" height="48" fill="#bcb28a"/><path d="M0 0H48V48H0ZM0 24H48M24 0V24M12 24V48" fill="none" stroke="#8e8a6b" strokeWidth="3"/><path d="M4 4H20M28 28H42" stroke="#d6cda5" strokeWidth="2"/></pattern>
      <pattern id="tw-brick" width="48" height="24" patternUnits="userSpaceOnUse"><rect width="48" height="24" fill="#b5432a"/><path d="M0 0H48M0 12H48M24 0V12M0 12V24M48 12V24" stroke="#7e2a1c" strokeWidth="3"/><path d="M2 3H20M26 15H44" stroke="#ce6c3d" strokeWidth="2"/></pattern>
      <pattern id="tw-water" width="72" height="48" patternUnits="userSpaceOnUse"><rect width="72" height="48" fill="#3b8fd0"/><path d="M3 11H29M39 33H65M10 14H24" stroke="#83d0e0" strokeWidth="3"/><path d="M0 43H18M46 19H70" stroke="#2a6fb0" strokeWidth="4"/></pattern>
      <g id="tw-tree"><ellipse cy="14" rx="46" ry="17" fill="#2f6b2f"/><path d="M-8-38H8V18H-8Z" fill="#77412a"/><path d="M-47-24V-58H-34V-78H-18V-94H18V-78H34V-58H47V-24H30V-8H-30V-24Z" fill="#2f6b2f"/><path d="M-37-40V-61H-22V-79H13V-65H31V-41H16V-23H-18V-40Z" fill="#40843a"/><path d="M-25-61H-12V-81H9V-65H23V-50H-11V-37H-30Z" fill="#89bc45"/><rect x="-19" y="-56" width="10" height="10" fill="#b4cc50"/><rect x="19" y="-34" width="11" height="11" fill="#c5d767"/></g>
      <g id="tw-statue"><rect x="-18" y="-8" width="36" height="15" fill="#979381"/><path d="M-9-42H9V-34H14V-10H-14V-34H-9Z" fill="#c5bea2"/><path d="M-7-59H7V-43H-7Z" fill="#b6ae91"/><path d="M-10-59V-65H10V-59Z" fill="#e0ce98"/><path d="M17-55V-9M14-55H20" stroke="#a9a28a" strokeWidth="4"/></g>
    </defs>
    <rect width="1920" height="1152" fill="url(#tw-grass)"/>
    {Array.from({length:160},(_,i)=><g key={i} transform={`translate(${80+(i*173)%1760} ${90+(i*137)%930})`}><rect width="4" height="8" fill="#2f6b2f"/><path d="M-3 0H7M2-5V5" stroke={i%3===0?'#f2c14e':'#f4decb'} strokeWidth="3"/></g>)}
    <g fill="url(#tw-stone)"><rect x="912" y="264" width="144" height="840"/><rect x="192" y="576" width="1440" height="144"/><rect x="1056" y="624" width="144" height="240"/><rect x="912" y="816" width="288" height="96"/></g>
    <rect x="144" y="552" width="432" height="216" fill="#bea779"/><rect x="180" y="660" width="396" height="96" fill="url(#tw-stone)"/>
    <rect x="612" y="468" width="504" height="312" fill="#d2c68c"/><rect x="624" y="480" width="480" height="288" fill="url(#tw-water)" className="water"/>
    <rect x="610" y="600" width="508" height="48" fill="url(#tw-stone)"/><path d="M610 597H1118M610 651H1118" stroke="#e3d8ac" strokeWidth="7"/>
    {[660,744,828,912,996,1080].map(x=><path key={x} d={`M${x} 585v18m0 43v17`} stroke="#a9a184" strokeWidth="10"/>)}
    <g fill="#417c3b">{[0,1,2,3].map(i=><g key={i}><rect x={672+i*108} y={520+(i%2)*175} width="30" height="12"/><rect x={680+i*108} y={516+(i%2)*175} width="9" height="9" fill="#f2c5ae"/></g>)}</g>
    <rect x="804" y="108" width="408" height="192" fill="#73462d"/><rect x="816" y="120" width="384" height="168" fill="url(#tw-stone)"/>
    {[840,960,1080,1176].map(x=><g key={x}><rect x={x} y="161" width="12" height="120" fill="#7e2a1c"/><rect x={x-4} y="267" width="20" height="16" fill="#f2c14e"/></g>)}
    <path d="M788 184H1228L1190 151H826ZM818 143H1198L1158 113H858ZM852 106H1164L1108 66H908Z" fill="#7e2a1c"/>
    <path d="M788 184H1228M818 143H1198M852 106H1164" stroke="#d78143" strokeWidth="9"/>
    <path d="M792 184V170M1224 184V170M856 106V94M1160 106V94" stroke="#f2c14e" strokeWidth="8"/>
    <rect x="844" y="290" width="328" height="13" fill="#e0cf9a"/><rect x="864" y="303" width="288" height="10" fill="#a99b76"/>
    <g>
      <path d="M1512 720V522H1524V492H1548V462H1572V432H1644V462H1668V492H1692V522H1704V720H1638V624H1578V720Z" fill="url(#tw-brick)"/>
      <path d="M1540 434H1676L1660 417H1556ZM1562 409H1654L1635 390H1581ZM1582 383H1634V367H1582Z" fill="#7e2a1c"/>
      <path d="M1500 720H1716V735H1500M1512 558H1704M1548 492H1668" stroke="#d88148" strokeWidth="9"/>
      <path d="M1578 624V720H1638V624Z" fill="#14202f"/><path d="M1560 735H1656V747H1560M1548 750H1668V762H1548" fill="#c8bc96"/>
    </g>
    {STALLS.map((s,i)=><g key={s.x}><rect x={s.x+5} y={s.y+5} width="98" height="80" fill="#2f6b2f"/><rect x={s.x} y={s.y} width="96" height="72" fill="#73452c"/><rect x={s.x+8} y={s.y+8} width="80" height="48" fill="#ba8b50"/><path d={`M${s.x-8} ${s.y-16}h112v37h-112Z`} fill={['#b5432a','#2c8096','#bd8a35'][i]}/>{[0,1,2,3].map(j=><rect key={j} x={s.x+j*28-8} y={s.y-16} width="14" height="37" fill="#f2e2b8"/>)}<rect x={s.x} y={s.y+60} width="96" height="12" fill="#d6a269"/><g fill={i===0?'#f2c14e':'#b8ce5b'}><rect x={s.x+14} y={s.y+34} width="16" height="14"/><rect x={s.x+44} y={s.y+30} width="22" height="18"/></g></g>)}
    <rect x="48" y="360" width="60" height="240" fill="#949582"/><path d="M48 360H108V372H48ZM48 588H108V600H48Z" fill="#c1baa0"/>
    {[408,480,552].map(y=><use key={y} href="#tw-statue" x="94" y={y}/>)}
    {TREES.map((t,i)=><use key={i} href="#tw-tree" x={t.x} y={t.y} className="world-tree" style={{animationDelay:`${i*-.19}s`}}/>)}
    <g fill="url(#tw-brick)"><rect width="1920" height="48"/><rect width="48" height="1152"/><rect x="1872" width="48" height="1152"/><rect y="1104" width="864" height="48"/><rect x="1056" y="1104" width="864" height="48"/></g>
    <path d="M0 48H1920M48 0V1152M1872 0V1152M0 1104H864M1056 1104H1920" stroke="#d17a45" strokeWidth="7"/>
    <path d="M768 1104V1014H780V990H792V966H804V936H828V966H840V990H852V1014H864V1104ZM1056 1104V1014H1068V990H1080V966H1092V936H1116V966H1128V990H1140V1014H1152V1104Z" fill="url(#tw-brick)"/>
    <path d="M756 1104H876M1044 1104H1164M768 1056H864M1056 1056H1152" stroke="#de8c4d" strokeWidth="9"/>
    {[{x:864,y:790,text:c.landmarks.pond},{x:336,y:800,text:c.landmarks.market},{x:1008,y:96,text:c.landmarks.pavilion},{x:1608,y:810,text:c.discoveries[1].title},{x:960,y:1126,text:c.discoveries[0].title}].map(l=><g key={l.text}><rect x={l.x-126} y={l.y-22} width="252" height="32" fill="#14202f" stroke="#b99444" strokeWidth="2"/><text x={l.x} y={l.y+2} fontFamily="VT323, monospace" fontSize="25" textAnchor="middle" fill="#fff6dc">{l.text}</text></g>)}
  </svg>;
});
