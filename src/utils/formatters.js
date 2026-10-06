/**
 * Utilities for formatting numbers, currency, and dates consistently across MonGet.
 */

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
