import React, { useMemo } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useAppStore } from '../../store';
import { useShallow } from 'zustand/react/shallow';
import { computeNotifications } from '../../utils';
import { NOTIFICATIONS_INBOX_ENABLED } from '../../constants';

/**
 * Tombol Lonceng Notifikasi dengan Dot Merah Real-time
 * Dot merah otomatis menyala jika ada notifikasi belum dibaca.
 */
const NotificationBellButtonContent = ({ onPress }) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const {
    daftarBudget,
    isLoggedIn,
    pendingSyncCount,
    pendingSyncStatus,
    riwayatTransaksi,
    preferences,
    readNotificationIds,
  } = useAppStore(
    useShallow((state) => ({
      daftarBudget: state.daftarBudget,
      isLoggedIn: state.isLoggedIn,
      pendingSyncCount: state.pendingSyncCount,
      pendingSyncStatus: state.pendingSyncStatus,
      riwayatTransaksi: state.riwayatTransaksi,
      preferences: state.preferences,
      readNotificationIds: state.readNotificationIds,
    }))
  );

  const cycleStartDay = preferences?.cycleStartDay ?? 1;

  const unsyncedCount =
    typeof pendingSyncCount === 'number' && pendingSyncCount >= 0
      ? pendingSyncCount
      : pendingSyncStatus?.total ??
        (Array.isArray(riwayatTransaksi)
          ? riwayatTransaksi.filter((t) => t.sync_status === 0 || t.is_synced === 0).length
          : 0);

  const hasUnread = useMemo(() => {
    const notifs = computeNotifications({
      daftarBudget,
      isLoggedIn,
      unsyncedCount,
      readIds: readNotificationIds || [],
      cycleStartDay,
    });
    return notifs.some((n) => !n.isRead);
  }, [daftarBudget, isLoggedIn, unsyncedCount, readNotificationIds, cycleStartDay]);

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        hasUnread ? 'Notifikasi, ada pesan belum dibaca' : 'Notifikasi'
      }
      hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
      className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 items-center justify-center border border-slate-100 dark:border-slate-700 relative active:bg-slate-100 dark:active:bg-slate-700"
    >
      <Ionicons name="notifications-outline" size={21} color={isDark ? '#E2E8F0' : '#0F172A'} />
      {hasUnread && (
        <View className="w-2.5 h-2.5 rounded-full bg-rose-500 absolute top-1.5 right-1.5 border border-white dark:border-slate-800" />
      )}
    </TouchableOpacity>
  );
};

export const NotificationBellButton = (props) => {
  if (!NOTIFICATIONS_INBOX_ENABLED) return null;
  return <NotificationBellButtonContent {...props} />;
};

export default NotificationBellButton;
