import React from 'react';
import { TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../store';
import { useShallow } from 'zustand/react/shallow';
import { getSyncStatusIcon } from '../../utils';
import { CLOUD_SYNC_ENABLED } from '../../constants';
import { colors } from '../../theme/colors';

/**
 * Tombol Status Sinkronisasi Cloud di Header
 * Menampilkan ikon awan yang konsisten berdasarkan status login dan jumlah mutasi offline:
 * - Belum login: cloud-offline-outline (abu-abu)
 * - Sudah login & ada data belum dicadangkan: cloud-upload-outline (oranye/amber) + dot indikator
 * - Sudah login & semua data tersinkron: cloud-done-outline (hijau emerald)
 * - Sedang proses sync: ActivityIndicator
 */
const CloudSyncButtonContent = ({ onPress }) => {
  const { isLoggedIn, pendingSyncCount, pendingSyncStatus, riwayatTransaksi, isSyncing } =
    useAppStore(
      useShallow((state) => ({
        isLoggedIn: state.isLoggedIn,
        pendingSyncCount: state.pendingSyncCount,
        pendingSyncStatus: state.pendingSyncStatus,
        riwayatTransaksi: state.riwayatTransaksi,
        isSyncing: state.isSyncing,
      }))
    );

  const unsyncedCount =
    typeof pendingSyncCount === 'number' && pendingSyncCount >= 0
      ? pendingSyncCount
      : pendingSyncStatus?.total ??
        (Array.isArray(riwayatTransaksi)
          ? riwayatTransaksi.filter((t) => t.sync_status === 0 || t.is_synced === 0).length
          : 0);

  const { name: iconName, color: iconColor } = getSyncStatusIcon({
    isLoggedIn,
    isSynced: unsyncedCount === 0,
  });

  const syncA11yLabel = isSyncing
    ? 'Sedang menyinkronkan data'
    : !isLoggedIn
    ? 'Status sinkronisasi: mode offline, ketuk untuk pengaturan cloud'
    : unsyncedCount > 0
    ? `Status sinkronisasi: ${unsyncedCount} perubahan menunggu sinkronisasi`
    : 'Status sinkronisasi: semua data tersinkron';

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={syncA11yLabel}
      hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
      className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 items-center justify-center border border-slate-100 dark:border-slate-700 relative active:bg-slate-100 dark:active:bg-slate-700"
    >
      {isSyncing ? (
        <ActivityIndicator size="small" color={colors.brand} />
      ) : (
        <>
          <Ionicons name={iconName} size={22} color={iconColor} />
          {isLoggedIn && unsyncedCount > 0 && (
            <View className="w-2.5 h-2.5 rounded-full bg-amber-500 absolute top-1 right-1 border border-white" />
          )}
        </>
      )}
    </TouchableOpacity>
  );
};

export const CloudSyncButton = (props) => {
  if (!CLOUD_SYNC_ENABLED) return null;
  return <CloudSyncButtonContent {...props} />;
};

export default CloudSyncButton;
