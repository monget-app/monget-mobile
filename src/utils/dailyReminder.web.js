export const DAILY_REMINDER_ID = 'monget-daily-reminder';
export const DAILY_REMINDER_CHANNEL_ID = 'daily-reminder';

/**
 * Normalizes reminder hour (0..23) and minute (0..59).
 */
export function normalizeReminderTime(hour = 20, minute = 0) {
  const h = parseInt(String(hour ?? 20), 10);
  const m = parseInt(String(minute ?? 0), 10);
  const safeHour = Number.isNaN(h) ? 20 : ((h % 24) + 24) % 24;
  const safeMinute = Number.isNaN(m) ? 0 : ((m % 60) + 60) % 60;
  return { hour: safeHour, minute: safeMinute };
}

/**
 * Formats 24-hour time as 'HH:MM' in device local time.
 */
export function formatReminderTime(hour = 20, minute = 0) {
  const { hour: h, minute: m } = normalizeReminderTime(hour, minute);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Web no-op: local scheduled notifications are only active on Android/iOS.
 */
export function configureNotificationHandler() {}

/**
 * Web fallback: returns unsupported status without importing expo-notifications.
 */
export async function requestAndScheduleDailyReminder() {
  return { status: 'web_unsupported', scheduled: false };
}

/**
 * Web no-op.
 */
export async function cancelDailyReminder() {}
