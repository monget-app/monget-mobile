import { colors } from '../theme/colors';
/**
 * Centralized mock data and constants for the MonGet application.
 * Sesuai skema database: tidak ada kolom icon/emoji terpisah.
 * Jika ada emoji, disatukan langsung pada nama/label teks.
 */

export const INITIAL_BALANCE = 3250000;

export const DEFAULT_WALLETS = [
  { id: 'semua', label: 'Semua' },
  { id: 'utama', label: 'Dompet Utama' },
  { id: 'portofolio', label: 'Portofolio' },
];

export const DEFAULT_BUDGET_ITEMS = [
  {
    id: 'makan',
    title: 'Makan',
    amount: 1150000,
    progress: 68,
  },
  {
    id: 'transport',
    title: 'Transport',
    amount: 450000,
    progress: 42,
  },
];

export const DEFAULT_GOAL_ITEMS = [
  {
    id: 'rumah',
    title: 'DP Rumah Tangerang',
    percentage: 15,
    collectedAmount: 15000000,
    targetAmount: 100000000,
  },
  {
    id: 'nikah',
    title: 'Dana Nikah 2036',
    percentage: 5,
    collectedAmount: 5000000,
    targetAmount: 100000000,
  },
];

export const DEFAULT_TRANSACTIONS = [
  {
    id: 'tx-1',
    dateGroup: 'today',
    dateGroupLabel: 'HARI INI',
    dateGroupSub: '30 Sep 2026',
    title: 'Jajan Lawson',
    category: 'Makan & Minum',
    amount: -45000,
    isExpense: true,
    isSynced: false,
  },
  {
    id: 'tx-2',
    dateGroup: 'today',
    dateGroupLabel: 'HARI INI',
    dateGroupSub: '30 Sep 2026',
    title: 'Top Up Steam',
    category: 'Hiburan',
    amount: -120000,
    isExpense: true,
    isSynced: true,
  },
  {
    id: 'tx-3',
    dateGroup: '28-sep',
    dateGroupLabel: '28 SEPTEMBER 2026',
    dateGroupSub: 'Senin',
    title: 'Tiket Feri Bakauheni',
    category: 'Transportasi',
    amount: -250000,
    isExpense: true,
    isSynced: true,
  },
  {
    id: 'tx-4',
    dateGroup: '28-sep',
    dateGroupLabel: '28 SEPTEMBER 2026',
    dateGroupSub: 'Senin',
    title: 'Gaji Bulanan',
    category: 'Pemasukan Tetap',
    amount: 8500000,
    isExpense: false,
    isSynced: true,
  },
];

export const ANALYTICS_CATEGORIES = [
  {
    id: 'transport',
    title: 'Transport',
    portion: '60%',
    percentage: 60,
    amount: 250000,
    barColor: colors.primary,
  },
  {
    id: 'hiburan',
    title: 'Hiburan',
    portion: '29%',
    percentage: 29,
    amount: 120000,
    barColor: '#D97706',
  },
  {
    id: 'makan',
    title: 'Makan',
    portion: '11%',
    percentage: 11,
    amount: 45000,
    barColor: '#4F46E5',
  },
];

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

export const DEFAULT_TRANSFER_WALLETS = [
  { id: 'bca', label: 'BCA Main' },
  { id: 'cash', label: 'Dompet Tunai' },
  { id: 'gopay', label: 'GoPay / OVO' },
  { id: 'jago', label: 'Bank Jago' },
];
