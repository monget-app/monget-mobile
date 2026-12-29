import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useAppStore } from '../../store';
import { useAdaptiveLayout, useReduceMotion } from '../../hooks';
import { formatRupiah } from '../../utils';
import { SubScreenHeader } from '../ui';
import { EmptyState, InfoModal } from '../common';
import { AddWalletBottomSheet } from './AddWalletBottomSheet';
import { EditWalletBottomSheet } from './EditWalletBottomSheet';
import { colors } from '../../theme/colors';

/**
 * Komponen Kelola Dompet (ManageWalletsModal)
 * Tampilan dan fungsionalitas persis dengan desain Gambar 2:
 * 1. Header: Back button, Title "Kelola Dompet", dan Info button.
 * 2. Deskripsi sub-header.
 * 3. Card "TAMBAH DOMPET" dengan input teks dan tombol "Tambah" hijau.
 * 4. Section "Daftar Dompet" dengan badge counter "{count} Dompet".
 * 5. Kartu daftar dompet dengan nama, saldo teragregasi SQLite, tombol edit (pencil), dan tombol hapus (trash).
 * 6. Bottom sheet edit dompet (nama & saldo) dan konfirmasi hapus (soft delete).
 *
 * Fitur Hapus Dompet:
 * - Jika saldo 0: Konfirmasi hapus sederhana.
 * - Jika saldo > 0: Dialog khusus dengan 2 opsi:
 *   a) Transfer saldo ke dompet lain (tercatat di riwayat sebagai Transfer Penutupan).
 *   b) Hapus & catat penarikan (tercatat di riwayat sebagai Penutupan Dompet).
 */
export const ManageWalletsModal = ({ visible = true, onClose, asScreen = false }) => {
  const { wallets, fetchWallets, deleteWallet, isBalanceHidden, showToast } = useAppStore();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { contentContainerStyle: adaptiveContainerStyle } = useAdaptiveLayout();
  const reduceMotion = useReduceMotion();

  // State untuk form Tambah Dompet (Bottom Sheet) & Modal Info
  const [isAddSheetVisible, setIsAddSheetVisible] = useState(false);
  const [isInfoModalVisible, setIsInfoModalVisible] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // State untuk Bottom Sheet edit dompet (nama & nominal)
  const [editingWallet, setEditingWallet] = useState(null);

  // State untuk Modal Konfirmasi Hapus Dompet (saldo = 0)
  const [walletToDelete, setWalletToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [cannotDeleteWarning, setCannotDeleteWarning] = useState(false);

  // State untuk Modal Hapus Dompet dengan Saldo > 0
  const [walletWithBalance, setWalletWithBalance] = useState(null);
  const [selectedTransferTarget, setSelectedTransferTarget] = useState(null);
  const [showTransferPicker, setShowTransferPicker] = useState(false);

  const totalWalletBalance = (wallets || []).reduce(
    (sum, w) => sum + (Number(w.balance) || 0),
    0
  );

  // Muat data dompet terbaru saat modal dibuka
  useEffect(() => {
    if (visible) {
      fetchWallets();
    }
  }, [visible, fetchWallets]);

  // Handler pull-to-refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchWallets();
    setIsRefreshing(false);
  };

  // Handler tombol info (i)
  const handleInfoPress = () => {
    setIsInfoModalVisible(true);
  };

  // Handler mulai edit dompet
  const handleStartEdit = (wallet) => {
    setEditingWallet(wallet);
  };

  // Handler klik icon trash dompet — routing ke dialog yang tepat
  const handleDeleteWallet = (wallet) => {
    if (wallets.length <= 1) {
      setCannotDeleteWarning(true);
      return;
    }

    const balance = Number(wallet.balance) || 0;
    if (balance > 0) {
      // Dompet punya saldo — tampilkan dialog khusus
      setWalletWithBalance(wallet);
      setSelectedTransferTarget(null);
      setShowTransferPicker(false);
    } else {
      // Saldo 0 — konfirmasi hapus biasa
      setWalletToDelete(wallet);
    }
  };

  // Handler eksekusi konfirmasi hapus dompet (saldo = 0)
  const handleConfirmDelete = async () => {
    if (!walletToDelete) return;
    try {
      setIsDeleting(true);
      await deleteWallet(walletToDelete.id);
      setWalletToDelete(null);
    } catch (error) {
      console.error('[handleConfirmDelete Error]', error);
      const msg = error?.message || 'Terjadi kesalahan saat menghapus dompet.';
      showToast(msg, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  // Handler transfer saldo ke dompet lain lalu hapus
  const handleTransferAndDelete = async () => {
    if (!walletWithBalance || !selectedTransferTarget) return;
    try {
      setIsDeleting(true);
      await deleteWallet(walletWithBalance.id, 'transfer', selectedTransferTarget.id);
      setWalletWithBalance(null);
      setSelectedTransferTarget(null);
      setShowTransferPicker(false);
    } catch (error) {
      console.error('[handleTransferAndDelete Error]', error);
      const msg = error?.message || 'Terjadi kesalahan saat transfer dan hapus dompet.';
      showToast(msg, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  // Handler hapus langsung dengan catat penarikan
  const handleCloseAndDelete = async () => {
    if (!walletWithBalance) return;
    try {
      setIsDeleting(true);
      await deleteWallet(walletWithBalance.id, 'close');
      setWalletWithBalance(null);
    } catch (error) {
      console.error('[handleCloseAndDelete Error]', error);
      const msg = error?.message || 'Terjadi kesalahan saat menutup dompet.';
      showToast(msg, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  // Daftar dompet tujuan transfer (kecuali dompet yang akan dihapus)
  const transferTargets = walletWithBalance
    ? wallets.filter((w) => w.id !== walletWithBalance.id)
    : [];

  const content = (
    <SafeAreaView edges={['top', 'bottom', 'left', 'right']} className="flex-1 bg-canvas dark:bg-slate-950">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          className="flex-1"
        >
          {/* 1. Header Konsisten */}
          <SubScreenHeader
            title="Kelola Dompet"
            onBackPress={onClose}
            onInfoPress={handleInfoPress}
          />

          {/* 2. Virtualized Wallet List */}
          <FlatList
            data={wallets}
            keyExtractor={(item) => String(item.id)}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[{ paddingBottom: 40 }, asScreen ? adaptiveContainerStyle : null]}
            refreshControl={
              <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
            }
            ListHeaderComponent={
              <>
                {/* Kartu Ringkasan Tipis: Total Saldo Seluruh Dompet */}
                <View className="bg-white dark:bg-slate-900 rounded-[22px] px-4 py-3.5 border border-slate-100 dark:border-slate-800 shadow-sm mx-5 mt-4 mb-3.5 flex-row items-center justify-between">
                  <View className="flex-1 pr-3">
                    <Text className="font-outfit text-[12.5px] text-slate-500 dark:text-slate-400">
                      Total Saldo
                    </Text>
                    <Text className="font-numeric-bold text-[22px] font-bold text-slate-900 dark:text-slate-50 mt-0.5 tracking-tight">
                      {isBalanceHidden ? 'Rp ••••••' : formatRupiah(totalWalletBalance)}
                    </Text>
                  </View>
                  <View className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100/80 dark:border-emerald-800 px-3 py-1 rounded-full">
                    <Text className="font-numeric-bold text-[12px] font-bold text-brand dark:text-emerald-300">
                      {wallets.length} Dompet
                    </Text>
                  </View>
                </View>

                {/* 3. Tombol Tambah Dompet Baru (Membuka Bottom Sheet Form) */}
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => setIsAddSheetVisible(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Tambah dompet baru"
                  className="bg-brand active:bg-brand-pressed rounded-2xl py-3.5 px-5 mx-5 flex-row items-center justify-center shadow-sm"
                >
                  <Ionicons name="add-circle" size={20} color="#FFFFFF" />
                  <Text className="font-outfit-bold text-[15px] font-semibold text-white ml-2">
                    Tambah Dompet Baru
                  </Text>
                </TouchableOpacity>

                {/* 4. Section Header: DAFTAR DOMPET */}
                <View className="flex-row items-center justify-between mx-5 mt-6 mb-3">
                  <Text className="font-outfit-bold text-[17px] font-bold text-slate-900 dark:text-slate-50">
                    Daftar Dompet
                  </Text>
                  <View className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-800 px-3 py-1 rounded-full items-center justify-center">
                    <Text className="font-numeric-bold text-[12px] font-semibold text-brand dark:text-emerald-300">
                      {wallets.length} Dompet
                    </Text>
                  </View>
                </View>
              </>
            }
            ListEmptyComponent={
              <EmptyState
                className="mx-5"
                icon="wallet-outline"
                title="Belum Ada Dompet"
                description="Tambahkan dompet pertamamu melalui tombol di atas."
              />
            }
            renderItem={({ item: wallet }) => (
              <View className="bg-white dark:bg-slate-900 rounded-[20px] px-4 py-3.5 mx-5 mb-3 border border-slate-100 dark:border-slate-800 shadow-sm flex-row items-center justify-between">
                {/* Left Column: Nama & Saldo Akumulasi SQLite */}
                <View className="flex-1 mr-3">
                  <Text className="font-outfit-bold text-[15px] font-bold text-slate-900 dark:text-slate-50">
                    {wallet.name}
                  </Text>
                  <Text className="font-numeric text-[13px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {formatRupiah(wallet.balance)}
                  </Text>
                </View>

                {/* Right Column: Tombol Edit (Pencil) & Hapus (Trash) */}
                <View className="flex-row items-center gap-x-3.5">
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => handleStartEdit(wallet)}
                    accessibilityRole="button"
                    accessibilityLabel={`Ubah dompet ${wallet.name}`}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    className="p-1.5"
                  >
                    <Ionicons name="pencil-outline" size={18} color={isDark ? '#CBD5E1' : '#475569'} />
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => handleDeleteWallet(wallet)}
                    accessibilityRole="button"
                    accessibilityLabel={`Hapus dompet ${wallet.name}`}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    className="p-1.5"
                  >
                    <Ionicons name="trash-outline" size={18} color="#E11D48" />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />
        </KeyboardAvoidingView>

        {/* 6. Bottom Sheet: Form Ubah Dompet (Nama & Nominal Saldo) */}
        <EditWalletBottomSheet
          visible={!!editingWallet}
          wallet={editingWallet}
          onClose={() => setEditingWallet(null)}
          onSuccess={() => fetchWallets()}
        />

        {/* 7. Bottom Sheet: Form Tambah Dompet Baru */}
        <AddWalletBottomSheet
          visible={isAddSheetVisible}
          onClose={() => setIsAddSheetVisible(false)}
        />

        {/* ================================================================
            8. Modal Konfirmasi Hapus Dompet — Saldo = 0 (Sederhana)
            ================================================================ */}
        <Modal
          visible={!!walletToDelete}
          transparent
          animationType="fade"
          onRequestClose={() => !isDeleting && setWalletToDelete(null)}
        >
          <View className="flex-1 bg-slate-900/50 items-center justify-center px-6">
            <View className="bg-white dark:bg-slate-900 w-full rounded-[28px] p-6 shadow-2xl border border-slate-100 dark:border-slate-800 max-w-[360px]">
              {/* Icon Warning Trash */}
              <View className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-100 dark:border-rose-800 items-center justify-center mb-4 self-center">
                <Ionicons name="trash" size={26} color={isDark ? '#FB7185' : '#E11D48'} />
              </View>

              {/* Title & Short Informative Message */}
              <Text className="font-outfit-bold text-[18px] font-bold text-slate-900 dark:text-slate-50 text-center mb-2">
                Hapus Dompet?
              </Text>
              <Text className="font-outfit text-[13px] text-slate-500 dark:text-slate-400 text-center leading-relaxed mb-6">
                Dompet <Text className="font-outfit-bold font-bold text-slate-800 dark:text-slate-100">{`"${walletToDelete?.name}"`}</Text> akan dihapus. Riwayat transaksi lama tetap aman tersimpan.
              </Text>

              {/* Action Buttons */}
              <View className="flex-row items-center gap-x-3">
                <TouchableOpacity
                  activeOpacity={0.7}
                  disabled={isDeleting}
                  onPress={() => setWalletToDelete(null)}
                  className="flex-1 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 items-center justify-center active:bg-slate-200 dark:active:bg-slate-700"
                >
                  <Text className="font-outfit-semibold text-[14px] font-semibold text-slate-700 dark:text-slate-200">
                    Batal
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.85}
                  disabled={isDeleting}
                  onPress={handleConfirmDelete}
                  className={`flex-1 py-3 rounded-2xl items-center justify-center ${
                    isDeleting ? 'bg-rose-400' : 'bg-danger-dark active:bg-rose-700'
                  }`}
                >
                  <Text className="font-outfit-bold text-[14px] font-semibold text-white">
                    {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* ================================================================
            9. Modal Hapus Dompet — Saldo > 0 (Pilihan Transfer / Penutupan)
            ================================================================ */}
        <Modal
          visible={!!walletWithBalance}
          transparent
          animationType="fade"
          onRequestClose={() => {
            if (!isDeleting) {
              setWalletWithBalance(null);
              setSelectedTransferTarget(null);
              setShowTransferPicker(false);
            }
          }}
        >
          <View className="flex-1 bg-slate-900/50 items-center justify-center px-5">
            <View className="bg-white dark:bg-slate-900 w-full rounded-[28px] p-6 shadow-2xl border border-slate-100 dark:border-slate-800 max-w-[400px]">
              {/* Icon Warning */}
              <View className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-100 dark:border-amber-800 items-center justify-center mb-4 self-center">
                <Ionicons name="alert-circle" size={28} color={isDark ? '#FBBF24' : '#D97706'} />
              </View>

              {/* Title */}
              <Text className="font-outfit-bold text-[18px] font-bold text-slate-900 dark:text-slate-50 text-center mb-1">
                Dompet Masih Ada Saldo
              </Text>

              {/* Wallet Info */}
              <Text className="font-outfit text-[13px] text-slate-500 dark:text-slate-400 text-center leading-relaxed mb-1">
                Dompet <Text className="font-outfit-bold font-bold text-slate-800 dark:text-slate-100">{`"${walletWithBalance?.name}"`}</Text>
              </Text>
              <Text className="font-numeric-bold text-[20px] font-bold text-emerald-600 dark:text-emerald-400 text-center mb-4">
                {formatRupiah(walletWithBalance?.balance || 0)}
              </Text>

              <Text className="font-outfit text-[12.5px] text-slate-400 text-center leading-relaxed mb-5">
                Pilih tindakan agar riwayat transaksi tetap sinkron:
              </Text>

              {/* Option 1: Transfer ke dompet lain */}
              <TouchableOpacity
                activeOpacity={0.8}
                disabled={isDeleting}
                onPress={() => setShowTransferPicker(!showTransferPicker)}
                className={`rounded-2xl border p-3.5 mb-3 ${
                  showTransferPicker
                    ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800'
                }`}
              >
                <View className="flex-row items-center">
                  <View className={`w-9 h-9 rounded-xl items-center justify-center mr-3 ${
                    showTransferPicker ? 'bg-emerald-100 dark:bg-emerald-950/80' : 'bg-slate-200 dark:bg-slate-700'
                  }`}>
                    <Ionicons name="swap-horizontal" size={20} color={showTransferPicker ? (isDark ? '#34D399' : colors.primary) : (isDark ? '#CBD5E1' : '#475569')} />
                  </View>
                  <View className="flex-1">
                    <Text className={`font-outfit-bold text-[14px] font-bold ${
                      showTransferPicker ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-800 dark:text-slate-100'
                    }`}>
                      Transfer ke Dompet Lain
                    </Text>
                    <Text className="font-outfit text-[11.5px] text-slate-400 mt-0.5">
                      Pindahkan saldo lalu hapus dompet
                    </Text>
                  </View>
                  <Ionicons
                    name={showTransferPicker ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color="#94A3B8"
                  />
                </View>

                {/* Transfer Target Picker (collapsible) */}
                {showTransferPicker && (
                  <View className="mt-3 pt-3 border-t border-emerald-200 dark:border-emerald-800">
                    <Text className="font-outfit text-[12px] text-slate-500 dark:text-slate-400 mb-2">
                      Pilih dompet tujuan:
                    </Text>
                    {transferTargets.map((target) => (
                      <TouchableOpacity
                        key={target.id}
                        activeOpacity={0.7}
                        onPress={() => setSelectedTransferTarget(target)}
                        className={`flex-row items-center justify-between px-3 py-2.5 rounded-xl mb-1.5 ${
                          selectedTransferTarget?.id === target.id
                            ? 'bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-700'
                            : 'bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700'
                        }`}
                      >
                        <View className="flex-row items-center flex-1">
                          <Ionicons
                            name={selectedTransferTarget?.id === target.id ? 'radio-button-on' : 'radio-button-off'}
                            size={18}
                            color={selectedTransferTarget?.id === target.id ? (isDark ? '#34D399' : colors.primary) : (isDark ? '#64748B' : '#CBD5E1')}
                          />
                          <Text className={`font-outfit-bold text-[13px] font-semibold ml-2 ${
                            selectedTransferTarget?.id === target.id ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-700 dark:text-slate-200'
                          }`}>
                            {target.name}
                          </Text>
                        </View>
                        <Text className="font-numeric text-[12px] text-slate-400">
                          {formatRupiah(target.balance)}
                        </Text>
                      </TouchableOpacity>
                    ))}

                    {/* Tombol Konfirmasi Transfer */}
                    {selectedTransferTarget && (
                      <TouchableOpacity
                        activeOpacity={0.85}
                        disabled={isDeleting}
                        onPress={handleTransferAndDelete}
                        className={`mt-2 py-3 rounded-xl items-center justify-center ${
                          isDeleting ? 'bg-emerald-400' : 'bg-primary active:bg-primary-dark'
                        }`}
                      >
                        <Text className="font-outfit-bold text-[13px] font-semibold text-white">
                          {isDeleting ? 'Memproses...' : `Transfer & Hapus`}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </TouchableOpacity>

              {/* Option 2: Hapus & Catat Penarikan */}
              <TouchableOpacity
                activeOpacity={0.8}
                disabled={isDeleting}
                onPress={handleCloseAndDelete}
                className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3.5 mb-4"
              >
                <View className="flex-row items-center">
                  <View className="w-9 h-9 rounded-xl bg-rose-100 dark:bg-rose-950/70 items-center justify-center mr-3">
                    <Ionicons name="exit-outline" size={20} color={isDark ? '#FB7185' : '#E11D48'} />
                  </View>
                  <View className="flex-1">
                    <Text className="font-outfit-bold text-[14px] font-bold text-slate-800 dark:text-slate-100">
                      {isDeleting ? 'Memproses...' : 'Hapus & Catat Penarikan'}
                    </Text>
                    <Text className="font-outfit text-[11.5px] text-slate-400 mt-0.5">
                      Dicatat sebagai pengeluaran di riwayat
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>

              {/* Tombol Batal */}
              <TouchableOpacity
                activeOpacity={0.7}
                disabled={isDeleting}
                onPress={() => {
                  setWalletWithBalance(null);
                  setSelectedTransferTarget(null);
                  setShowTransferPicker(false);
                }}
                className="py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 items-center justify-center active:bg-slate-200 dark:active:bg-slate-700"
              >
                <Text className="font-outfit-semibold text-[14px] font-semibold text-slate-700 dark:text-slate-200">
                  Batal
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* ================================================================
            10. Modal Peringatan Minimal 1 Dompet Aktif
            ================================================================ */}
        <Modal
          visible={cannotDeleteWarning}
          transparent
          animationType="fade"
          onRequestClose={() => setCannotDeleteWarning(false)}
        >
          <View className="flex-1 bg-slate-900/50 items-center justify-center px-6">
            <View className="bg-white dark:bg-slate-900 w-full rounded-[28px] p-6 shadow-2xl border border-slate-100 dark:border-slate-800 max-w-[360px]">
              <View className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-100 dark:border-amber-800 items-center justify-center mb-4 self-center">
                <Ionicons name="alert-circle" size={28} color={isDark ? '#FBBF24' : '#D97706'} />
              </View>

              <Text className="font-outfit-bold text-[18px] font-bold text-slate-900 dark:text-slate-50 text-center mb-2">
                Tidak Bisa Dihapus
              </Text>
              <Text className="font-outfit text-[13px] text-slate-500 dark:text-slate-400 text-center leading-relaxed mb-6">
                Minimal harus ada <Text className="font-outfit-bold font-bold text-slate-800 dark:text-slate-100">1 dompet aktif</Text> di aplikasi untuk mencatat transaksi keuanganmu.
              </Text>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setCannotDeleteWarning(false)}
                className="w-full py-3 rounded-2xl bg-brand active:bg-brand-pressed items-center justify-center"
              >
                <Text className="font-outfit-bold text-[14px] font-semibold text-white">
                  Mengerti
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* 11. Modal Info (i): Tentang Kelola Dompet */}
        <InfoModal
          visible={isInfoModalVisible}
          onClose={() => setIsInfoModalVisible(false)}
          title="Tentang Kelola Dompet"
          paragraphs={[
            'Kelola semua wadah penyimpanan uangmu seperti cash, rekening bank, dan e-wallet di satu tempat.',
          ]}
          points={[
            'Saldo setiap dompet terhitung otomatis dari pemasukan, pengeluaran, dan transfer yang kamu catat.',
            'Jika dompet yang masih bersaldo dihapus, kamu bisa memindahkan saldonya ke dompet lain atau mencatatnya sebagai penarikan.',
          ]}
        />
      </SafeAreaView>
  );

  if (asScreen) return content;

  return (
    <Modal
      visible={visible}
      animationType={reduceMotion ? 'fade' : 'slide'}
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      {content}
    </Modal>
  );
};

export default ManageWalletsModal;
