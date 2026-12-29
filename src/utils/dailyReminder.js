import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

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
 * Configures foreground notification behavior once on app startup.
 */
export function configureNotificationHandler() {
  if (Platform.OS === 'web') return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/**
 * Requests OS notification permission and schedules the daily local reminder.
 * Returns { status: 'granted' | 'denied' | 'web_unsupported', scheduled: boolean }.
 */
export async function requestAndScheduleDailyReminder(hour = 20, minute = 0) {
  if (Platform.OS === 'web') {
    return { status: 'web_unsupported', scheduled: false };
  }

  const { hour: safeHour, minute: safeMinute } = normalizeReminderTime(hour, minute);

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    return { status: 'denied', scheduled: false };
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(DAILY_REMINDER_CHANNEL_ID, {
      name: 'Pengingat Harian',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  await Notifications.cancelScheduledNotificationAsync(DAILY_REMINDER_ID).catch(() => {});

  await Notifications.scheduleNotificationAsync({
    identifier: DAILY_REMINDER_ID,
    content: {
      title: 'Waktunya catat pengeluaran hari ini',
      body: 'Luangkan 10 detik agar saldo & budgetmu tetap akurat.',
      sound: 'default',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: safeHour,
      minute: safeMinute,
      ...(Platform.OS === 'android' ? { channelId: DAILY_REMINDER_CHANNEL_ID } : {}),
    },
  });

  return { status: 'granted', scheduled: true };
}

/**
 * Cancels the scheduled daily local reminder if present.
 */
export async function cancelDailyReminder() {
  if (Platform.OS === 'web') return;
  await Notifications.cancelScheduledNotificationAsync(DAILY_REMINDER_ID).catch(() => {});
}
