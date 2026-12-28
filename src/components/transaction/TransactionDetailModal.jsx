import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { formatRupiah } from '../../utils';
import { colors } from '../../theme/colors';

/**
 * Bottom Sheet Detail Ringkas Transaksi
 * Menampilkan detail lengkap transaksi saat item di-tap di Riwayat/Beranda,
 * dengan opsi untuk Ubah (buka Numpad Mode Edit) atau Hapus (Reverse Saldo).
 */
export const TransactionDetailModal = ({
  visible = false,
  transaction = null,
  onClose,
  onEdit,
  onDelete,
}) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!transaction) return null;

  const isExpense = transaction.type === 'expense';
  const isTransfer = transaction.type === 'transfer';
  const isIncome = transaction.type === 'income';

  const numericAmount = Math.abs(Number(transaction.amount)) || 0;

  // Cek apakah transaksi ini merupakan penutupan dompet (sistem)
  const isClosure =
    transaction.category_name === 'Penutupan Dompet' ||
    transaction.category_name === 'Transfer Penutupan' ||
    (transaction.note &&
      (transaction.note.toLowerCase().includes('penutupan dompet') ||
        transaction.note.toLowerCase().includes('transfer penutupan')));

  // Format tanggal & jam
  const txDate = transaction.date ? new Date(transaction.date) : new Date();
  const formattedDate = txDate.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const formattedTime = txDate.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const deleteTitle = isClosure ? 'Hapus Riwayat Penutupan?' : 'Hapus Transaksi?';
  const deleteMessage = isClosure
    ? 'Transaksi penutupan dompet tidak dapat diubah. Jika dihapus, catatan riwayat penutupan ini akan hilang permanen tanpa memulihkan saldo ke dompet yang sudah ditutup.'
    : 'Saldo dompet terkait akan otomatis disesuaikan kembali seperti sebelum transaksi ini dicatat.';

  const handleClose = () => {
    setShowDeleteConfirm(false);
    if (onClose) onClose();
  };

  const handleRequestClose = () => {
    if (showDeleteConfirm) {
      setShowDeleteConfirm(false);
      return;
    }
    handleClose();
  };

  // Handler konfirmasi hapus (in-app modal)
  const handleDeletePress = () => {
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = () => {
    setShowDeleteConfirm(false);
    if (onDelete) {
      onDelete(transaction);
    }
  };

  const handleEditPress = () => {
    if (onEdit) {
      onEdit(transaction);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleRequestClose}
    >
      <TouchableWithoutFeedback onPress={handleRequestClose}>
        <View className="flex-1 bg-slate-900/50 justify-end">
          <TouchableWithoutFeedback>
            <View className="bg-white dark:bg-slate-900 border-t border-transparent dark:border-slate-800 rounded-t-[32px] px-5 pt-3 pb-8 shadow-2xl">
              {/* Drag Handle Indicator */}
              <View className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full self-center mb-3" />

              {/* Header: Title & Close Button */}
              <View className="flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
                <Text className="text-[17px] font-outfit-bold font-bold text-slate-900 dark:text-slate-50">
                  Rincian Transaksi
                </Text>
                <TouchableOpacity
                  onPress={handleClose}
                  hitSlop={8}
                  className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center"
                >
                  <Ionicons name="close" size={18} color={isDark ? '#CBD5E1' : '#64748B'} />
                </TouchableOpacity>
              </View>

              {/* Nominal & Type Card */}
              <View className="bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-700 rounded-2xl p-4 items-center mb-4">
                <View
                  className={`px-3 py-1 rounded-full mb-2 flex-row items-center ${
                    isExpense
                      ? 'bg-rose-100 dark:bg-rose-950/70'
                      : isIncome
                      ? 'bg-emerald-100 dark:bg-emerald-950/70'
                      : 'bg-indigo-100 dark:bg-indigo-950/70'
                  }`}
                >
                  <Ionicons
                    name={
                      isExpense
                        ? 'arrow-down-circle'
                        : isIncome
                        ? 'arrow-up-circle'
                        : 'swap-horizontal'
                    }
                    size={14}
                    color={
                      isExpense
                        ? isDark ? '#FB7185' : '#E11D48'
                        : isIncome
                        ? isDark ? '#34D399' : colors.primary
                        : isDark ? '#818CF8' : '#4F46E5'
                    }
                    style={{ marginRight: 5 }}
                  />
                  <Text
                    className={`text-[11px] font-outfit-bold font-bold uppercase tracking-wider ${
                      isExpense
                        ? 'text-rose-700 dark:text-rose-300'
                        : isIncome
                        ? 'text-emerald-800 dark:text-emerald-300'
                        : 'text-indigo-700 dark:text-indigo-300'
                    }`}
                  >
                    {isExpense
                      ? 'Pengeluaran'
                      : isIncome
                      ? 'Pemasukan'
                      : 'Transfer Antar Dompet'}
                  </Text>
                </View>

                <Text
                  className={`text-[32px] font-inter-bold font-bold ${
                    isExpense
                      ? 'text-rose-600 dark:text-rose-400'
                      : isIncome
                      ? 'text-brand dark:text-emerald-400'
                      : 'text-indigo-600 dark:text-indigo-400'
                  }`}
                >
                  {isExpense ? '-' : isIncome ? '+' : '⇄'} {formatRupiah(numericAmount)}
                </Text>
              </View>

              {/* Detail Info List Card */}
              <View className="bg-white dark:bg-slate-800/70 border border-slate-100 dark:border-slate-700 rounded-2xl p-4 mb-5 shadow-xs gap-y-3">
                {/* 1. Kategori (Jika bukan transfer) */}
                {!isTransfer && (
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center">
                      <Ionicons
                        name="pricetag-outline"
                        size={16}
                        color={isDark ? '#94A3B8' : '#64748B'}
                        style={{ marginRight: 8 }}
                      />
                      <Text className="text-[13px] font-outfit text-slate-500 dark:text-slate-400">
                        Kategori
                      </Text>
                    </View>
                    <Text
                      numberOfLines={1}
                      ellipsizeMode="tail"
                      className="text-[13px] font-outfit-semibold font-semibold text-slate-900 dark:text-slate-50 max-w-[65%]"
                    >
                      {transaction.category_name || 'Umum'}
                    </Text>
                  </View>
                )}

                {/* 2. Dompet */}
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center">
                    <Ionicons
                      name="wallet-outline"
                      size={16}
                      color={isDark ? '#94A3B8' : '#64748B'}
                      style={{ marginRight: 8 }}
                    />
                    <Text className="text-[13px] font-outfit text-slate-500 dark:text-slate-400">
                      {isTransfer ? 'Alur Transfer' : 'Dompet Sumber'}
                    </Text>
                  </View>
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    className="text-[13px] font-outfit-semibold font-semibold text-slate-900 dark:text-slate-50 max-w-[65%]"
                  >
                    {isTransfer
                      ? `${transaction.wallet_name || 'Dompet Asal'} ➔ ${
                          transaction.to_wallet_name || 'Dompet Tujuan'
                        }`
                      : transaction.wallet_name || 'Dompet Utama'}
                  </Text>
                </View>

                {/* 3. Catatan */}
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center">
                    <Ionicons
                      name="document-text-outline"
                      size={16}
                      color={isDark ? '#94A3B8' : '#64748B'}
                      style={{ marginRight: 8 }}
                    />
                    <Text className="text-[13px] font-outfit text-slate-500 dark:text-slate-400">
                      Catatan
                    </Text>
                  </View>
                  <Text
                    className="text-[13px] font-outfit-medium text-slate-800 dark:text-slate-200 max-w-[60%] text-right"
                    numberOfLines={2}
                  >
                    {transaction.note || transaction.notes || '-'}
                  </Text>
                </View>

                {/* 4. Waktu & Tanggal */}
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center">
                    <Ionicons
                      name="time-outline"
                      size={16}
                      color={isDark ? '#94A3B8' : '#64748B'}
                      style={{ marginRight: 8 }}
                    />
                    <Text className="text-[13px] font-outfit text-slate-500 dark:text-slate-400">
                      Waktu
                    </Text>
                  </View>
                  <Text className="text-[12px] font-outfit text-slate-700 dark:text-slate-300">
                    {formattedDate} • {formattedTime}
                  </Text>
                </View>
              </View>

              {/* Action Buttons: Ubah & Hapus */}
              <View className="gap-y-2.5">
                {/* Info Penutupan Dompet atau Tombol Ubah Transaksi */}
                {isClosure ? (
                  <Text className="text-[12px] font-outfit text-slate-500 dark:text-slate-400 text-center py-2 px-3 leading-4">
                    Transaksi penutupan dompet tidak dapat diubah karena dompet terkait sudah dinonaktifkan.
                  </Text>
                ) : (
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handleEditPress}
                    className="w-full py-3.5 bg-brand rounded-2xl flex-row items-center justify-center shadow-sm active:opacity-90"
                  >
                    <Ionicons
                      name="pencil"
                      size={17}
                      color="#FFFFFF"
                      style={{ marginRight: 8 }}
                    />
                    <Text className="text-white font-outfit-bold font-bold text-[15px]">
                      Ubah Transaksi
                    </Text>
                  </TouchableOpacity>
                )}

                {/* Tombol Hapus Transaksi */}
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={handleDeletePress}
                  className="w-full py-3 rounded-2xl flex-row items-center justify-center border border-rose-200 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/50 active:bg-rose-100 dark:active:bg-rose-950"
                >
                  <Ionicons
                    name="trash-outline"
                    size={17}
                    color={isDark ? '#FB7185' : '#E11D48'}
                    style={{ marginRight: 6 }}
                  />
                  <Text className="text-rose-600 dark:text-rose-400 font-outfit-semibold font-semibold text-[14px]">
                    Hapus Transaksi
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>

          {/* Modal Konfirmasi Hapus Transaksi (In-App) */}
          {showDeleteConfirm && (
            <View className="absolute inset-0 bg-slate-900/60 items-center justify-center p-6 z-50">
              <TouchableWithoutFeedback onPress={() => setShowDeleteConfirm(false)}>
                <View className="absolute inset-0" />
              </TouchableWithoutFeedback>

              <View className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[28px] p-6 w-full max-w-[360px] shadow-2xl">
                <View className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-100 dark:border-rose-800 items-center justify-center self-center mb-3.5">
                  <Ionicons
                    name="trash-outline"
                    size={24}
                    color={isDark ? '#FB7185' : '#E11D48'}
                  />
                </View>

                <Text className="font-outfit-bold text-[17px] font-bold text-slate-900 dark:text-slate-50 text-center mb-1.5">
                  {deleteTitle}
                </Text>

                <Text className="font-outfit text-[13px] text-slate-500 dark:text-slate-400 text-center leading-relaxed mb-5">
                  {deleteMessage}
                </Text>

                <View className="flex-row gap-x-2.5">
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => setShowDeleteConfirm(false)}
                    className="flex-1 bg-slate-100 dark:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700 py-3 rounded-xl items-center justify-center"
                  >
                    <Text className="font-outfit-bold text-[14px] font-bold text-slate-700 dark:text-slate-200">
                      Batal
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handleConfirmDelete}
                    className="flex-1 bg-[#E11D48] active:bg-[#BE123C] py-3 rounded-xl items-center justify-center"
                  >
                    <Text className="font-outfit-bold text-[14px] font-bold text-white">
                      Ya, Hapus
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

export default TransactionDetailModal;