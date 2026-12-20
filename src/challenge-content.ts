// Adapted from the supplied presentation “Dari Hutan Maja ke Layar”.
export const rounds = [
  { title: 'Arena Paregreg', icon: '⚑', description: 'Dua soal Perang Paregreg, masing-masing diikuti duel pixel dengan pola lawan yang berbeda.' },
  { title: 'Tebak Lokasi', icon: '◆', description: 'Cocokkan situs, pelabuhan, dan kawasan agraris dengan petunjuk peta.' },
  { title: 'Uji Wawasan', icon: '✦', description: 'Jawab soal tentang pendirian, kejayaan, sastra, dan toleransi.' },
] as const;

export const teamRoles = [
  { title: 'Petarung', task: 'Mengendalikan karakter di Arena Paregreg.' },
  { title: 'Navigator', task: 'Memasang penanda saat Tebak Lokasi.' },
  { title: 'Juru Jawab', task: 'Memilih jawaban yang disepakati kelompok.' },
  { title: 'Pemeriksa Bukti', task: 'Mencocokkan alasan dengan materi presentasi.' },
  { title: 'Pencatat', task: 'Merangkum alasan dan pembahasan kelompok.' },
] as const;

type Question = { prompt: string; choices: [string, string, string, string]; answer: number; explanation: string; source: string; duel?: 0 | 1 };
export const paregreg: Question[] = [
  {
    prompt: 'Mengapa Perang Paregreg melemahkan Majapahit dari dalam?',
    choices: ['Dawuhan membuat produksi padi meningkat.', 'Perebutan takhta memecah kekuatan kerajaan.', 'Perdagangan bergeser ke jalur lain.', 'Demak muncul sebagai kekuatan baru.'],
    answer: 1, explanation: 'Perebutan takhta menguras kekuatan militer dan kas kerajaan. Pergeseran jalur dagang dan bangkitnya Demak adalah faktor eksternal.', source: 'Slide 15 dan 18 · Paregreg', duel: 0,
  },
  {
    prompt: 'Pasangan tokoh dan istana mana yang tepat dalam Perang Paregreg (1404–1406 M)?',
    choices: ['Bhre Wirabhumi di Barat; Wikramawardhana di Timur.', 'Raden Wijaya di Barat; Jayakatwang di Timur.', 'Hayam Wuruk di Barat; Gajah Mada di Timur.', 'Wikramawardhana di Barat; Bhre Wirabhumi di Timur.'],
    answer: 3, explanation: 'Wikramawardhana, suami Kusumawardhani, dikaitkan dengan Istana Barat. Bhre Wirabhumi dikaitkan dengan Istana Timur.', source: 'Slide 15 · Ep 4: Runtuh', duel: 1,
  },
];

export const duelCount = paregreg.filter(question => question.duel !== undefined).length;

export const mapTiles = [
  { id: 'brantas', label: 'Kawasan Brantas' },
  { id: 'bajang', label: 'Gapura Bajang Ratu' },
  { id: 'tuban', label: 'Pelabuhan Tuban' },
] as const;
export type Tile = typeof mapTiles[number]['id'];
export const mapSlots = [
  { answer: 'tuban', clue: 'Pesisir · pelabuhan ekspor', x: 25, y: 25, explanation: 'Tuban termasuk jaringan pelabuhan bersama Trik, Ujung Galuh, Gresik, dan Canggu. Materi menyebut cengkih, pala, dan beras di antara barang ekspor.', source: 'Slide 14 · Ekonomi' },
  { answer: 'bajang', clue: 'Trowulan · paduraksa bata merah', x: 67, y: 55, explanation: 'Gapura Bajang Ratu adalah paduraksa bata merah yang menggunakan teknik gosok tanpa semen.', source: 'Slide 14 · Peninggalan' },
  { answer: 'brantas', clue: 'Lembah sungai · irigasi padi', x: 30, y: 82, explanation: 'Dawuhan di lembah Brantas dan Bengawan Solo mendukung produksi padi skala besar.', source: 'Slide 14 · Ekonomi' },
] as const;

export const quiz: Question[] = [
  {
    prompt: 'Urutan mana yang tepat dari runtuhnya Singasari hingga berdirinya Majapahit?',
    choices: ['Majapahit berdiri, lalu Jayakatwang meruntuhkan Singasari.', 'Jayanegara membuka Hutan Tarik sebelum Singasari runtuh.', 'Singasari runtuh; Arya Wiraraja membantu Raden Wijaya membuka Hutan Tarik; Raden Wijaya dinobatkan.', 'Gajah Mada diangkat menjadi mapatih; Raden Wijaya baru membuka Hutan Tarik.'],
    answer: 2, explanation: 'Singasari runtuh pada 1292. Raden Wijaya dibantu Arya Wiraraja membuka Hutan Tarik, lalu menjadi raja pertama Majapahit pada 1293.', source: 'Slide 5–7 · Ep 1: Lahir',
  },
  {
    prompt: 'Pernyataan mana yang tepat tentang Sumpah Palapa dan masa pemerintahan Hayam Wuruk?',
    choices: ['Ikrar itu diucapkan sekitar 1336 M, pada masa Tribhuwana; Hayam Wuruk memerintah 1350–1389 M.', 'Ikrar itu diucapkan pada 1293 M saat Hayam Wuruk mendirikan Majapahit.', 'Ikrar itu merupakan perjanjian dagang yang menutup semua pelabuhan.', 'Ikrar itu diucapkan setelah pemerintahan Hayam Wuruk berakhir.'],
    answer: 0, explanation: 'Ikrar Gajah Mada sekitar 1336 M jatuh pada masa Tribhuwana (1328–1350). Hayam Wuruk naik takhta pada 1350 dan bekerja sama dengan Gajah Mada dalam tata kelola kerajaan.', source: 'Slide 9–10 dan 13 · Kejayaan',
  },
  {
    prompt: 'Catatan pustaka mana yang tepat untuk menelusuri semboyan Bhinneka Tunggal Ika?',
    choices: ['Nagarakretagama karya Mpu Tantular.', 'Sutasoma karya Mpu Prapanca.', 'Nagarakretagama karya Mpu Prapanca.', 'Sutasoma karya Mpu Tantular.'],
    answer: 3, explanation: 'Sutasoma karya Mpu Tantular mengajarkan toleransi Hindu–Buddha. Nagarakretagama karya Mpu Prapanca mencatat tata kota Trowulan.', source: 'Slide 14 dan 18 · Sastra dan Toleransi',
  },
  {
    prompt: 'Apa contoh diplomasi luar negeri Majapahit yang ditampilkan pada slide Sumpah Palapa?',
    choices: ['Memindahkan pusat pemerintahan ke Malaka.', 'Menjalin persahabatan dengan Siam dan Champa.', 'Menunjuk Malaka sebagai pusat irigasi.', 'Mendirikan Kesultanan Demak.'],
    answer: 1, explanation: 'Siam dan Champa disebut memiliki hubungan diplomatik erat, sementara Tiongkok disebut dalam konteks perdagangan laut aktif.', source: 'Slide 13 · Sumpah Palapa & Jaringan Pengaruh',
  },
  {
    prompt: 'Apa tugas Bhattara Saptaprabhu dalam pemerintahan Majapahit?',
    choices: ['Mengatur irigasi di lembah sungai.', 'Memimpin seluruh pelabuhan di pantai utara Jawa.', 'Memberi pertimbangan kepada raja sebagai dewan kerabat dekat.', 'Menggantikan tiga menteri senior dalam pelaksanaan pemerintahan.'],
    answer: 2, explanation: 'Bagan pada presentasi menempatkan Bhattara Saptaprabhu sebagai dewan pertimbangan yang beranggotakan kerabat raja.', source: 'Slide 12 · Struktur Pemerintahan',
  },
  {
    prompt: 'Bagaimana menyikapi 1478 M dan sekitar 1527 M dalam pembahasan akhir Majapahit?',
    choices: ['Bandingkan asal sumber dan peristiwa yang dirujuk tiap tanggal.', 'Anggap keduanya tanggal yang sama karena berasal dari masa yang berdekatan.', 'Pilih 1478 M tanpa memeriksa konteksnya.', 'Pilih sekitar 1527 M karena tanggal yang lebih akhir pasti lebih akurat.'],
    answer: 0, explanation: 'Materi mengaitkan 1478 M dengan serangan internal Girindrawardhana terhadap Bhre Kertabhumi, dan sekitar 1527 M dengan penaklukan sisa kekuasaan penerus oleh Demak. Ini dua peristiwa berbeda.', source: 'Slide 16–18 · Kritik sumber',
  },
];
