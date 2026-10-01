/**
 * Centralized mock data and constants for the MonGet application.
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
    icon: '🍔',
    title: 'Makan',
    amount: 1150000,
    progress: 68,
  },
  {
    id: 'transport',
    icon: '🚗',
    title: 'Transport',
    amount: 450000,
    progress: 42,
  },
];

export const DEFAULT_GOAL_ITEMS = [
  {
    id: 'rumah',
    icon: '🏠',
    title: 'DP Rumah Tangerang',
    percentage: 15,
    collectedAmount: 15000000,
    targetAmount: 100000000,
  },
  {
    id: 'nikah',
    icon: '💍',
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
    icon: '🍔',
    iconBg: 'bg-indigo-50/80',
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
    icon: '🎮',
    iconBg: 'bg-blue-50/80',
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
    icon: '🚢',
    iconBg: 'bg-blue-50/80',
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
    icon: '🏛️',
    iconBg: 'bg-emerald-100/90',
  },
];

export const ANALYTICS_CATEGORIES = [
  {
    id: 'transport',
    title: 'Transportasi',
    portion: '60%',
    percentage: 60,
    amount: 250000,
    iconName: 'bus-outline',
    iconColor: '#A855F7',
    iconBg: 'bg-purple-50',
    barColor: '#A855F7',
  },
  {
    id: 'hiburan',
    title: 'Hiburan',
    portion: '29%',
    percentage: 29,
    amount: 120000,
    iconName: 'game-controller-outline',
    iconColor: '#3B82F6',
    iconBg: 'bg-blue-50',
    barColor: '#3B82F6',
  },
  {
    id: 'kuliner',
    title: 'Makan & Minum',
    portion: '11%',
    percentage: 11,
    amount: 45000,
    iconName: 'fast-food-outline',
    iconColor: '#F97316',
    iconBg: 'bg-orange-50',
    barColor: '#F97316',
  },
];

export const EXPENSE_CATEGORIES = [
  { id: 'makan', label: 'Makan Siang', icon: '🍔' },
  { id: 'kopi', label: 'Kopi & Jajan', icon: '☕' },
  { id: 'transport', label: 'Transport', icon: '🚗' },
  { id: 'belanja', label: 'Belanja Harian', icon: '🛒' },
  { id: 'tagihan', label: 'Tagihan & Utilitas', icon: '💡' },
  { id: 'hiburan', label: 'Hiburan', icon: '🎮' },
  { id: 'kesehatan', label: 'Kesehatan', icon: '💊' },
];

export const INCOME_CATEGORIES = [
  { id: 'gaji', label: 'Gaji Bulanan', icon: '💼' },
  { id: 'freelance', label: 'Freelance / Side Job', icon: '💻' },
  { id: 'bonus', label: 'Bonus / Hadiah', icon: '🎁' },
  { id: 'investasi', label: 'Investasi', icon: '📈' },
  { id: 'lainnya', label: 'Pemasukan Lain', icon: '💵' },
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
  { id: 'bca', label: 'BCA Main', icon: '🏦' },
  { id: 'cash', label: 'Dompet Tunai', icon: '💵' },
  { id: 'gopay', label: 'GoPay / OVO', icon: '📱' },
  { id: 'jago', label: 'Bank Jago', icon: '💳' },
];

