import type { MissionId } from './mission-data';
import type { Point } from './trowulan-world';

const House = ({ x, y, w, roof, wall = '#75472c' }: { x: number; y: number; w: number; roof: string; wall?: string }) => (
  <g stroke="#3b2214" strokeWidth="4">
    <rect x={x} y={y} width={w} height="90" fill={wall} />
    <path d={`M${x - 16} ${y + 8}L${x + w / 2} ${y - 52}L${x + w + 16} ${y + 8}Z`} fill={roof} />
    <rect x={x + w / 2 - 20} y={y + 40} width="40" height="50" fill="#2c1d18" />
  </g>
);
const Bricks = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="#b5432a" />
    {Array.from({ length: Math.floor(h / 14) }, (_, i) => (
      <path key={i} d={`M${x} ${y + 14 * (i + 1)}H${x + w}`} stroke="#7c281a" strokeWidth="3" strokeDasharray="34 3" />
    ))}
  </g>
);
const Sign = ({ x, y, children }: { x: number; y: number; children: string }) => (
  <g>
    <rect x={x - 100} y={y - 22} width="200" height="30" fill="#14202f" stroke="#b99444" strokeWidth="2" />
    <text x={x} y={y} textAnchor="middle" fontFamily="VT323, monospace" fontSize="23" fill="#fff6dc">{children}</text>
  </g>
);
const Tree = ({ x, y, kind }: { x: number; y: number; kind: string }) => (
  <image href={`/assets/pohon_${kind}.png`} x={x} y={y} width="86" height="90" />
);

const Flowers = ({ at }: { at: number[][] }) => (
  <g>{at.map(([x, y]) => (
    <g key={`${x}-${y}`}><path d={`M${x} ${y}h8m6 6h8m-18 8h8`} stroke="#ffe58a" strokeWidth="7" /><path d={`M${x + 16} ${y - 2}h7m-30 12h7`} stroke="#f3a6a0" strokeWidth="6" /></g>
  ))}</g>
);
const Fence = ({ x, y, n }: { x: number; y: number; n: number }) => (
  <g stroke="#7a4f2a" strokeWidth="6">
    <path d={`M${x} ${y + 8}h${n * 24}`} />
    {Array.from({ length: n + 1 }, (_, i) => <path key={i} d={`M${x + i * 24} ${y - 4}v24`} />)}
  </g>
);

const Folk = ({ p }: { p: [number, number, string][] }) => (
  <g>{p.map(([x, y, c]) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
      <ellipse cy="30" rx="17" ry="5" fill="#000" opacity="0.2" />
      <path d="M-9 14h7v16h-7zM2 14h7v16H2z" fill="#3b2a20" />
      <path d="M-13-6h26v22h-26z" fill={c} />
      <path d="M-10-24h20v18h-20z" fill="#e0a870" />
      <path d="M-12-30h24v8h-24z" fill="#2c1d18" />
      <path d="M-5-17h3v3h-3zM3-17h3v3H3z" fill="#2c1d18" />
    </g>
  ))}</g>
);
const Stall = ({ x, y, c }: { x: number; y: number; c: string }) => (
  <g>
    <path d={`M${x + 6} ${y}v50M${x + 84} ${y}v50`} stroke="#5b381e" strokeWidth="6" />
    <rect x={x} y={y + 32} width="90" height="24" fill="#8c5832" />
    <rect x={x - 6} y={y - 16} width="102" height="20" fill={c} />
    <path d={`M${x - 6} ${y - 6}h102`} stroke="#fff6dc" strokeWidth="20" strokeDasharray="17 17" />
    <path d={`M${x + 14} ${y + 28}h14m12 0h14m12 0h12`} stroke="#f2c14e" strokeWidth="10" />
  </g>
);
const Birds = () => <path d="M730 140l12 8l12-8M790 170l10 7l10-7M1060 130l12 8l12-8" fill="none" stroke="#2c1d18" strokeWidth="4" />;

export default function MissionScenery({ id, ground, from, to }: { id: MissionId; ground: string; from: Point; to: Point }) {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1280 720" preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden="true">
      <rect width="1280" height="720" fill={ground} />
      {Array.from({ length: 90 }, (_, i) => (
        <rect key={i} x={(i * 197) % 1270} y={(i * 113) % 710} width="6" height="4" fill="#14202f" opacity="0.18" />
      ))}

      {id === 'tuban' && (
        <>
          <rect x="820" width="460" height="720" fill="#2f7fb8" />
          {Array.from({ length: 24 }, (_, i) => (
            <path key={i} d={`M${850 + ((i * 131) % 380)} ${130 + ((i * 79) % 570)}h36`} stroke="#8fd3e6" strokeWidth="4" />
          ))}
          <rect x="806" width="18" height="720" fill="#f0dca4" />
          {[260, 500].map((y) => (
            <g key={y}>
              <rect x="790" y={y} width="390" height="80" fill="#8c5832" stroke="#462b16" strokeWidth="4" />
              <path d={`M790 ${y + 40}H1180`} stroke="#59351c" strokeWidth="76" strokeDasharray="4 40" />
            </g>
          ))}
          <g transform="translate(1010 400)">
            <path d="M-90 20H90L64 62H-64Z" fill="#6b3e26" />
            <path d="M0 20V-50" stroke="#59351c" strokeWidth="10" />
            <path d="M8-46L64-18V8L8 12Z" fill="#f3e6c2" />
          </g>
          <rect x="60" y="400" width="750" height="56" fill="#bfa574" />
          <House x={110} y={200} w={190} roof="#b5432a" />
          <House x={450} y={200} w={190} roof="#2c8096" />
          <Sign x={205} y={140}>Kios Rempah</Sign>
          <Sign x={545} y={140}>Penukar Koin</Sign>
          {[[360, 520], [404, 520], [382, 484]].map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="42" height="36" fill="#b37b45" stroke="#4d3118" strokeWidth="3" />
          ))}
          <Tree x={700} y={130} kind="payung" />
          <Tree x={720} y={610} kind="bulat" />
        </>
      )}

      {id === 'brantas' && (
        <>
          {[[70, 130], [330, 130], [740, 420], [940, 140]].map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <rect x={x} y={y} width="230" height="150" fill="#9fbd4f" stroke="#6b4a2a" strokeWidth="8" />
              {[30, 60, 90, 120].map((d) => (
                <path key={d} d={`M${x + 14} ${y + d}h200`} stroke="#3f7a2c" strokeWidth="10" strokeDasharray="6 12" />
              ))}
            </g>
          ))}
          <rect x="590" width="110" height="720" fill="#2f7fb8" stroke="#d9c58d" strokeWidth="8" />
          <path d="M625 130V390M665 520V710" stroke="#8fd3e6" strokeWidth="5" strokeDasharray="30 40" />
          <path d="M590 300H190V285" fill="none" stroke="#3f95c9" strokeWidth="16" />
          <rect x="505" y="282" width="50" height="36" fill="#6b3e26" />
          <rect x="560" y="400" width="170" height="100" fill="#8b5a34" />
          <path d="M560 450H730" stroke="#5b381e" strokeWidth="92" strokeDasharray="4 22" />
          <rect x="60" y="450" width="500" height="46" fill="#c9b482" />
          <rect x="730" y="360" width="480" height="46" fill="#c9b482" />
          <House x={880} y={200} w={190} roof="#d49b42" />
          <Sign x={975} y={140}>Balai Naskah</Sign>
          <Sign x={645} y={540}>S. Brantas</Sign>
          <Tree x={1180} y={420} kind="tiga" />
          <Tree x={420} y={600} kind="bulat" />
        </>
      )}

      {id === 'bejijong' && (
        <>
          <rect y="350" width="1280" height="80" fill="#c9b482" />
          <rect x="600" y="270" width="80" height="450" fill="#c9b482" />
          <Bricks x={130} y={170} w={70} h={120} />
          <Bricks x={250} y={170} w={70} h={120} />
          <Bricks x={545} y={200} w={190} h={80} />
          <Bricks x={575} y={160} w={130} h={40} />
          <Bricks x={605} y={130} w={70} h={30} />
          <rect x="618" y="230" width="44" height="50" fill="#2c1d18" />
          <House x={960} y={200} w={190} roof="#8d5a38" wall="#e2cfa0" />
          <House x={850} y={500} w={200} roof="#a8452d" wall="#e2cfa0" />
          <Sign x={225} y={140}>Gapura Bata</Sign>
          <Sign x={950} y={700}>Bengkel Warga</Sign>
          <Tree x={380} y={170} kind="pinus" />
          <Tree x={800} y={180} kind="tiga" />
          <Tree x={60} y={470} kind="payung" />
          <Tree x={1160} y={560} kind="bulat" />
        </>
      )}

      {id === 'brantas' && (
        <g>
          <Flowers at={[[320, 350], [110, 380], [440, 530], [760, 130], [1130, 340], [260, 660], [820, 650]]} />
          <Fence x={70} y={420} n={9} />
          <Fence x={730} y={590} n={8} />
          {/* parit dari sungai ke sawah */}
          <path d="M700 620H970V570" fill="none" stroke="#3f95c9" strokeWidth="14" />
          {/* perahu pengangkut beras */}
          <path d="M604 170h82l-16 44h-50Z" fill="#6b3e26" stroke="#3b2214" strokeWidth="4" />
          <path d="M622 168h20v22h-20zM646 174h18v18h-18z" fill="#e8d08a" />
          {/* kincir air */}
          <g transform="translate(575 620)" stroke="#5b381e" strokeWidth="7" fill="none">
            <circle r="36" />
            <path d="M-44 0H44M0-44V44M-31-31L31 31M31-31L-31 31" />
          </g>
          {/* tumpukan jerami dan itik */}
          {[[380, 340], [1110, 250], [1150, 280]].map(([x, y]) => (
            <path key={`${x}-${y}`} d={`M${x - 26} ${y + 28}Q${x} ${y - 30} ${x + 26} ${y + 28}Z`} fill="#dcae45" stroke="#8a6420" strokeWidth="4" />
          ))}
          {[[612, 300], [655, 330], [620, 620]].map(([x, y]) => (
            <g key={`${x}-${y}`}><path d={`M${x} ${y}h22v12h-22zM${x + 16} ${y - 9}h10v10h-10z`} fill="#fff6dc" /><rect x={x + 26} y={y - 5} width="7" height="4" fill="#f2a33c" /></g>
          ))}
          <House x={320} y={610} w={110} roof="#8a6420" wall="#d9b77a" />
          <Tree x={20} y={300} kind="payung" />
          <Tree x={750} y={150} kind="bulat" />
          <Tree x={1180} y={600} kind="pinus" />
        </g>
      )}

      {id === 'bejijong' && (
        <g>
          <Flowers at={[[70, 310], [420, 310], [780, 320], [1180, 320], [100, 450], [430, 470], [780, 650], [1110, 470]]} />
          <Fence x={40} y={320} n={2} />
          <Fence x={340} y={320} n={7} />
          <Fence x={760} y={320} n={7} />
          {/* pelataran dan umbul-umbul di depan candi */}
          <rect x="520" y="285" width="240" height="65" fill="#b9a57c" stroke="#8c7a55" strokeWidth="4" />
          {[505, 775].map((x) => (
            <g key={x}><path d={`M${x} 345V200`} stroke="#5b381e" strokeWidth="7" /><path d={`M${x} 204h30l-8 45l8 45h-30z`} fill="#c0392b" /><path d={`M${x} 234h24v24h-24z`} fill="#fff6dc" /></g>
          ))}
          {/* kolam bata bergaya petirtaan */}
          <Bricks x={340} y={455} w={180} h={98} />
          <rect x="356" y="470" width="148" height="68" fill="#2f7fb8" />
          <path d="M370 492h40M440 516h44" stroke="#8fd3e6" strokeWidth="5" />
          {/* gerabah dan tumpukan bata di bengkel */}
          {[1075, 1110, 1145].map((x) => (
            <path key={x} d={`M${x} 560h22l8 16l-8 18h-22l-8-18z`} fill="#b8622f" stroke="#6b3418" strokeWidth="4" />
          ))}
          <Bricks x={750} y={540} w={70} h={42} />
          {/* gapura: kepala dan ambang */}
          <Bricks x={118} y={150} w={214} h={28} />
          <Bricks x={160} y={124} w={130} h={28} />
          <Tree x={20} y={180} kind="bulat" />
          <Tree x={1180} y={210} kind="payung" />
          <Tree x={720} y={440} kind="pinus" />
        </g>
      )}

      <Birds />
      {id === 'tuban' && (
        <g>
          <Stall x={40} y={470} c="#b5432a" />
          <Stall x={500} y={470} c="#2c8096" />
          <Stall x={340} y={610} c="#8a5aa0" />
          {[[900, 160], [1150, 650]].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`}><path d="M-52 0h104l-20 30h-64z" fill="#6b3e26" /><path d="M0 0v-46" stroke="#59351c" strokeWidth="6" /><path d="M5-44l34 22L5-8z" fill="#f3e6c2" /></g>
          ))}
          <Folk p={[[350, 390, '#397c86'], [690, 390, '#b5432a'], [160, 560, '#bd8a35'], [560, 565, '#4f8a4a'], [870, 290, '#8a5aa0'], [960, 530, '#397c86']]} />
          <Flowers at={[[50, 330], [380, 180], [700, 260], [240, 690]]} />
        </g>
      )}
      {id === 'brantas' && (
        <g>
          {/* candi kecil dan balai naskah */}
          <Bricks x={470} y={200} w={100} h={42} />
          <Bricks x={488} y={168} w={64} h={32} />
          <Bricks x={504} y={142} w={32} h={26} />
          <Stall x={780} y={610} c="#4f8a4a" />
          <Folk p={[[120, 325, '#bd8a35'], [330, 320, '#397c86'], [420, 540, '#b5432a'], [780, 325, '#8a5aa0'], [1150, 340, '#4f8a4a'], [930, 650, '#bd8a35']]} />
        </g>
      )}
      {id === 'bejijong' && (
        <g>
          <Stall x={340} y={620} c="#b5432a" />
          <Stall x={720} y={620} c="#2c8096" />
          <path d="M20 350Q320 390 600 350M680 350Q960 390 1260 350" fill="none" stroke="#5b381e" strokeWidth="3" />
          {Array.from({ length: 22 }, (_, i) => 50 + i * 55).filter((x) => x < 600 || x > 690).map((x) => (
            <path key={x} d={`M${x} 366h20l-10 20z`} fill={x % 2 ? '#c0392b' : '#f2c14e'} />
          ))}
          <Folk p={[[140, 390, '#397c86'], [420, 385, '#b5432a'], [820, 390, '#bd8a35'], [1120, 385, '#8a5aa0'], [130, 660, '#4f8a4a'], [1100, 640, '#b5432a']]} />
        </g>
      )}

      <path d={`M${from.x} ${from.y}L${to.x} ${to.y}`} stroke="#fff1a3" strokeWidth="5" strokeDasharray="4 16" opacity="0.65" />
    </svg>
  );
}
