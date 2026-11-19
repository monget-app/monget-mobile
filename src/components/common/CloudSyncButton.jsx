import React from 'react';
import { TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../store';

/**
 * Tombol Status Sinkronisasi Cloud di Header
 * Menampilkan ikon awan yang konsisten berdasarkan status login dan jumlah mutasi offline:
 * - Belum login: cloud-offline-outline (abu-abu)
 * - Sudah login & ada data belum dicadangkan: cloud-upload-outline (oranye/amber) + dot indikator
 * - Sudah login & semua data tersinkron: cloud-done-outline (hijau emerald)
 * - Sedang proses sync: ActivityIndicator
 */
export const CloudSyncButton = ({ onPress }) => {
  const { isLoggedIn, pendingSyncCount, pendingSyncStatus, riwayatTransaksi, isSyncing } = useAppStore();

  const unsyncedCount =
    typeof pendingSyncCount === 'number' && pendingSyncCount >= 0
      ? pendingSyncCount
      : pendingSyncStatus?.total ??
        (Array.isArray(riwayatTransaksi)
          ? riwayatTransaksi.filter((t) => t.sync_status === 0 || t.is_synced === 0).length
          : 0);

  let iconName = 'cloud-offline-outline';
  let iconColor = '#94A3B8'; // Slate 400 saat belum login / offline

  if (isLoggedIn) {
    if (unsyncedCount > 0) {
      iconName = 'cloud-upload-outline';
      iconColor = '#D97706'; // Amber 600 jika ada mutasi menunggu sync
    } else {
      iconName = 'cloud-done-outline';
      iconColor = '#059669'; // Emerald 600 jika semua beres tersinkron
    }
  }

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      className="w-10 h-10 rounded-full bg-slate-50 items-center justify-center border border-slate-100 relative active:bg-slate-100"
    >
      {isSyncing ? (
        <ActivityIndicator size="small" color="#006A4E" />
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

export default CloudSyncButton;
