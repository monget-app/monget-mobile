/**
 * Centralized Billing Cycle & Period Range utilities for MonGet.
 * All date bounds use local calendar constructors (`new Date(year, month, day)`)
 * to prevent UTC-to-WIB/WITA/WIT day-shift bugs.
 */

const MONTH_NAMES_ID = [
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

const MONTH_SHORT_NAMES_ID = [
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

/**
 * Normalizes cycleStartDay into an integer within 1..31 (default 1).
 */
export function normalizeCycleStartDay(day) {
  const num = parseInt(String(day ?? 1), 10);
  if (Number.isNaN(num) || num < 1) return 1;
  return Math.min(31, num);
}

/**
 * Mengembalikan tanggal yang sudah di-clamp ke akhir bulan jika bulan lebih pendek.
 * Contoh: clampDate(2026, 1, 31) -> 28 Feb 2026 (month 0-indexed: 0 = Jan, 1 = Feb)
 */
export function clampDate(year, month, targetDay) {
  const normalized = new Date(year, month, 1);
  const y = normalized.getFullYear();
  const m = normalized.getMonth();
  const lastDayOfMonth = new Date(y, m + 1, 0).getDate();
  return new Date(y, m, Math.min(targetDay, lastDayOfMonth), 0, 0, 0, 0);
}

/**
 * Format ke string SQLite 'YYYY-MM-DD' menggunakan waktu lokal (aman untuk WIB/WITA/WIT).
 */
export function toSQLDate(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Parses a local 'YYYY-MM-DD' string safely into local midnight Date without UTC shift.
 */
function parseLocalSQLDate(ymd) {
  if (!ymd || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return null;
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

/**
 * Extracts local calendar 'YYYY-MM-DD' from an ISO string, SQL date, or Date object.
 */
export function extractLocalSQLDate(dateInput) {
  if (!dateInput) return null;
  if (dateInput instanceof Date) {
    return Number.isNaN(dateInput.getTime()) ? null : toSQLDate(dateInput);
  }
  const trimmed = String(dateInput).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) return toSQLDate(parsed);
  return /^\d{4}-\d{2}-\d{2}/.test(trimmed) ? trimmed.slice(0, 10) : null;
}

/**
 * Alias for backward compatibility across callers.
 */
export const extractLocalYMD = extractLocalSQLDate;

/**
 * Shifts a "YYYY-MM" string by deltaMonths (e.g. ("2026-01", -1) -> "2025-12").
 */
export function shiftYearMonth(yearMonth, deltaMonths = 0) {
  if (!yearMonth || !/^\d{4}-\d{2}$/.test(yearMonth)) return yearMonth;
  const [y, m] = yearMonth.split('-').map(Number);
  const shifted = new Date(y, m - 1 + deltaMonths, 1);
  return `${shifted.getFullYear()}-${String(shifted.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * Computes period key ('YYYY-MM') from startDate/endDate under `cycleStartDay`.
 */
function resolveCycleYearMonth(startDate, endDate, safeDay) {
  const target = safeDay >= 16 ? endDate : startDate;
  return `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * Builds normalized period range payload from startDate & nextPeriodStart.
 */
function buildPeriodPayload(safeDay, startDate, nextPeriodStart, referenceDate = new Date()) {
  const endDate = new Date(
    nextPeriodStart.getFullYear(),
    nextPeriodStart.getMonth(),
    nextPeriodStart.getDate() - 1,
    23,
    59,
    59,
    999
  );
  const ref = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const endMid = new Date(
    endDate.getFullYear(),
    endDate.getMonth(),
    endDate.getDate()
  );
  const msPerDay = 1000 * 60 * 60 * 24;
  const totalDays = Math.max(
    1,
    Math.round((nextPeriodStart.getTime() - startDate.getTime()) / msPerDay)
  );
  const remainingDays = Math.max(
    1,
    Math.floor((endMid.getTime() - ref.getTime()) / msPerDay) + 1
  );

  const startSQL = toSQLDate(startDate);
  const endSQL = toSQLDate(endDate);
  const nextStartSQL = toSQLDate(nextPeriodStart);

  const compactSameMonth =
    startDate.getMonth() === endDate.getMonth() &&
    startDate.getFullYear() === endDate.getFullYear();
  const compactRangeLabel = compactSameMonth
    ? `${startDate.getDate()}–${endDate.getDate()} ${
        MONTH_SHORT_NAMES_ID[endDate.getMonth()]
      }`
    : formatDateRangeID(startDate, endDate, { includeYear: 'never' });

  return {
    cycleStartDay: safeDay,
    yearMonth: resolveCycleYearMonth(startDate, endDate, safeDay),
    startDate,
    endDate,
    nextPeriodStart,
    startSQL,
    endSQL,
    nextStartSQL,
    startYMD: startSQL,
    endYMD: endSQL,
    nextStartYMD: nextStartSQL,
    startISO: startDate.toISOString(),
    nextStartISO: nextPeriodStart.toISOString(),
    totalDays,
    remainingDays,
    isDefaultCycle: safeDay === 1,
    compactRangeLabel,
    shortRangeLabel: formatDateRangeID(startDate, endDate, { includeYear: 'never' }),
    rangeWithYearLabel: formatDateRangeID(startDate, endDate, { includeYear: 'always' }),
  };
}

/**
 * Hitung rentang periode aktif atau periode geser (offset = 0 sekarang, -1 sebelumnya, +1 berikutnya).
 */
export function getPeriodRange(
  cycleStartDay = 1,
  offset = 0,
  referenceDate = new Date()
) {
  const safeDay = normalizeCycleStartDay(cycleStartDay);
  const ref = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  // Tentukan bulan jangkar untuk periode berjalan
  const currentMonthStart = clampDate(ref.getFullYear(), ref.getMonth(), safeDay);
  const baseMonth = ref >= currentMonthStart ? ref.getMonth() : ref.getMonth() - 1;
  const anchorMonth = baseMonth + offset;

  const startDate = clampDate(ref.getFullYear(), anchorMonth, safeDay);
  const nextPeriodStart = clampDate(ref.getFullYear(), anchorMonth + 1, safeDay);

  return buildPeriodPayload(safeDay, startDate, nextPeriodStart, ref);
}

/**
 * Computes exact date range for an explicit cycle key ('YYYY-MM') under `cycleStartDay`.
 */
export function getPeriodRangeByYearMonth(yearMonth, cycleStartDay = 1) {
  const safeDay = normalizeCycleStartDay(cycleStartDay);
  const fallbackYM = getPeriodRange(safeDay, 0).yearMonth;
  const targetYM =
    yearMonth && /^\d{4}-\d{2}$/.test(yearMonth) ? yearMonth : fallbackYM;
  const [year, monthNum] = targetYM.split('-').map(Number);
  const monthIdx = monthNum - 1;

  const anchorMonth = safeDay >= 16 ? monthIdx - 1 : monthIdx;
  const startDate = clampDate(year, anchorMonth, safeDay);
  const nextPeriodStart = clampDate(year, anchorMonth + 1, safeDay);

  return buildPeriodPayload(safeDay, startDate, nextPeriodStart);
}

export const getCycleRangeForYearMonth = getPeriodRangeByYearMonth;

/**
 * Returns compact Indonesian range string (e.g. "27 Nov – 26 Des" or "27 Nov – 26 Des 2026").
 */
export function formatDateRangeID(startDate, endDate, { includeYear = 'auto' } = {}) {
  const startDay = startDate.getDate();
  const startMonth = MONTH_SHORT_NAMES_ID[startDate.getMonth()];
  const endDay = endDate.getDate();
  const endMonth = MONTH_SHORT_NAMES_ID[endDate.getMonth()];
  const sameYear = startDate.getFullYear() === endDate.getFullYear();

  const startPart =
    includeYear === 'always' && !sameYear
      ? `${startDay} ${startMonth} ${startDate.getFullYear()}`
      : `${startDay} ${startMonth}`;

  const showEndYear =
    includeYear === 'always' || (includeYear === 'auto' && !sameYear);
  const endPart = showEndYear
    ? `${endDay} ${endMonth} ${endDate.getFullYear()}`
    : `${endDay} ${endMonth}`;

  return `${startPart} – ${endPart}`;
}

/**
 * Label dinamis untuk UI (Beranda, Detail Budget, Riwayat, Analitik):
 * - Default (Tgl 1): "Desember 2026"
 * - Custom (mis. Tgl 27): "27 Nov – 26 Des" (atau "27 Des – 26 Jan 2027" jika lintas tahun)
 */
export function formatPeriodLabel(period, options = {}) {
  if (!period?.startDate || !period?.endDate) return '';
  if (period.isDefaultCycle) {
    const mName = MONTH_NAMES_ID[period.startDate.getMonth()];
    return `${mName} ${period.startDate.getFullYear()}`;
  }
  return formatDateRangeID(period.startDate, period.endDate, {
    includeYear: options.includeYear || 'auto',
  });
}

/**
 * Computes the period key ('YYYY-MM') containing `dateInput` under `cycleStartDay`.
 */
export function getCycleYearMonthForDate(dateInput = new Date(), cycleStartDay = 1) {
  let localRef = null;
  if (dateInput instanceof Date) {
    localRef = Number.isNaN(dateInput.getTime()) ? new Date() : dateInput;
  } else {
    const ymd = extractLocalSQLDate(dateInput);
    localRef = parseLocalSQLDate(ymd) || new Date();
  }
  return getPeriodRange(cycleStartDay, 0, localRef).yearMonth;
}

/**
 * Computes active cycle key, range, and remaining days (inclusive of today).
 */
export function getRemainingCycleDays(cycleStartDay = 1, now = new Date()) {
  const range = getPeriodRange(cycleStartDay, 0, now);
  return {
    activeYM: range.yearMonth,
    range,
    remainingDays: range.remainingDays,
  };
}
