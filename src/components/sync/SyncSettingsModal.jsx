import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { MonGetLogoIcon } from '../common/branding';
import { useShallow } from 'zustand/react/shallow';
import { useAppStore } from '../../store';
import { useReduceMotion } from '../../hooks';
import { colors } from '../../theme/colors';

/**
 * 4-Color Official Google 'G' Logo SVG
 */
const GoogleLogoIcon = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <Path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <Path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <Path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </Svg>
);

const SYNC_OPTIONS = [
  {
    id: 'auto',
    label: 'Instan (Real-time)',
    badge: 'Direkomendasikan',
    desc: 'Sinkron otomatis setiap ada perubahan data',
    icon: 'flash-outline',
  },
  {
    id: 'daily',
    label: 'Harian',
    desc: 'Sinkron otomatis 1x sehari di latar belakang',
    icon: 'calendar-outline',
  },
  {
    id: 'weekly',
    label: 'Mingguan',
    desc: 'Sinkron otomatis setiap 7 hari sekali',
    icon: 'clipboard-outline',
  },
  {
    id: 'manual',
    label: 'Nonaktif (Manual)',
    desc: 'Hanya sinkron saat tombol "Sync Sekarang" ditekan',
    icon: 'hand-left-outline',
  },
];

export const SyncSettingsModal = ({ visible, onClose }) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const {
    isLoggedIn,
    user,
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
    showToast,
  } = useAppStore(
    useShallow((state) => ({
      isLoggedIn: state.isLoggedIn,
      user: state.user,
      syncFrequency: state.syncFrequency,
      lastSyncTime: state.lastSyncTime,
      isSyncing: state.isSyncing,
      pendingSyncCount: state.pendingSyncCount,
      pendingSyncStatus: state.pendingSyncStatus,
      riwayatTransaksi: state.riwayatTransaksi,
      loginUser: state.loginUser,
      logoutUser: state.logoutUser,
      setSyncFrequency: state.setSyncFrequency,
      triggerSync: state.triggerSync,
      showToast: state.showToast,
    }))
  );

  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Hitung jumlah mutasi gabungan yang belum tersinkron
  const unsyncedCount =
    typeof pendingSyncCount === 'number' && pendingSyncCount >= 0
      ? pendingSyncCount
      : pendingSyncStatus?.total ??
        (Array.isArray(riwayatTransaksi)
          ? riwayatTransaksi.filter((t) => t.sync_status === 0 || t.is_synced === 0).length
          : 0);

  const statusLabel =
    pendingSyncStatus?.labelText ||
    (unsyncedCount > 0 ? `${unsyncedCount} Perubahan Belum Disinkron` : 'Semua Data Aman');

  const handleGoogleLogin = async () => {
    try {
      setIsLoggingIn(true);
      await loginUser({
        id: 'usr_google_satset',
        name: 'Si Paling Hemat',
        email: 'sipalinghemat@gmail.com',
      });
      showToast('Akun Google terhubung! Seluruh transaksi lokalmu sedang di-backup.', 'success');
    } catch {
      showToast('Terjadi kendala saat menghubungkan akun.', 'error');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSyncNow = async () => {
    const success = await triggerSync();
    if (success) {
      showToast('Seluruh catatan transaksi berhasil di-backup ke cloud.', 'success');
    } else {
      showToast('Gagal sinkron. Periksa koneksi internetmu lalu coba lagi.', 'error');
    }
  };

  const handleConfirmLogout = () => {
    setShowLogoutConfirm(true);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'fade' : 'slide'}
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1 bg-slate-900/50 justify-end">
          <TouchableWithoutFeedback>
            <View
              style={{ paddingBottom: Math.max(insets.bottom + 20, 24) }}
              className="bg-white dark:bg-slate-900 border-t border-transparent dark:border-slate-800 rounded-t-[32px] px-5 pt-3 shadow-2xl max-h-[92%]"
            >
              {/* Drag Handle Bar */}
              <View className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full self-center mb-3" />

              {!isLoggedIn ? (
                /* ========================================================
                 * 1. TAMPILAN BEFORE LOGIN: BY GOOGLE ONLY (Bottom Sheet)
                 * ======================================================== */
                <View>
                  {/* Baris Atas: Logo MonGet Asli + Tombol Tutup */}
                  <View className="flex-row items-center justify-between mb-3">
                    <MonGetLogoIcon
                      size={42}
                      primaryColor="#00BC5C"
                      secondaryColor="#333A4C"
                    />

                    <TouchableOpacity
                      onPress={onClose}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel="Tutup"
                      className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800/80 items-center justify-center active:bg-slate-200 dark:active:bg-slate-700"
                    >
                      <Ionicons name="close" size={16} color={isDark ? '#CBD5E1' : '#64748B'} />
                    </TouchableOpacity>
                  </View>

                  {/* Judul & Deskripsi */}
                  <View className="mb-5">
                    <Text className="text-[20px] font-outfit-bold font-bold text-slate-900 dark:text-slate-50 tracking-tight leading-tight">
                      Backup Catatanmu
                    </Text>
                    <Text className="text-[13.5px] font-outfit text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                      Hubungkan akun Google agar catatan keuanganmu tersimpan otomatis dan tetap aman saat ganti perangkat.
                    </Text>
                  </View>

                  {/* Tombol Utama: Lanjutkan dengan Google */}
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handleGoogleLogin}
                    disabled={isLoggingIn}
                    className="w-full rounded-2xl py-3.5 flex-row items-center justify-center bg-white border border-slate-200/90 dark:border-transparent active:bg-slate-100 shadow-xs"
                  >
                    {isLoggingIn ? (
                      <ActivityIndicator size="small" color={colors.brand} />
                    ) : (
                      <>
                        <GoogleLogoIcon size={19} />
                        <Text className="font-outfit-bold font-bold text-[14px] text-slate-900 ml-2.5">
                          Lanjutkan dengan Google
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>

                  {/* Catatan Kaki Penenang Pengguna Offline */}
                  <Text className="text-[12px] font-outfit text-slate-400 dark:text-slate-500 text-center mt-4 mb-1">
                    Catatan lokalmu tetap aman &amp; langsung ikut tersimpan.
                  </Text>
                </View>
              ) : (
                /* ========================================================
                 * 2. TAMPILAN AFTER LOGIN & SYNC (Pengaturan Sinkronisasi)
                 * ======================================================== */
                <View>
                  {/* Header Modal */}
                  <View className="flex-row items-center justify-between pb-1">
                    <Text className="text-[18px] font-outfit-bold font-bold text-slate-900 dark:text-slate-50">
                      Pengaturan Sinkronisasi
                    </Text>
                    <TouchableOpacity
                      onPress={onClose}
                      accessibilityRole="button"
                      accessibilityLabel="Tutup"
                      hitSlop={8}
                      className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center active:bg-slate-200 dark:active:bg-slate-700"
                    >
                      <Ionicons name="close" size={16} color={isDark ? '#CBD5E1' : '#64748B'} />
                    </TouchableOpacity>
                  </View>

                  {/* Subtitle */}
                  <Text className="text-[12px] font-outfit text-slate-400 mb-4 leading-relaxed">
                    Cadangkan catatan keuanganmu ke cloud agar tetap aman saat ganti perangkat.
                  </Text>

                  <ScrollView showsVerticalScrollIndicator={false} className="mb-2">
                    {/* Kartu Akun Terhubung & Status Cloud */}
                    <View className="border border-slate-200/90 dark:border-slate-700 rounded-2xl p-4 mb-4 bg-white dark:bg-slate-800/70">
                      {/* Baris Akun & Tombol Aksi Keluar Akun */}
                      <View className="flex-row items-center justify-between pb-3">
                        <View className="flex-row items-center flex-1 mr-2">
                          <GoogleLogoIcon size={18} />
                          <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                            className="font-outfit-bold font-bold text-[13px] text-slate-800 dark:text-slate-100 ml-2.5"
                          >
                            {user?.email || 'sipalinghemat@gmail.com'}
                          </Text>
                        </View>

                        {/* Tombol Aksi Keluar Akun */}
                        <TouchableOpacity
                          activeOpacity={0.7}
                          onPress={handleConfirmLogout}
                          className="px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-200/80 dark:border-rose-800 active:bg-rose-100 dark:active:bg-rose-950"
                        >
                          <Text className="font-outfit-bold font-bold text-[11px] text-rose-600 dark:text-rose-400">
                            Keluar
                          </Text>
                        </TouchableOpacity>
                      </View>

                      {/* Garis Horizontal Pemisah Akun vs Status Cloud */}
                      <View className="h-[1px] bg-slate-100 dark:bg-slate-700 mb-3" />

                      {/* Info Status Cloud & Tombol Sync Sekarang */}
                      <View className="flex-row items-center justify-between">
                        <View className="flex-1 mr-3">
                          <Text className="text-[11px] font-outfit-bold font-bold text-slate-400 uppercase tracking-wider">
                            STATUS CLOUD
                          </Text>
                          <View className="flex-row items-center mt-0.5">
                            <View
                              className={`w-2 h-2 rounded-full mr-1.5 ${
                                unsyncedCount > 0 ? 'bg-amber-500' : 'bg-emerald-500'
                              }`}
                            />
                            <Text className="font-outfit-bold text-[14px] font-bold text-slate-900 dark:text-slate-50">
                              {statusLabel}
                            </Text>
                          </View>
                          <Text className="text-[11px] font-outfit text-slate-500 dark:text-slate-400 mt-0.5">
                            Terakhir backup: {lastSyncTime || '10.52 WIB'}
                          </Text>
                        </View>

                        {/* Tombol Sync Sekarang dengan Ikon Sync */}
                        <TouchableOpacity
                          activeOpacity={0.85}
                          onPress={handleSyncNow}
                          disabled={isSyncing}
                          className={`rounded-xl flex-row items-center justify-center self-center active:opacity-90 ${
                            unsyncedCount > 0
                              ? 'bg-brand px-4 py-2.5 shadow-xs'
                              : 'bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 px-3.5 py-2 active:bg-emerald-100/60 dark:active:bg-emerald-950'
                          }`}
                        >
                          {isSyncing ? (
                            <ActivityIndicator
                              size="small"
                              color={unsyncedCount > 0 ? '#FFFFFF' : isDark ? '#34D399' : colors.brand}
                            />
                          ) : (
                            <>
                              <Ionicons
                                name="sync-outline"
                                size={14}
                                color={unsyncedCount > 0 ? '#FFFFFF' : isDark ? '#34D399' : colors.brand}
                                style={{ marginRight: 5 }}
                              />
                              <Text
                                className={`font-outfit-bold text-[12px] font-bold ${
                                  unsyncedCount > 0 ? 'text-white' : 'text-brand dark:text-emerald-300'
                                }`}
                              >
                                Sync Sekarang
                              </Text>
                            </>
                          )}
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Section Header: Jadwal Sinkronisasi dengan Badge Otomatis */}
                    <View className="flex-row items-center justify-between mb-2.5">
                      <Text className="text-[11px] font-outfit-bold font-bold text-slate-400 uppercase tracking-wider">
                        JADWAL SINKRONISASI
                      </Text>
                      <View className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-800 px-2 py-0.5 rounded-full">
                        <Text className="text-[11px] font-outfit font-medium text-brand dark:text-emerald-300">
                          Otomatis di latar belakang
                        </Text>
                      </View>
                    </View>

                    {/* Pilihan Frekuensi (Radio List) */}
                    <View className="gap-y-2.5 mb-4">
                      {SYNC_OPTIONS.map((item) => {
                        const isActive = syncFrequency === item.id;
                        return (
                          <TouchableOpacity
                            key={item.id}
                            activeOpacity={0.7}
                            onPress={() => setSyncFrequency(item.id)}
                            className={`p-3.5 rounded-2xl border flex-row items-center justify-between ${
                              isActive
                                ? 'bg-emerald-50/50 dark:bg-emerald-950/40 border-brand dark:border-emerald-500'
                                : 'bg-white dark:bg-slate-800/70 border-slate-200/80 dark:border-slate-700 active:bg-slate-50 dark:active:bg-slate-800'
                            }`}
                          >
                            {/* Wadah Ikon Lembut di Kiri & Deskripsi */}
                            <View className="flex-row items-center flex-1 mr-3">
                              <View
                                className={`w-10 h-10 rounded-2xl items-center justify-center mr-3 border ${
                                  isActive
                                    ? 'bg-emerald-100/80 dark:bg-emerald-950/80 border-emerald-200 dark:border-emerald-800'
                                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200/70 dark:border-slate-700'
                                }`}
                              >
                                <Ionicons
                                  name={item.icon}
                                  size={19}
                                  color={isActive ? (isDark ? '#34D399' : colors.brand) : (isDark ? '#94A3B8' : '#64748B')}
                                />
                              </View>

                              <View className="flex-1">
                                <View className="flex-row items-center">
                                  <Text
                                    className={`text-[13px] font-outfit-bold font-bold ${
                                      isActive ? 'text-brand dark:text-emerald-300' : 'text-slate-800 dark:text-slate-100'
                                    }`}
                                  >
                                    {item.label}
                                  </Text>
                                  {item.badge && (
                                    <View className="bg-brand px-2 py-0.5 rounded-full ml-2">
                                      <Text className="text-[11px] font-outfit-bold font-bold text-white">
                                        {item.badge}
                                      </Text>
                                    </View>
                                  )}
                                </View>
                                <Text className="text-[11px] font-outfit text-slate-400 mt-0.5">
                                  {item.desc}
                                </Text>
                              </View>
                            </View>

                            {/* Radio Button Circle di Kanan */}
                            <View
                              className={`w-5 h-5 rounded-full border items-center justify-center ${
                                isActive
                                  ? 'border-2 border-brand dark:border-emerald-400 bg-white dark:bg-slate-900'
                                  : 'border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                              }`}
                            >
                              {isActive && (
                                <View className="w-2.5 h-2.5 rounded-full bg-brand dark:bg-emerald-400" />
                              )}
                            </View>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </ScrollView>

                  {/* Bottom Action: Simpan Full-Width */}
                  <View className="pt-3 border-t border-slate-100 dark:border-slate-800">
                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={onClose}
                      className="w-full py-3.5 rounded-2xl items-center justify-center bg-brand shadow-xs active:opacity-90"
                    >
                      <Text className="text-[13.5px] font-outfit-bold font-bold text-white">
                        Simpan
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          </TouchableWithoutFeedback>

          {/* Modal / Dialog Konfirmasi Keluar Akun */}
          {showLogoutConfirm && (
            <View className="absolute inset-0 bg-black/60 items-center justify-center p-6 z-50">
              <View className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 w-full max-w-sm rounded-[28px] p-6 shadow-2xl items-center">
                {/* Ikon Peringatan Keluar Akun */}
                <View className="w-14 h-14 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-100 dark:border-rose-800 items-center justify-center mb-4">
                  <Ionicons name="log-out-outline" size={26} color={isDark ? '#FB7185' : '#E11D48'} />
                </View>

                {/* Judul Konfirmasi */}
                <Text className="text-[18px] font-outfit-bold font-bold text-slate-900 dark:text-slate-50 text-center mb-2">
                  Keluar dari Akun?
                </Text>

                {/* Pesan Konfirmasi */}
                <Text className="text-[13px] font-outfit text-slate-500 dark:text-slate-400 text-center leading-relaxed mb-6">
                  Apakah Anda yakin ingin keluar akun? Catatan keuangan lokal di HP ini tetap aman, namun backup cloud otomatis akan dinonaktifkan.
                </Text>

                {/* Tombol Batal & Keluar Akun */}
                <View className="flex-row items-center gap-x-3 w-full">
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => setShowLogoutConfirm(false)}
                    className="flex-1 py-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 items-center justify-center active:bg-slate-200 dark:active:bg-slate-700"
                  >
                    <Text className="text-[13px] font-outfit-bold font-bold text-slate-700 dark:text-slate-200">
                      Batal
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={async () => {
                      setShowLogoutConfirm(false);
                      await logoutUser();
                    }}
                    className="flex-1 py-3.5 rounded-2xl bg-danger-dark items-center justify-center shadow-xs active:opacity-90"
                  >
                    <Text className="text-[13px] font-outfit-bold font-bold text-white">
                      Keluar Akun
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default SyncSettingsModal;
