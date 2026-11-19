import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../store';

const SYNC_OPTIONS = [
  {
    id: 'auto',
    label: 'Instan (Real-time)',
    desc: 'Sinkron otomatis setiap ada perubahan data & internet',
    icon: 'flash-outline',
  },
  {
    id: 'daily',
    label: 'Harian',
    desc: 'Sinkron otomatis 1x sehari di latar belakang',
    icon: 'today-outline',
  },
  {
    id: 'weekly',
    label: 'Mingguan',
    desc: 'Sinkron otomatis setiap 7 hari sekali',
    icon: 'calendar-outline',
  },
  {
    id: 'manual',
    label: 'Nonaktif (Manual)',
    desc: 'Hanya sinkron saat tombol "Sync Sekarang" ditekan',
    icon: 'hand-left-outline',
  },
];

export const SyncSettingsModal = ({ visible, onClose }) => {
  const {
    isLoggedIn,
    syncFrequency,
    lastSyncTime,
    isSyncing,
    pendingSyncCount,
    pendingSyncStatus,
    riwayatTransaksi,
    loginUser,
    logoutUser,
    setSyncFrequency,
    triggerSync,
  } = useAppStore();

  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Hitung jumlah mutasi gabungan yang belum tersinkron (Opsi B: Perubahan Data)
  const unsyncedCount =
    typeof pendingSyncCount === 'number' && pendingSyncCount >= 0
      ? pendingSyncCount
      : pendingSyncStatus?.total ??
        (Array.isArray(riwayatTransaksi)
          ? riwayatTransaksi.filter((t) => t.sync_status === 0 || t.is_synced === 0).length
          : 0);

  const statusLabel = pendingSyncStatus?.labelText || (
    unsyncedCount > 0
      ? `${unsyncedCount} Perubahan Belum Disinkron`
      : 'Semua Data Aman Tersimpan'
  );

  const handleQuickLogin = async () => {
    try {
      setIsLoggingIn(true);
      await loginUser({
        id: 'usr_sat_set',
        name: 'Si Paling Hemat',
        email: 'palinghemat@monget.app',
      });
      Alert.alert(
        'Berhasil Masuk',
        'Akun terhubung! Seluruh transaksi lokalmu sedang dicadangkan ke Cloud MonGet.'
      );
    } catch {
      Alert.alert('Gagal Masuk', 'Terjadi kendala saat menghubungkan akun.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSyncNow = async () => {
    if (!isLoggedIn) {
      handleQuickLogin();
      return;
    }
    const success = await triggerSync();
    if (success) {
      Alert.alert(
        'Sinkronisasi Sukses',
        'Seluruh catatan transaksi telah aman tercadangkan ke server cloud MonGet!'
      );
    } else {
      Alert.alert('Gagal Sinkron', 'Periksa koneksi internetmu lalu coba lagi.');
    }
  };

  const handleConfirmLogout = () => {
    Alert.alert(
      'Keluar Akun?',
      'Catatan keuangan lokal di HP ini tetap aman, namun pencadangan cloud otomatis akan dinonaktifkan.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Keluar',
          style: 'destructive',
          onPress: () => logoutUser(),
        },
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1 bg-slate-900/50 justify-end">
          <TouchableWithoutFeedback>
            <View className="bg-white rounded-t-[32px] px-5 pt-3 pb-8 shadow-2xl max-h-[90%]">
              {/* Drag Handle Bar */}
              <View className="w-12 h-1.5 bg-slate-200 rounded-full self-center mb-3" />

              {/* Header Modal */}
              <View className="flex-row items-center justify-between pb-2">
                <Text className="text-[18px] font-outfit-bold font-bold text-slate-900">
                  Pengaturan Sinkronisasi
                </Text>
                <TouchableOpacity
                  onPress={onClose}
                  hitSlop={8}
                  className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
                >
                  <Text className="text-slate-500 font-bold text-sm">✕</Text>
                </TouchableOpacity>
              </View>

              <Text className="text-[12px] font-outfit text-slate-400 mb-4 leading-relaxed">
                Amankan data keuanganmu ke server cloud agar tidak hilang saat ganti perangkat.
              </Text>

              <ScrollView showsVerticalScrollIndicator={false} className="mb-2">
                {/* Kartu Status Saat Ini */}
                <View className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 mb-4">
                  <View className="flex-row items-center justify-between">
                    <View className="flex-1 mr-3">
                      <Text className="text-[11px] font-outfit text-slate-400 font-medium uppercase tracking-wider">
                        Status Cloud
                      </Text>
                      <Text className="font-outfit-bold text-[14px] font-bold text-slate-900 mt-0.5">
                        {!isLoggedIn ? 'Pengguna Lokal (Offline)' : statusLabel}
                      </Text>
                      {isLoggedIn && unsyncedCount > 0 && !pendingSyncStatus?.isOnlyTransactions && (
                        <Text className="text-[10.5px] font-outfit text-amber-600 mt-0.5">
                          Termasuk perubahan dompet & kategori
                        </Text>
                      )}
                      {isLoggedIn && Boolean(lastSyncTime) && (
                        <Text className="text-[10px] font-outfit text-slate-400 mt-0.5">
                          Terakhir dicadangkan: {lastSyncTime}
                        </Text>
                      )}
                      {isLoggedIn && (
                        <Text className="text-[10.5px] font-outfit text-slate-500 mt-1">
                          {syncFrequency === 'manual'
                            ? 'Mode Nonaktif: Hanya sinkron saat tombol "Sync Sekarang" ditekan.'
                            : syncFrequency === 'daily'
                            ? 'Mode Harian: Sinkron otomatis 1x sehari di latar belakang.'
                            : syncFrequency === 'weekly'
                            ? 'Mode Mingguan: Sinkron otomatis setiap 7 hari sekali.'
                            : 'Mode Instan: Sinkron otomatis setiap ada perubahan data & internet.'}
                        </Text>
                      )}
                    </View>

                    {/* Tombol Sync Sekarang */}
                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={handleSyncNow}
                      disabled={isSyncing || isLoggingIn}
                      className="bg-[#006A4E] px-4 py-2.5 rounded-full flex-row items-center shadow-xs active:opacity-90"
                    >
                      {isSyncing || isLoggingIn ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <Text className="text-white font-outfit-bold text-[12px] font-bold">
                          {!isLoggedIn ? 'Login & Sync' : 'Sync Sekarang'}
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Section Header: Jadwal Sinkronisasi */}
                <Text className="text-[11px] font-outfit-bold font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                  JADWAL SINKRONISASI
                </Text>

                {/* Pilihan Frekuensi (Radio List) */}
                <View className="gap-y-2 mb-4">
                  {SYNC_OPTIONS.map((item) => {
                    const isActive = syncFrequency === item.id;
                    return (
                      <TouchableOpacity
                        key={item.id}
                        activeOpacity={0.7}
                        onPress={() => setSyncFrequency(item.id)}
                        className={`p-3.5 rounded-2xl border flex-row items-center justify-between ${
                          isActive
                            ? 'bg-emerald-50/50 border-[#006A4E]'
                            : 'bg-slate-50 border-slate-200/80 active:bg-slate-100'
                        }`}
                      >
                        <View className="flex-row items-center flex-1 mr-3">
                          {/* Radio Circle */}
                          <View
                            className={`w-5 h-5 rounded-full border items-center justify-center mr-3 ${
                              isActive
                                ? 'border-[#006A4E] bg-[#006A4E]'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {isActive && (
                              <View className="w-2 h-2 rounded-full bg-white" />
                            )}
                          </View>

                          <View className="flex-1">
                            <Text
                              className={`text-[13px] font-outfit-bold font-bold ${
                                isActive ? 'text-[#006A4E]' : 'text-slate-800'
                              }`}
                            >
                              {item.label}
                            </Text>
                            <Text className="text-[11px] font-outfit text-slate-400 mt-0.5">
                              {item.desc}
                            </Text>
                          </View>
                        </View>

                        <Ionicons
                          name={item.icon}
                          size={18}
                          color={isActive ? '#006A4E' : '#94A3B8'}
                        />
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>

              {/* Bottom Actions */}
              <View className="pt-2 border-t border-slate-100 flex-row items-center gap-x-3">
                {isLoggedIn && (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={handleConfirmLogout}
                    className="flex-1 py-3 rounded-2xl items-center justify-center border border-rose-200 bg-rose-50/70 active:bg-rose-100"
                  >
                    <Text className="text-[13px] font-outfit-bold font-bold text-rose-600">
                      Keluar Akun
                    </Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={onClose}
                  className="flex-1 py-3 rounded-2xl items-center justify-center bg-[#006A4E] shadow-xs active:opacity-90"
                >
                  <Text className="text-[13px] font-outfit-bold font-bold text-white">
                    Simpan & Tutup
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default SyncSettingsModal;
