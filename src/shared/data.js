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