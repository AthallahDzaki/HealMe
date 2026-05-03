export const diseaseSections = [
  {
    id: 'respirasi',
    title: 'Respirasi',
    data: [
      {
        id: 'd1',
        name: 'Flu',
        symptoms: 'Demam ringan, hidung tersumbat, nyeri tenggorokan',
        care: 'Istirahat, minum air hangat, konsumsi makanan bergizi',
        warning: 'Ke dokter jika demam lebih dari 3 hari atau sesak napas',
        urgent: false,
      },
      {
        id: 'd2',
        name: 'Batuk Pilek',
        symptoms: 'Batuk, pilek, tenggorokan gatal',
        care: 'Perbanyak cairan, gunakan humidifier, hindari asap rokok',
        warning: 'Ke dokter jika batuk berdahak darah atau lebih dari 2 minggu',
        urgent: true,
      },
    ],
  },
  {
    id: 'pencernaan',
    title: 'Pencernaan',
    data: [
      {
        id: 'd3',
        name: 'Diare Ringan',
        symptoms: 'BAB cair lebih sering, perut mulas',
        care: 'Oralit, makanan lunak, hindari makanan pedas dan berlemak',
        warning: 'Ke dokter jika ada darah pada feses atau dehidrasi berat',
        urgent: true,
      },
      {
        id: 'd4',
        name: 'Maag',
        symptoms: 'Perih ulu hati, mual, kembung',
        care: 'Makan porsi kecil tapi sering, hindari kopi dan makanan asam',
        warning: 'Ke dokter jika nyeri dada berat atau muntah berulang',
        urgent: false,
      },
    ],
  },
  {
    id: 'umum',
    title: 'Keluhan Umum',
    data: [
      {
        id: 'd5',
        name: 'Sakit Kepala Tegang',
        symptoms: 'Kepala terasa berat, leher kaku, mudah lelah',
        care: 'Istirahat, kompres hangat, peregangan ringan',
        warning: 'Ke dokter jika sakit kepala mendadak sangat hebat',
        urgent: true,
      },
      {
        id: 'd6',
        name: 'Nyeri Otot Ringan',
        symptoms: 'Nyeri pada area otot setelah aktivitas',
        care: 'Kompres dingin atau hangat, peregangan, tidur cukup',
        warning: 'Ke dokter jika nyeri disertai bengkak berat atau demam tinggi',
        urgent: false,
      },
    ],
  },
];

export const quickActions = [
  { id: 'qa-1', title: 'Demam', emoji: 'D' },
  { id: 'qa-2', title: 'Batuk', emoji: 'B' },
  { id: 'qa-3', title: 'Diare', emoji: 'R' },
  { id: 'qa-4', title: 'Sakit Kepala', emoji: 'K' },
];

export const navItems = [
  {
    key: 'healme',
    label: 'Direktori Penyakit',
    shortLabel: 'Direktori',
    badge: '01',
  },
  {
    key: 'tips',
    label: 'Tips Kesehatan',
    shortLabel: 'Tips',
    badge: '02',
  },
  {
    key: 'profile',
    label: 'Profil Saya',
    shortLabel: 'Profil',
    badge: '03',
  },
];

export const healthTipsHighlight = {
  label: 'FOKUS HARI INI',
  title: 'Konsisten lebih penting dari sempurna',
  body: 'Pilih satu kebiasaan kecil yang realistis, lalu ulangi setiap hari sampai terasa alami.',
};

export const healthTips = [
  {
    id: 'tip-1',
    category: 'Hidrasi',
    title: 'Mulai hari dengan air putih',
    detail: 'Minum 1-2 gelas air putih setelah bangun tidur untuk menjaga metabolisme.',
  },
  {
    id: 'tip-2',
    category: 'Nutrisi',
    title: 'Isi piring dengan warna beragam',
    detail: 'Tambahkan sayur hijau, protein, dan karbohidrat kompleks agar energi lebih stabil.',
  },
  {
    id: 'tip-3',
    category: 'Aktivitas',
    title: 'Gerak ringan tiap 60 menit',
    detail: 'Lakukan peregangan 2-3 menit untuk mengurangi tegang otot saat banyak duduk.',
  },
  {
    id: 'tip-4',
    category: 'Tidur',
    title: 'Matikan layar sebelum tidur',
    detail: 'Kurangi paparan cahaya biru 30 menit sebelum tidur agar kualitas istirahat membaik.',
  },
  {
    id: 'tip-5',
    category: 'Mental',
    title: 'Gunakan teknik napas 4-4-4',
    detail: 'Tarik napas 4 detik, tahan 4 detik, hembuskan 4 detik selama 5 putaran.',
  },
];

export const profileIdentity = {
  initials: 'AD',
  name: 'Athallah Dzaki',
  city: 'Malang, Indonesia',
  registeredAt: 'Terdaftar sejak Januari 2025',
};

export const profileTargets = [
  { id: 'target-water', label: 'Air Harian', value: '6', unit: 'gelas', hint: 'Target 8 gelas' },
  { id: 'target-sleep', label: 'Tidur', value: '7', unit: 'jam', hint: 'Stabil minggu ini' },
];

export const profileNotificationOptions = [
  {
    id: 'dailyReminder',
    title: 'Pengingat minum obat',
    subtitle: 'Pengingat setiap hari pukul 20.00',
    defaultValue: true,
  },
  {
    id: 'emergencyAlert',
    title: 'Peringatan gejala darurat',
    subtitle: 'Munculkan alert untuk gejala risiko tinggi',
    defaultValue: true,
  },
  {
    id: 'weeklySummary',
    title: 'Ringkasan mingguan',
    subtitle: 'Laporan aktivitas setiap hari Minggu',
    defaultValue: false,
  },
];