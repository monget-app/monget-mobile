/**
 * Konstanta default kategori & nominal cepat untuk aplikasi MonGet.
 * Sesuai skema database: tidak ada kolom icon/emoji terpisah.
 * Jika ada emoji, disatukan langsung pada nama/label teks.
 */

export const EXPENSE_CATEGORIES = [
  { id: 'makan', label: 'Makan Siang' },
  { id: 'kopi', label: 'Kopi & Jajan' },
  { id: 'transport', label: 'Transport' },
  { id: 'belanja', label: 'Belanja Harian' },
  { id: 'tagihan', label: 'Tagihan & Utilitas' },
  { id: 'hiburan', label: 'Hiburan' },
  { id: 'kesehatan', label: 'Kesehatan' },
];

export const INCOME_CATEGORIES = [
  { id: 'gaji', label: 'Gaji Bulanan' },
  { id: 'freelance', label: 'Freelance / Side Job' },
  { id: 'bonus', label: 'Bonus / Hadiah' },
  { id: 'investasi', label: 'Investasi' },
  { id: 'lainnya', label: 'Pemasukan Lain' },
];

export const QUICK_INCREMENT_CHIPS = [
  { label: '+10k', val: 10000 },
  { label: '+20k', val: 20000 },
  { label: '+50k', val: 50000 },
  { label: '+100k', val: 100000 },
];

export const QUICK_INCREMENT_CHIPS_TRANSFER = [
  { label: '+50k', val: 50000 },
  { label: '+100k', val: 100000 },
  { label: '+250k', val: 250000 },
  { label: '+500k', val: 500000 },
];
