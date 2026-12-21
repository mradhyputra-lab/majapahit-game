export type MissionId = 'tuban' | 'brantas' | 'bejijong';

export type MissionQuestion = {
  prompt: string;
  choices: string[];
  answer: number;
  explanation: string;
  source: string;
};

export type MissionConfig = {
  id: MissionId;
  title: string;
  subtitle: string;
  intro: string;
  badge: string;
  questions: MissionQuestion[];
};

export const extraMissions: Record<MissionId, MissionConfig> = {
  tuban: {
    id: 'tuban',
    title: 'Misi 2: Jalur Dagang',
    subtitle: 'Pelabuhan Pantai Utara Jawa',
    intro:
      'Tuban termasuk pelabuhan pantai utara Jawa dalam jaringan maritim Majapahit. Selesaikan kuis untuk menguji pemahamanmu tentang perdagangan dan mata uang Majapahit.',
    badge: 'Laksamana Tuban',
    questions: [
      {
        prompt: 'Pelabuhan pantai utara Jawa berikut yang dikuasai Majapahit adalah...',
        choices: ['Banten, Jayakarta, Cirebon, dan Demak', 'Ternate, Tidore, Banda, dan Ambon', 'Trik, Ujung Galuh, Tuban, Gresik, dan Canggu', 'Barus, Pasai, Perlak, dan Pedir'],
        answer: 2,
        explanation:
          'Dalam sektor maritim dan perdagangan, Majapahit menguasai pelabuhan pantai utara Jawa: Trik, Ujung Galuh (Surabaya), Tuban, Gresik, dan Canggu.',
        source: 'Modul, hlm. 5',
      },
      {
        prompt: 'Komoditas ekspor utama Majapahit dalam perdagangan maritim mencakup...',
        choices: ['Sutra mentah, teh hijau, porselen, dan giok', 'Rempah (cengkih, pala), beras, kayu cendana, dan kain', 'Minyak bumi, karet, batu bara, dan timah', 'Gandum, zaitun, wol, dan kurma'],
        answer: 1,
        explanation:
          'Komoditas ekspor Majapahit yang tercatat dalam modul adalah rempah (cengkih, pala), beras, kayu cendana, dan kain.',
        source: 'Modul, hlm. 5',
      },
      {
        prompt: 'Mata uang koin tembaga/perunggu yang digunakan pada masa Majapahit disebut...',
        choices: ['Dinar', 'Dirham', 'Rupiah', 'Gobog'],
        answer: 3,
        explanation:
          'Mata uang Majapahit terdiri dari koin tembaga/perunggu (gobog), emas (masa), dan perak (kupang).',
        source: 'Modul, hlm. 5',
      },
      {
        prompt: 'Penerjemah dalam pelayaran Laksamana Cheng Ho yang menulis catatan Ying-yai Sheng-lan (1433) adalah...',
        choices: ['Ma Huan', 'Tomé Pires', 'Ibn Battuta', 'Marco Polo'],
        answer: 0,
        explanation:
          'Ma Huan mengunjungi Jawa pada 1413 bersama Laksamana Cheng Ho dan menulis Ying-yai Sheng-lan (1433) sebagai sumber ekonomi Majapahit.',
        source: 'Modul, hlm. 5',
      },
    ],
  },
  brantas: {
    id: 'brantas',
    title: 'Misi 3: Kehidupan Masyarakat',
    subtitle: 'Lembah Brantas',
    intro: 'Pelajari kehidupan masyarakat Majapahit: pertanian, agama, dan sastra.',
    badge: 'Pengelola Dawuhan',
    questions: [
      { prompt: 'Apa fungsi dawuhan di lembah Brantas?', choices: ['Benteng pertahanan', 'Irigasi untuk produksi padi', 'Tempat mencetak koin', 'Dermaga kapal asing'], answer: 1, explanation: 'Sistem irigasi (dawuhan) mendukung produksi padi skala besar.', source: 'Modul, hlm. 5' },
      { prompt: 'Agama yang berkembang pada masa Majapahit adalah...', choices: ['Hindu dan Buddha', 'Hindu saja', 'Buddha saja', 'Konghucu dan Buddha'], answer: 0, explanation: 'Hindu dan Buddha berkembang serta memengaruhi masyarakat dan lingkungan kerajaan.', source: 'Modul, hlm. 6' },
      { prompt: 'Siapa penulis Nagarakretagama?', choices: ['Mpu Tantular', 'Ma Huan', 'Mpu Prapanca', 'Gajah Mada'], answer: 2, explanation: 'Nagarakretagama ditulis Mpu Prapanca dan menggambarkan masa Hayam Wuruk.', source: 'Modul, hlm. 6' },
      { prompt: 'Semboyan Bhinneka Tunggal Ika terdapat dalam...', choices: ['Pararaton', 'Serat Kanda', 'Suma Oriental', 'Kakawin Sutasoma'], answer: 3, explanation: 'Sutasoma karya Mpu Tantular mengajarkan toleransi Hindu-Siwa dan Buddha-Mahayana.', source: 'Modul, hlm. 6' },
    ],
  },
  bejijong: {
    id: 'bejijong',
    title: 'Misi 4: Kemunduran dan Warisan',
    subtitle: 'Desa Bejijong',
    intro: 'Telusuri sebab kemunduran Majapahit dan warisannya yang masih dirawat.',
    badge: 'Penjaga Warisan',
    questions: [
      { prompt: 'Perang Paregreg (1404–1406 M) terjadi antara...', choices: ['Raden Wijaya dan Jayakatwang', 'Demak dan Portugis', 'Wikramawardhana dan Bhre Wirabhumi', 'Gajah Mada dan Hayam Wuruk'], answer: 2, explanation: 'Perang saudara antara Istana Barat dan Istana Timur.', source: 'Modul, hlm. 8' },
      { prompt: 'Faktor eksternal kemunduran Majapahit adalah...', choices: ['Bangkitnya pusat perdagangan Islam di pesisir', 'Perang saudara di istana', 'Wafatnya Gajah Mada', 'Krisis suksesi'], answer: 0, explanation: 'Pusat perdagangan Islam di pantai utara Jawa tumbuh, dan jalur dagang bergeser ke Selat Malaka.', source: 'Modul, hlm. 8' },
      { prompt: 'Candrasengkala “sirna ilang kertaning bumi” menunjuk tahun...', choices: ['1293 M', '1478 M', '1350 M', '1389 M'], answer: 1, explanation: 'Sengkala itu berarti 1400 Saka atau 1478 M. Sumber lain menyebut sekitar 1527 M.', source: 'Modul, hlm. 7' },
      { prompt: 'Kampung Majapahit di Bejijong pada masa kini merupakan...', choices: ['Ibu kota kerajaan yang masih aktif', 'Pelabuhan ekspor', 'Lokasi asli Perang Paregreg', 'Bentuk pelestarian warisan sejarah'], answer: 3, explanation: 'Warga terlibat lewat wisata, kerajinan, dan pengenalan budaya.', source: 'Modul, hlm. 7' },
    ],
  },
};