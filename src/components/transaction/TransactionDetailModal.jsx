import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatRupiah } from '../../utils';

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

  // Handler konfirmasi hapus
  const handleDeletePress = () => {
    const title = isClosure ? 'Hapus Riwayat Penutupan?' : 'Hapus Transaksi?';
    const message = isClosure
      ? 'Transaksi penutupan dompet tidak dapat diubah. Jika dihapus, catatan riwayat penutupan ini akan hilang permanen tanpa memulihkan saldo ke dompet yang sudah ditutup.'
      : 'Saldo dompet terkait akan otomatis disesuaikan kembali seperti sebelum transaksi ini dicatat.';

    if (Platform.OS === 'web') {
      const confirmed = window.confirm(
        `${title}\n\n${message}`
      );
      if (confirmed && onDelete) {
        onDelete(transaction);
      }
    } else {
      Alert.alert(
        title,
        message,
        [
          { text: 'Batal', style: 'cancel' },
          {
            text: 'Hapus',
            style: 'destructive',
            onPress: () => {
              if (onDelete) onDelete(transaction);
            },
          },
        ]
      );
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
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1 bg-slate-900/50 justify-end">
          <TouchableWithoutFeedback>
            <View className="bg-white rounded-t-[32px] px-5 pt-3 pb-8 shadow-2xl">
              {/* Drag Handle Indicator */}
              <View className="w-12 h-1.5 bg-slate-200 rounded-full self-center mb-3" />

              {/* Header: Title & Close Button */}
              <View className="flex-row items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <Text className="text-[17px] font-outfit-bold font-bold text-slate-900">
                  Rincian Transaksi
                </Text>
                <TouchableOpacity
                  onPress={onClose}
                  hitSlop={8}
                  className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
                >
                  <Ionicons name="close" size={18} color="#64748B" />
                </TouchableOpacity>
              </View>

              {/* Nominal & Type Card */}
              <View className="bg-slate-50 border border-slate-100 rounded-2xl p-4 items-center mb-4">
                <View
                  className={`px-3 py-1 rounded-full mb-2 flex-row items-center ${
                    isExpense
                      ? 'bg-rose-100'
                      : isIncome
                      ? 'bg-emerald-100'
                      : 'bg-indigo-100'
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
                        ? '#E11D48'
                        : isIncome
                        ? '#059669'
                        : '#4F46E5'
                    }
                    style={{ marginRight: 5 }}
                  />
                  <Text
                    className={`text-[11px] font-outfit-bold font-bold uppercase tracking-wider ${
                      isExpense
                        ? 'text-rose-700'
                        : isIncome
                        ? 'text-emerald-800'
                        : 'text-indigo-700'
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
                      ? 'text-rose-600'
                      : isIncome
                      ? 'text-[#006A4E]'
                      : 'text-indigo-600'
                  }`}
                >
                  {isExpense ? '-' : isIncome ? '+' : '⇄'} {formatRupiah(numericAmount)}
                </Text>
              </View>

              {/* Detail Info List Card */}
              <View className="bg-white border border-slate-100 rounded-2xl p-4 mb-5 shadow-xs gap-y-3">
                {/* 1. Kategori (Jika bukan transfer) */}
                {!isTransfer && (
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center">
                      <Ionicons
                        name="pricetag-outline"
                        size={16}
                        color="#64748B"
                        style={{ marginRight: 8 }}
                      />
                      <Text className="text-[13px] font-outfit text-slate-500">
                        Kategori
                      </Text>
                    </View>
                    <Text
                      numberOfLines={1}
                      ellipsizeMode="tail"
                      className="text-[13px] font-outfit-semibold font-semibold text-slate-900 max-w-[65%]"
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
                      color="#64748B"
                      style={{ marginRight: 8 }}
                    />
                    <Text className="text-[13px] font-outfit text-slate-500">
                      {isTransfer ? 'Alur Transfer' : 'Dompet Sumber'}
                    </Text>
                  </View>
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    className="text-[13px] font-outfit-semibold font-semibold text-slate-900 max-w-[65%]"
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
                      color="#64748B"
                      style={{ marginRight: 8 }}
                    />
                    <Text className="text-[13px] font-outfit text-slate-500">
                      Catatan
                    </Text>
                  </View>
                  <Text
                    className="text-[13px] font-outfit-medium text-slate-800 max-w-[60%] text-right"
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
                      color="#64748B"
                      style={{ marginRight: 8 }}
                    />
                    <Text className="text-[13px] font-outfit text-slate-500">
                      Waktu
                    </Text>
                  </View>
                  <Text className="text-[12px] font-outfit text-slate-700">
                    {formattedDate} • {formattedTime}
                  </Text>
                </View>
              </View>

              {/* Action Buttons: Ubah & Hapus */}
              <View className="gap-y-2.5">
                {/* Tombol Ubah Transaksi (Disembunyikan jika transaksi penutupan dompet) */}
                {isClosure ? (
                  <View className="bg-amber-50 border border-amber-200/90 rounded-2xl p-3 flex-row items-center">
                    <Ionicons
                      name="information-circle"
                      size={18}
                      color="#D97706"
                      style={{ marginRight: 8 }}
                    />
                    <Text className="text-[12px] font-outfit text-amber-900 flex-1 leading-4">
                      Transaksi penutupan dompet tidak dapat diubah karena dompet terkait sudah dinonaktifkan.
                    </Text>
                  </View>
                ) : (
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handleEditPress}
                    className="w-full py-3.5 bg-[#006A4E] rounded-2xl flex-row items-center justify-center shadow-sm active:opacity-90"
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
                  className="w-full py-3 rounded-2xl flex-row items-center justify-center border border-rose-200 bg-rose-50/70 active:bg-rose-100"
                >
                  <Ionicons
                    name="trash-outline"
                    size={17}
                    color="#E11D48"
                    style={{ marginRight: 6 }}
                  />
                  <Text className="text-rose-600 font-outfit-semibold font-semibold text-[14px]">
                    Hapus Transaksi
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

export default TransactionDetailModal;