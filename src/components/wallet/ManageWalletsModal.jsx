import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../store';
import { formatRupiah } from '../../utils';
import { WALLET_THEMES } from '../../database';
import { AddWalletBottomSheet } from './AddWalletBottomSheet';
import { EditWalletBottomSheet } from './EditWalletBottomSheet';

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
export const ManageWalletsModal = ({ visible, onClose }) => {
  const { wallets, fetchWallets, deleteWallet } = useAppStore();

  // State untuk form Tambah Dompet (Bottom Sheet)
  const [isAddSheetVisible, setIsAddSheetVisible] = useState(false);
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

  // Handler tombol info
  const handleInfoPress = () => {
    Alert.alert(
      'Tentang Kelola Dompet',
      'Kelola akun dan wadah penyimpanan uangmu (cash, rekening bank, e-wallet, dll). Saldo setiap dompet dihitung otomatis dari akumulasi pemasukan dan pengeluaran transaksi yang kamu catat.',
      [{ text: 'Mengerti' }]
    );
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
      if (Platform.OS === 'web') {
        window.alert(msg);
      } else {
        Alert.alert('Gagal', msg);
      }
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
      if (Platform.OS === 'web') {
        window.alert(msg);
      } else {
        Alert.alert('Gagal', msg);
      }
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
      if (Platform.OS === 'web') {
        window.alert(msg);
      } else {
        Alert.alert('Gagal', msg);
      }
    } finally {
      setIsDeleting(false);
    }
  };

  // Daftar dompet tujuan transfer (kecuali dompet yang akan dihapus)
  const transferTargets = walletWithBalance
    ? wallets.filter((w) => w.id !== walletWithBalance.id)
    : [];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView edges={['top', 'bottom', 'left', 'right']} className="flex-1 bg-slate-50">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          className="flex-1"
        >
          {/* 1. Header (Persis Gambar 2) */}
          <View className="flex-row items-center justify-between px-5 py-3.5 bg-white border-b border-slate-100">
            <View className="flex-row items-center flex-1">
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={onClose}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                className="w-9 h-9 items-center justify-center -ml-1 rounded-full active:bg-slate-100"
              >
                <Ionicons name="arrow-back" size={22} color="#0F172A" />
              </TouchableOpacity>
              <Text className="font-outfit-bold text-[18px] font-bold text-slate-900 ml-3">
                Kelola Dompet
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleInfoPress}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              className="w-9 h-9 items-center justify-center rounded-full active:bg-slate-100"
            >
              <Ionicons name="information-circle-outline" size={23} color="#334155" />
            </TouchableOpacity>
          </View>

          {/* 2. Scrollable Body Content */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 40 }}
            refreshControl={
              <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
            }
          >
            {/* Description Text */}
            <Text className="text-[13px] font-outfit text-slate-500 leading-relaxed px-5 pt-3.5 pb-2">
              Kelola dompet tempat menyimpan uangmu seperti cash, akun bank, e-wallet, dan lain-lain.
            </Text>

            {/* 3. Tombol Tambah Dompet Baru (Membuka Bottom Sheet Form) */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setIsAddSheetVisible(true)}
              className="bg-[#006A4E] active:bg-[#00523C] rounded-2xl py-3.5 px-5 mx-5 mt-1 flex-row items-center justify-center shadow-sm"
            >
              <Ionicons name="add-circle" size={20} color="#FFFFFF" />
              <Text className="font-outfit-bold text-[15px] font-semibold text-white ml-2">
                Tambah Dompet Baru
              </Text>
            </TouchableOpacity>

            {/* 4. Section Header: DAFTAR DOMPET (Persis Gambar 2) */}
            <View className="flex-row items-center justify-between mx-5 mt-6 mb-3">
              <Text className="font-outfit-bold text-[17px] font-bold text-slate-900">
                Daftar Dompet
              </Text>
              <View className="bg-[#E0E7FF] px-3 py-1 rounded-full items-center justify-center">
                <Text className="font-outfit-bold text-[12px] font-semibold text-[#3730A3]">
                  {wallets.length} Dompet
                </Text>
              </View>
            </View>

            {/* 5. Daftar Kartu Dompet (Persis Gambar 2) */}
            {wallets.length === 0 ? (
              <View className="bg-white rounded-[20px] p-8 mx-5 items-center justify-center border border-slate-100">
                <Ionicons name="wallet-outline" size={36} color="#94A3B8" />
                <Text className="font-outfit text-slate-400 text-sm mt-2 text-center">
                  Belum ada dompet aktif. Tambahkan dompet pertamamu di atas.
                </Text>
              </View>
            ) : (
              wallets.map((wallet) => (
                <View
                  key={wallet.id}
                  className="bg-white rounded-[20px] px-4 py-3.5 mx-5 mb-3 border border-slate-100 shadow-sm flex-row items-center justify-between"
                >
                  {/* Left Column: Warna, Nama & Saldo Akumulasi SQLite */}
                  <View className="flex-1 mr-3 flex-row items-center">
                    <View
                      style={{ backgroundColor: wallet.color_hex || WALLET_THEMES[0] }}
                      className="w-3.5 h-3.5 rounded-full mr-2.5 shadow-xs"
                    />
                    <View className="flex-1">
                      <Text className="font-outfit-bold text-[15px] font-bold text-slate-900">
                        {wallet.name}
                      </Text>
                      <Text className="font-inter text-[13px] text-slate-500 mt-0.5">
                        {formatRupiah(wallet.balance)}
                      </Text>
                    </View>
                  </View>

                  {/* Right Column: Tombol Edit (Pencil) & Hapus (Trash) */}
                  <View className="flex-row items-center gap-x-3.5">
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => handleStartEdit(wallet)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      className="p-1.5"
                    >
                      <Ionicons name="pencil-outline" size={18} color="#475569" />
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => handleDeleteWallet(wallet)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      className="p-1.5"
                    >
                      <Ionicons name="trash-outline" size={18} color="#E11D48" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </ScrollView>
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
            <View className="bg-white w-full rounded-[28px] p-6 shadow-2xl border border-slate-100 max-w-[360px]">
              {/* Icon Warning Trash */}
              <View className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-100 items-center justify-center mb-4 self-center">
                <Ionicons name="trash" size={26} color="#E11D48" />
              </View>

              {/* Title & Short Informative Message */}
              <Text className="font-outfit-bold text-[18px] font-bold text-slate-900 text-center mb-2">
                Hapus Dompet?
              </Text>
              <Text className="font-outfit text-[13px] text-slate-500 text-center leading-relaxed mb-6">
                Dompet <Text className="font-outfit-bold font-bold text-slate-800">{`"${walletToDelete?.name}"`}</Text> akan dihapus. Riwayat transaksi lama tetap aman tersimpan.
              </Text>

              {/* Action Buttons */}
              <View className="flex-row items-center gap-x-3">
                <TouchableOpacity
                  activeOpacity={0.7}
                  disabled={isDeleting}
                  onPress={() => setWalletToDelete(null)}
                  className="flex-1 py-3 rounded-2xl bg-slate-100 items-center justify-center active:bg-slate-200"
                >
                  <Text className="font-outfit-semibold text-[14px] font-semibold text-slate-700">
                    Batal
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.85}
                  disabled={isDeleting}
                  onPress={handleConfirmDelete}
                  className={`flex-1 py-3 rounded-2xl items-center justify-center ${
                    isDeleting ? 'bg-rose-400' : 'bg-[#E11D48] active:bg-[#BE123C]'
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
            <View className="bg-white w-full rounded-[28px] p-6 shadow-2xl border border-slate-100 max-w-[400px]">
              {/* Icon Warning */}
              <View className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-100 items-center justify-center mb-4 self-center">
                <Ionicons name="alert-circle" size={28} color="#D97706" />
              </View>

              {/* Title */}
              <Text className="font-outfit-bold text-[18px] font-bold text-slate-900 text-center mb-1">
                Dompet Masih Ada Saldo
              </Text>

              {/* Wallet Info */}
              <Text className="font-outfit text-[13px] text-slate-500 text-center leading-relaxed mb-1">
                Dompet <Text className="font-outfit-bold font-bold text-slate-800">{`"${walletWithBalance?.name}"`}</Text>
              </Text>
              <Text className="font-outfit-bold text-[20px] font-bold text-emerald-600 text-center mb-4">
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
                  showTransferPicker ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <View className="flex-row items-center">
                  <View className={`w-9 h-9 rounded-xl items-center justify-center mr-3 ${
                    showTransferPicker ? 'bg-emerald-100' : 'bg-slate-200'
                  }`}>
                    <Ionicons name="swap-horizontal" size={20} color={showTransferPicker ? '#059669' : '#475569'} />
                  </View>
                  <View className="flex-1">
                    <Text className={`font-outfit-bold text-[14px] font-bold ${
                      showTransferPicker ? 'text-emerald-700' : 'text-slate-800'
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
                  <View className="mt-3 pt-3 border-t border-emerald-200">
                    <Text className="font-outfit text-[12px] text-slate-500 mb-2">
                      Pilih dompet tujuan:
                    </Text>
                    {transferTargets.map((target) => (
                      <TouchableOpacity
                        key={target.id}
                        activeOpacity={0.7}
                        onPress={() => setSelectedTransferTarget(target)}
                        className={`flex-row items-center justify-between px-3 py-2.5 rounded-xl mb-1.5 ${
                          selectedTransferTarget?.id === target.id
                            ? 'bg-emerald-100 border border-emerald-300'
                            : 'bg-white border border-slate-100'
                        }`}
                      >
                        <View className="flex-row items-center flex-1">
                          <Ionicons
                            name={selectedTransferTarget?.id === target.id ? 'radio-button-on' : 'radio-button-off'}
                            size={18}
                            color={selectedTransferTarget?.id === target.id ? '#059669' : '#CBD5E1'}
                          />
                          <Text className={`font-outfit-bold text-[13px] font-semibold ml-2 ${
                            selectedTransferTarget?.id === target.id ? 'text-emerald-700' : 'text-slate-700'
                          }`}>
                            {target.name}
                          </Text>
                        </View>
                        <Text className="font-inter text-[12px] text-slate-400">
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
                          isDeleting ? 'bg-emerald-400' : 'bg-[#059669] active:bg-[#047857]'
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
                className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 mb-4"
              >
                <View className="flex-row items-center">
                  <View className="w-9 h-9 rounded-xl bg-rose-100 items-center justify-center mr-3">
                    <Ionicons name="exit-outline" size={20} color="#E11D48" />
                  </View>
                  <View className="flex-1">
                    <Text className="font-outfit-bold text-[14px] font-bold text-slate-800">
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
                className="py-3 rounded-2xl bg-slate-100 items-center justify-center active:bg-slate-200"
              >
                <Text className="font-outfit-semibold text-[14px] font-semibold text-slate-700">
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
            <View className="bg-white w-full rounded-[28px] p-6 shadow-2xl border border-slate-100 max-w-[360px]">
              <View className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-100 items-center justify-center mb-4 self-center">
                <Ionicons name="alert-circle" size={28} color="#D97706" />
              </View>

              <Text className="font-outfit-bold text-[18px] font-bold text-slate-900 text-center mb-2">
                Tidak Bisa Dihapus
              </Text>
              <Text className="font-outfit text-[13px] text-slate-500 text-center leading-relaxed mb-6">
                Minimal harus ada <Text className="font-outfit-bold font-bold text-slate-800">1 dompet aktif</Text> di aplikasi untuk mencatat transaksi keuanganmu.
              </Text>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setCannotDeleteWarning(false)}
                className="w-full py-3 rounded-2xl bg-[#006A4E] active:bg-[#00523C] items-center justify-center"
              >
                <Text className="font-outfit-bold text-[14px] font-semibold text-white">
                  Mengerti
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </Modal>
  );
};

export default ManageWalletsModal;
