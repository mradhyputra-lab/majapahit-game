import keyartPahlawan from './assets/keyart_pahlawan.png';
import potretRadenWijaya from './assets/potret_raden_wijaya.png';
import fotoBuahMaja from './assets/foto_buah_maja.png';
import fotoWringinLawang from './assets/foto_wringin_lawang.png';
import ilustrasiSegaran from './assets/ilustrasi_segaran.svg';

const keys = ['keyart_pahlawan', 'potret_raden_wijaya', 'potret_gajah_mada', 'potret_hayam_wuruk', 'potret_raden_wijaya_sketsa', 'foto_wringin_lawang', 'foto_bajang_ratu', 'foto_koin_kuno', 'foto_buah_maja', 'ilustrasi_segaran'] as const;
export type AssetKey = typeof keys[number];
function placeholder(key: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="560" viewBox="0 0 480 560" shape-rendering="crispEdges"><rect width="480" height="560" fill="#142b30"/><path d="M16 44V16H464V544H16V44M26 54V26H454V534H26Z" fill="none" stroke="#c9a450" stroke-width="4"/><path d="M40 400L120 320 160 360 240 260 330 350 400 280 440 390V510H40" fill="#254c3f"/><circle cx="240" cy="210" r="114" fill="#b99341" opacity=".18"/><path d="M170 190H190V160H210V140H270V160H290V190H310V260H290V290H270V310H210V290H190V260H170Z" fill="#c79661"/><path d="M175 185V155H200V135H220V110H260V135H285V155H305V185Z" fill="#f2c14e"/><path d="M210 213H224V225H210ZM259 213H273V225H259Z" fill="#222c2b"/><path d="M160 320H200V300H280V320H320V350H340V450H140V350H160Z" fill="#b5432a"/><path d="M210 310L240 350 270 310M240 350V440" fill="none" stroke="#f2c14e" stroke-width="10"/><path d="M143 450H337V470H143Z" fill="#f2c14e"/><rect x="36" y="480" width="408" height="38" fill="#14202f"/><text x="240" y="504" text-anchor="middle" fill="#f2e2b8" font-family="monospace" font-size="15">${key}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
export const assets = {
  ...Object.fromEntries(keys.map(key => [key, placeholder(key)])),
  keyart_pahlawan: keyartPahlawan,
  potret_raden_wijaya: potretRadenWijaya,
  foto_buah_maja: fotoBuahMaja,
  foto_wringin_lawang: fotoWringinLawang,
  ilustrasi_segaran: ilustrasiSegaran,
} as Record<AssetKey, string>;
