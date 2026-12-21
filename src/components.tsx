import { useEffect, useRef, type ReactNode, type ButtonHTMLAttributes, type HTMLAttributes } from 'react';
import { ASSETS, type AssetKey } from './assets';
import { useNotifications } from './game-systems';
import { content } from './content';

type LegacyAssetKey =
  | AssetKey
  | 'foto_buah_maja'
  | 'keyart_pahlawan'
  | 'potret_gajah_mada';

const ASSET_ALIAS_MAP: Record<LegacyAssetKey, AssetKey> = {
  keyartPahlawan: 'keyartPahlawan',
  candiKompleks: 'candiKompleks',
  candiStupa: 'candiStupa',
  fotoBuahMaja2: 'fotoBuahMaja2',
  fotoWringinLawang: 'fotoWringinLawang',
  gajahMada: 'gajahMada',
  hayamWuruk: 'hayamWuruk',
  appIcon: 'appIcon',
  keyartPahlawan2: 'keyartPahlawan2',
  npcWarga: 'npcWarga',
  pohonBulat: 'pohonBulat',
  pohonPayung: 'pohonPayung',
  pohonPinus: 'pohonPinus',
  pohonTiga: 'pohonTiga',
  potretRadenWijaya: 'potretRadenWijaya',
  foto_buah_maja: 'fotoBuahMaja2',
  keyart_pahlawan: 'keyartPahlawan',
  potret_gajah_mada: 'gajahMada',
};

function resolveAsset(asset: LegacyAssetKey): { key: AssetKey; src: string; alt: string } {
  const resolvedKey = ASSET_ALIAS_MAP[asset] ?? 'appIcon';
  const altDict = (content.polish?.alt ?? {}) as Partial<Record<LegacyAssetKey, string>>;
  const alt = altDict[asset] ?? altDict[resolvedKey] ?? resolvedKey;
  return { key: resolvedKey, src: ASSETS[resolvedKey], alt };
}

export function RpgWindow({
  children,
  className = '',
  ...props
}: { children: ReactNode; className?: string } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...props}
      className={`rpg-window border-4 border-[#b99444] bg-[#1b2433]/95 p-6 shadow-[inset_0_0_0_2px_#7e2a1c,0_8px_0_#0b151e] ${className}`}
    >
      {children}
    </div>
  );
}

export function PixelButton({
  children,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`pixel-button min-h-12 px-6 py-3 text-[13px] transition-colors hover:bg-[#f2c14e] hover:text-[#231b15] disabled:pointer-events-none disabled:opacity-40 ${className}`}
    >
      {children}
    </button>
  );
}

export function Portrait({
  asset,
  className = '',
}: {
  asset: LegacyAssetKey;
  className?: string;
}) {
  const { key, src, alt } = resolveAsset(asset);

  if (key === 'fotoWringinLawang') {
    return (
      <span className={`relative inline-block shrink-0 align-bottom ${className}`} style={{ aspectRatio: '8 / 5' }}>
        <img
          className="absolute inset-0 h-full w-full object-contain object-bottom"
          style={{ imageRendering: 'auto' }}
          src={src}
          alt={alt}
        />
      </span>
    );
  }

  if (key === 'fotoBuahMaja2' || key === 'potretRadenWijaya') {
    return (
      <span className={`relative inline-block shrink-0 align-bottom ${className}`} style={{ aspectRatio: '480 / 560' }}>
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 480 560" shapeRendering="crispEdges" aria-hidden="true">
          <rect width="480" height="560" fill="#142b30" />
          <path d="M16 44V16H464V544H16V44M26 54V26H454V534H26Z" fill="none" stroke="#c9a450" strokeWidth="4" />
          <rect x="36" y="480" width="408" height="38" fill="#14202f" />
          <text x="240" y="504" textAnchor="middle" fill="#f2e2b8" fontFamily="monospace" fontSize="15">
            {key}
          </text>
        </svg>
        <img
          className={`absolute object-contain ${
            key === 'potretRadenWijaya' ? 'left-[5%] top-[3%] h-[82%] w-[90%]' : 'left-[7.5%] top-[7.5%] h-[76%] w-[85%]'
          }`}
          style={{ imageRendering: 'auto' }}
          src={src}
          alt={alt}
        />
      </span>
    );
  }

  return (
    <img
      className={`object-contain ${className}`}
      style={key === 'keyartPahlawan2' ? { imageRendering: 'auto' } : undefined}
      src={src}
      alt={alt}
      onError={e => {
        e.currentTarget.alt = alt;
      }}
    />
  );
}

export function Polaroid({
  asset,
  caption = asset,
  imageClassName = 'h-[330px]',
}: {
  asset: LegacyAssetKey;
  caption?: string;
  imageClassName?: string;
}) {
  return (
    <div className="rotate-[-4deg] bg-[#fff6dc] p-3 pb-5 shadow-xl">
      <Portrait asset={asset} className={imageClassName} />
      <p className="text-center text-[#14202f]">{caption}</p>
    </div>
  );
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-3 w-48 border-2 border-[#9c864f] bg-[#101b22]"
    >
      <div className="h-full bg-[#f2c14e]" style={{ width: `${value}%` }} />
    </div>
  );
}

export function Heart() {
  return (
    <svg width="24" height="24" viewBox="0 0 12 12">
      <path d="M1 2H5V3H7V2H11V7H9V9H7V11H5V9H3V7H1Z" fill="#e56555" />
    </svg>
  );
}

export function StarRating({ value }: { value: number }) {
  return (
    <span className="text-[#f2c14e]">
      {Array.from({ length: 3 }, (_, i) => (i < value ? '★' : '☆')).join(' ')}
    </span>
  );
}

export function Toast({ text }: { text: string }) {
  const notify = useNotifications();
  const sent = useRef<string | null>(null);
  useEffect(() => {
    if (sent.current !== text) {
      sent.current = text;
      notify(text);
    }
  }, [text, notify]);
  return null;
}

export function Sprite({ color = '#b5432a', large = false }: { color?: string; large?: boolean }) {
  return (
    <svg
      className="sprite"
      width={large ? 112 : 48}
      height={large ? 144 : 64}
      viewBox="0 0 28 36"
      shapeRendering="crispEdges"
    >
      <ellipse cx="14" cy="34" rx="11" ry="2" fill="#102421" opacity=".4" />
      <path d="M7 7H9V3H19V7H21V17H18V20H10V17H7Z" fill="#e6ae72" />
      <path d="M7 8V4H10V1H19V4H22V8Z" fill="#4a3028" />
      <path d="M9 2H19V5H9Z" fill="#f2c14e" />
      <path d="M10 12H12V14H10ZM17 12H19V14H17Z" fill="#14202f" />
      <path d="M7 20H11V18H17V20H21V29H7Z" fill={color} />
      <path d="M11 20H17V22H11ZM7 27H21V29H7Z" fill="#f2c14e" />
      <path d="M8 29H13V34H7V32H8ZM16 29H21V34H16Z" fill="#3a2926" />
      <path d="M4 21H7V28H4ZM21 21H24V28H21Z" fill="#e6ae72" />
    </svg>
  );
}