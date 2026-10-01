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
  
  const num = typeof amount === 'number' ? amount : Number(String(amount).replace(/[^0-9-]/g, ''));
  if (isNaN(num)) return withPrefix ? 'Rp 0' : '0';

  const formatted = num.toLocaleString('id-ID');
  return withPrefix ? `Rp ${formatted}` : formatted;
};

/**
 * Parses a formatted currency string into a raw number.
 * @param {string} str - Formatted string (e.g. "Rp 50.000").
 * @returns {number} Raw number, e.g. 50000.
 */
export const parseRupiah = (str) => {
  if (!str) return 0;
  const cleaned = String(str).replace(/[^0-9]/g, '');
  return Number(cleaned) || 0;
};

/**
 * Formats a percentage value.
 * @param {number} value - The percentage value (e.g. 60).
 * @returns {string} e.g. "60%".
 */
export const formatPercentage = (value) => {
  return `${Math.round(value)}%`;
};
