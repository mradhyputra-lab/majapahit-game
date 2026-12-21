import type { MissionId } from './mission-data';
import type { Point } from './trowulan-world';

type Rect = [x: number, y: number, w: number, h: number];
export type MissionNpc = Point & { name: string; color: string; lines: string[] };
export type MissionClue = Point & { title: string; goal: string; text: string; page: number };
export type MissionWorldConfig = {
  title: string; place: string; spawn: Point; ground: string; blocks: Rect[];
  guide: MissionNpc & { done: string[] }; extra: MissionNpc; clues: MissionClue[];
};

export const MISSION_WORLD_SIZE = { width: 1280, height: 720 };

export const MISSION_WORLDS: Record<MissionId, MissionWorldConfig> = {
  tuban: {
    title: 'Misi 2: Jalur Dagang', place: 'Pelabuhan Tuban', spawn: { x: 120, y: 620 }, ground: '#d8bd82',
    // laut di kanan, dua dermaga bisa dilewati
    blocks: [[820, 110, 460, 150], [820, 340, 460, 160], [820, 580, 460, 140], [1180, 260, 100, 80], [1180, 500, 100, 80], [110, 200, 190, 90], [450, 200, 190, 90]],
    guide: {
      name: 'Syahbandar', color: '#b5432a', x: 270, y: 500,
      lines: ['Selamat datang di Tuban, pelabuhan pantai utara Jawa milik Majapahit.', 'Cari tiga catatan dagang: di kios rempah, di meja penukar koin, lalu di ujung dermaga. Setelah itu lapor kepadaku.'],
      done: ['Catatanmu lengkap: komoditas, mata uang, dan jaringan pelabuhan. Sekarang uji pemahamanmu!'],
    },
    extra: { name: 'Saudagar', color: '#9772b3', x: 640, y: 600, lines: ['Ma Huan, penerjemah dalam pelayaran Cheng Ho, mengunjungi Jawa pada 1413. Catatannya membantu kita memahami ekonomi Majapahit.'] },
    clues: [
      { x: 205, y: 325, title: 'Komoditas ekspor', goal: 'Periksa kios rempah', page: 5, text: 'Majapahit mengekspor rempah (cengkih dan pala), beras, kayu cendana, dan kain.' },
      { x: 545, y: 325, title: 'Mata uang', goal: 'Datangi meja penukar koin', page: 5, text: 'Ada koin tembaga atau perunggu (gobog), emas (masa), dan perak (kupang).' },
      { x: 1130, y: 300, title: 'Jaringan pelabuhan', goal: 'Berjalan ke ujung dermaga atas', page: 5, text: 'Pelabuhan pantai utara Jawa yang dikuasai: Trik, Ujung Galuh (Surabaya), Tuban, Gresik, dan Canggu.' },
    ],
  },
  brantas: {
    title: 'Misi 3: Kehidupan Masyarakat', place: 'Lembah Brantas', spawn: { x: 90, y: 620 }, ground: '#679b48',
    // sungai di tengah, hanya bisa diseberangi lewat jembatan
    blocks: [[590, 110, 110, 290], [590, 500, 110, 220], [880, 200, 190, 90]],
    guide: {
      name: 'Penjaga Dawuhan', color: '#2c8096', x: 250, y: 580,
      lines: ['Pusat kerajaan berada di lembah subur Sungai Brantas dan Bengawan Solo.', 'Pelajari hidup masyarakat: sawah, lalu candi, kemudian seberangi jembatan ke balai naskah. Setelah itu kembali kepadaku.'],
      done: ['Kamu sudah mengenal pertanian, agama, dan sastra Majapahit. Saatnya kuis!'],
    },
    extra: { name: 'Petani', color: '#bd8a35', x: 1100, y: 560, lines: ['Ekonomi Majapahit disebut dualistik: agraris di lembah sungai, maritim di pelabuhan.'] },
    clues: [
      { x: 190, y: 270, title: 'Pertanian dan dawuhan', goal: 'Lihat sawah di barat laut', page: 5, text: 'Lembah Brantas dan Bengawan Solo sangat subur. Irigasi (dawuhan) mendukung produksi padi skala besar.' },
      { x: 530, y: 270, title: 'Agama dan kepercayaan', goal: 'Datangi candi di tepi sungai', page: 6, text: 'Hindu dan Buddha berkembang. Ini terlihat dari bangunan suci, peninggalan benda, dan karya sastra.' },
      { x: 975, y: 330, title: 'Sastra dan budaya', goal: 'Seberangi jembatan ke balai naskah', page: 6, text: 'Mpu Prapanca menulis Nagarakretagama. Mpu Tantular menulis Sutasoma yang memuat Bhinneka Tunggal Ika.' },
    ],
  },
  bejijong: {
    title: 'Misi 4: Kemunduran dan Warisan', place: 'Desa Bejijong, Trowulan', spawn: { x: 640, y: 680 }, ground: '#8a9a5b',
    blocks: [[130, 190, 190, 100], [545, 150, 190, 130], [960, 190, 190, 100], [850, 500, 200, 80]],
    guide: {
      name: 'Juru Pelihara', color: '#73462d', x: 500, y: 620,
      lines: ['Ini Desa Bejijong, Kecamatan Trowulan, Mojokerto. Di sini kita mengenang akhir Majapahit dan merawat warisannya.', 'Cari catatan di gapura, lalu candi, kemudian bengkel warga. Setelah itu temui aku lagi.'],
      done: ['Kamu sudah memahami kemunduran Majapahit dan warisannya. Mari kuis terakhir!'],
    },
    extra: { name: 'Pengunjung', color: '#397c86', x: 250, y: 590, lines: ['Peninggalan di Trowulan antara lain Candi Brahu, Wringin Lawang, Candi Tikus, dan Petirtaan Segaran.'] },
    clues: [
      { x: 225, y: 325, title: 'Perang Paregreg', goal: 'Periksa gapura bata di barat', page: 8, text: 'Setelah Hayam Wuruk wafat (1389 M), perebutan takhta memicu Perang Paregreg (1404–1406 M) antara Wikramawardhana dan Bhre Wirabhumi.' },
      { x: 640, y: 315, title: 'Akhir kekuasaan', goal: 'Menuju candi di tengah', page: 7, text: 'Sengkala sirna ilang kertaning bumi menunjuk 1478 M, sedangkan tradisi lain menyebut sekitar 1527 M. Sejarawan masih mengkajinya.' },
      { x: 950, y: 610, title: 'Merawat warisan', goal: 'Kunjungi bengkel warga', page: 7, text: 'Kampung Majapahit melestarikan warisan lewat wisata, kerajinan, dan budaya. Ini bukan gambaran langsung zaman kerajaan.' },
    ],
  },
};

export function isMissionWalkable(config: MissionWorldConfig, x: number, y: number) {
  const r = 12;
  if (x < 40 || x > 1240 || y < 140 || y > 690) return false;
  if (config.blocks.some(([bx, by, w, h]) => x + r > bx && x - r < bx + w && y + r > by && y - r < by + h)) return false;
  return ![config.guide, config.extra].some((n) => Math.hypot(n.x - x, n.y - y) < 26);
}
