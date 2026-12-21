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
import buahMaja from './assets/foto_buah_maja.png';
import ilustrasiSegaran from './assets/ilustrasi_segaran.svg';
import ilustrasiWringinLawang from './assets/ilustrasi_wringin_lawang.svg';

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
  // Nama yang dipakai di content.ts. Catatan: beberapa nama file tidak sesuai isi gambarnya.
  keyart_pahlawan: keyartPahlawan,
  potret_raden_wijaya: potretRadenWijaya,
  potret_raden_wijaya_sketsa: potretRadenWijaya,
  potret_gajah_mada: gajahMada,
  potret_hayam_wuruk: hayamWuruk,
  foto_buah_maja: buahMaja,
  foto_koin_kuno: fotoBuahMaja2, // file berisi gambar koin
  foto_bajang_ratu: keyartPahlawan2, // file berisi gambar gapura beratap
  foto_wringin_lawang: ilustrasiWringinLawang,
  ilustrasi_segaran: ilustrasiSegaran,
} as const;

export type AssetKey = keyof typeof ASSETS;
export const assets = ASSETS;