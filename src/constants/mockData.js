/**
 * Konstanta default kategori & nominal cepat untuk aplikasi MonGet.
 * Sesuai skema database: tidak ada kolom icon/emoji terpisah.
 * Jika ada emoji, disatukan langsung pada nama/label teks.
 */

export const EXPENSE_CATEGORIES = [
  { id: 'makan', label: '🍽️ Makan' },
  { id: 'transport', label: '🚗 Transport' },
  { id: 'internet', label: '📶 Internet' },
  { id: 'sewa', label: '🏠 Sewa' },
  { id: 'belanja', label: '🛒 Belanja' },
  { id: 'hadiah', label: '🎁 Hadiah' },
  { id: 'kesehatan', label: '💊 Kesehatan' },
  { id: 'lainnya', label: 'Lainnya' },
];

export const INCOME_CATEGORIES = [
  { id: 'gaji', label: '💼 Gaji' },
  { id: 'freelance', label: '💻 Freelance' },
  { id: 'pemberian', label: '🎁 Pemberian' },
  { id: 'investasi', label: '📈 Investasi' },
  { id: 'lainnya', label: 'Lainnya' },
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
