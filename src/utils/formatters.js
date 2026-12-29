/**
 * Utilities for formatting numbers, currency, and dates consistently across MonGet.
 */
import { getCycleYearMonthForDate } from './period';
import { colors } from '../theme/colors';

/**
 * Formats a number or numeric string to Indonesian Rupiah.
 * @param {number|string} amount - The amount to format.
 * @param {boolean} [withPrefix=true] - Whether to prepend "Rp ".
 * @returns {string} Formatted string, e.g. "Rp 50.000" or "50.000".
 */
export const formatRupiah = (amount, withPrefix = true) => {
  if (amount === undefined || amount === null || amount === '') return withPrefix ? 'Rp 0' : '0';
  
  const num = Number(amount);
  const isNegative = !isNaN(num) && num < 0;

  const rawStr = String(Math.abs(num || 0)).replace(/[^0-9]/g, '');
  if (!rawStr || rawStr === '0') return withPrefix ? 'Rp 0' : '0';

  const formatted = rawStr.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const prefix = isNegative ? '-Rp ' : 'Rp ';
  const noPrefix = isNegative ? `-${formatted}` : formatted;

  return withPrefix ? `${prefix}${formatted}` : noPrefix;
};

const COMPACT_UNITS = [
  { divisor: 1_000_000_000, suffix: 'M' },
  { divisor: 1_000_000, suffix: 'jt' },
  { divisor: 1_000, suffix: 'rb' },
];

/**
 * Formats amounts compactly for narrow summary strips (e.g. 200000 -> "200rb", 1500000 -> "1,5jt").
 */
export const formatCompactRupiah = (amount, withPrefix = false) => {
  const abs = Math.abs(Number(amount) || 0);
  const prefix = withPrefix ? 'Rp ' : '';
  if (abs === 0) return `${prefix}0`;

  for (let i = 0; i < COMPACT_UNITS.length; i++) {
    const { divisor, suffix } = COMPACT_UNITS[i];
    if (abs < divisor) continue;
    const scaled = abs / divisor;
    const rounded = scaled >= 100 ? Math.round(scaled) : Math.round(scaled * 10) / 10;
    if (rounded >= 1000 && i > 0) {
      return `${prefix}1${COMPACT_UNITS[i - 1].suffix}`;
    }
    return `${prefix}${String(rounded).replace('.', ',')}${suffix}`;
  }

  return `${prefix}${Math.round(abs)}`;
};

/**
 * Resolves unified cloud sync Ionicons name and tint color across Header & Transaction rows.
 */
export const getSyncStatusIcon = ({ isLoggedIn = false, isSynced = false } = {}) => {
  if (!isLoggedIn) {
    return { name: 'cloud-offline-outline', color: '#94A3B8' };
  }
  if (!isSynced) {
    return { name: 'cloud-upload-outline', color: '#D97706' };
  }
  return { name: 'cloud-done-outline', color: colors.primary };
};

/**
 * Parses a formatted currency string into a raw number.
 * @param {string} str - Formatted string (e.g. "Rp 50.000" or "-Rp 50.000").
 * @returns {number} Raw number, e.g. 50000 or -50000.
 */
export const parseRupiah = (str) => {
  if (!str) return 0;
  const isNegative = String(str).includes('-');
  const cleaned = String(str).replace(/[^0-9]/g, '');
  const val = Number(cleaned) || 0;
  return isNegative ? -val : val;
};

/**
 * Formats a percentage value.
 * @param {number} value - The percentage value (e.g. 60).
 * @returns {string} e.g. "60%".
 */
export const formatPercentage = (value) => {
  return `${Math.round(value)}%`;
};

export const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export const MONTH_SHORT_NAMES_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Ags',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export const MONTH_NAME_TO_NUMBER_ID = {
  januari: '01',
  februari: '02',
  maret: '03',
  april: '04',
  mei: '05',
  juni: '06',
  juli: '07',
  agustus: '08',
  september: '09',
  oktober: '10',
  november: '11',
  desember: '12',
};

/**
 * Formats raw numeric strings for controlled Rupiah TextInput fields (e.g. "1500000" -> "1.500.000").
 */
export const formatInputRupiah = (val, emptyFallback = '') => {
  if (val === null || val === undefined || val === '') return emptyFallback;
  if (emptyFallback === '0' && String(val) === '0') return '0';
  return String(val).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

/**
 * Formats a Date (or year/month index) as Indonesian month + year, e.g. "Oktober 2026".
 */
export const formatMonthYearID = (dateInput = new Date()) => {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '';
  return `${MONTH_NAMES_ID[date.getMonth()]} ${date.getFullYear()}`;
};

/**
 * Formats a date string as compact Indonesian day + short month, e.g. "20 Nov".
 */
export const formatShortDateID = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getDate()} ${MONTH_SHORT_NAMES_ID[d.getMonth()]}`;
};

/**
 * Extracts "YYYY-MM" safely from a transaction date string.
 */
export const extractYearMonth = (dateStr) => {
  if (typeof dateStr !== 'string') return null;
  const trimmed = dateStr.trim();
  if (/^\d{4}-\d{2}/.test(trimmed)) {
    return trimmed.slice(0, 7);
  }
  const d = new Date(trimmed);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

/**
 * Converts "2026-11" -> "November 2026".
 */
export const formatYearMonthLabelID = (yearMonth) => {
  if (!yearMonth || !/^\d{4}-\d{2}$/.test(yearMonth)) return yearMonth || '';
  const [year, monthStr] = yearMonth.split('-');
  const monthIdx = parseInt(monthStr, 10) - 1;
  const monthName = MONTH_NAMES_ID[monthIdx];
  return monthName ? `${monthName} ${year}` : yearMonth;
};

/**
 * Returns the latest cycle "YYYY-MM" found in transactions, falling back to the active cycle.
 */
export const getLatestYearMonth = (transactions = [], cycleStartDay = 1) => {
  let latest = null;
  if (Array.isArray(transactions)) {
    transactions.forEach((tx) => {
      const dateVal = tx?.date || tx?.rawTx?.date;
      if (!dateVal) return;
      const ym = getCycleYearMonthForDate(dateVal, cycleStartDay);
      if (ym && (!latest || ym > latest)) {
        latest = ym;
      }
    });
  }
  if (latest) return latest;
  return getCycleYearMonthForDate(new Date(), cycleStartDay);
};

/**
 * Summarizes transaction counts per cycle "YYYY-MM" and computes selectable year bounds
 * for the compact Year + 12-Month Grid picker.
 */
export const summarizeTransactionMonths = (transactions = [], cycleStartDay = 1) => {
  const monthCounts = {};
  const activeYM = getCycleYearMonthForDate(new Date(), cycleStartDay);
  const activeYear = parseInt(activeYM.slice(0, 4), 10);
  const currentYear = Math.max(new Date().getFullYear(), activeYear);

  let minTxYear = currentYear;
  let maxTxYear = currentYear;
  let hasTx = false;

  if (Array.isArray(transactions)) {
    transactions.forEach((tx) => {
      const dateVal = tx?.date || tx?.rawTx?.date;
      if (!dateVal) return;
      const ym = getCycleYearMonthForDate(dateVal, cycleStartDay);
      if (!ym) return;
      hasTx = true;
      monthCounts[ym] = (monthCounts[ym] || 0) + 1;
      const yearNum = parseInt(ym.slice(0, 4), 10);
      if (!Number.isNaN(yearNum)) {
        if (yearNum < minTxYear) minTxYear = yearNum;
        if (yearNum > maxTxYear) maxTxYear = yearNum;
      }
    });
  }

  return {
    monthCounts,
    minYear: hasTx ? Math.min(minTxYear, currentYear - 1) : currentYear - 1,
    maxYear: Math.max(maxTxYear, currentYear),
    totalCount: Array.isArray(transactions) ? transactions.length : 0,
  };
};
