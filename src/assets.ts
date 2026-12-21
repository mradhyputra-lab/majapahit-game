import keyartPahlawan from './assets/keyart_pahlawan.png';
import candiKompleks from './assets/candi_kompleks.png';
import candiStupa from './assets/candi_stupa.png';
import fotoBuahMaja2 from './assets/foto_buah_maja_2.png';
import fotoWringinLawang from './assets/foto_wringin_lawang.png';
import gajahMada from './assets/gajah_mada.png';
import hayamWuruk from './assets/hayam_wuruk.png';
import appIcon from './assets/Icon.png';
import keyartPahlawan2 from './assets/keyart_pahlawan_2.png';
import npcWarga from './assets/npc_warga.png';
import pohonBulat from './assets/pohon_bulat.png';
import pohonPayung from './assets/pohon_payung.png';
import pohonPinus from './assets/pohon_pinus.png';
import pohonTiga from './assets/pohon_tiga.png';
import potretRadenWijaya from './assets/potret_raden_wijaya.png';

export const ASSETS = {
  keyartPahlawan,
  candiKompleks,
  candiStupa,
  fotoBuahMaja2,
  fotoWringinLawang,
  gajahMada,
  hayamWuruk,
  appIcon,
  keyartPahlawan2,
  npcWarga,
  pohonBulat,
  pohonPayung,
  pohonPinus,
  pohonTiga,
  potretRadenWijaya,
} as const;

export type AssetKey = keyof typeof ASSETS;
export const assets = ASSETS;