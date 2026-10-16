import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../store';
import { formatRupiah } from '../../utils';

/**
 * Konten Form Edit Dompet yang dimount dengan key unik
 * Menghindari anti-pattern setState di useEffect dan memastikan state selalu sinkron saat form dibuka.
 */
const EditWalletContent = ({ wallet, onClose, onSuccess }) => {
  const { wallets, editWallet } = useAppStore();

  const [editedName, setEditedName] = useState(wallet?.name || '');
  const [editedBalance, setEditedBalance] = useState(String(wallet?.balance ?? 0));
  const [isNameFocused, setIsNameFocused] = useState(false);
  const [isBalanceFocused, setIsBalanceFocused] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const notifyUser = (title, message) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}\n\n${message || ''}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleBalanceChange = (val) => {
    setErrorMessage('');
    const cleanDigits = val.replace(/\D/g, '');
    if (!cleanDigits || cleanDigits === '0') {
      setEditedBalance('0');
    } else {
      const numericVal = parseInt(cleanDigits, 10);
      setEditedBalance(String(numericVal));
    }
  };

  const formatDisplayRupiah = (val) => {
    if (!val || val === '0') return '0';
    return String(val).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  const currentBalance = Number(wallet?.balance) || 0;
  const newBalanceNum = parseInt(editedBalance, 10) || 0;
  const delta = newBalanceNum - currentBalance;

  // Handler simpan edit dompet
  const handleSave = async () => {
    if (!wallet) return;

    setErrorMessage('');
    const cleanName = editedName.trim();
    if (!cleanName) {
      setErrorMessage('Nama dompet tidak boleh kosong.');
      notifyUser('Perhatian', 'Nama dompet tidak boleh kosong.');
      return;
    }

    // Cek apakah ada duplikasi nama dengan dompet lain yang aktif
    const isDuplicate = Array.isArray(wallets) && wallets.some(
      (w) => w.id !== wallet.id && w.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (isDuplicate) {
      setErrorMessage(`Dompet dengan nama "${cleanName}" sudah ada.`);
      notifyUser('Perhatian', `Dompet dengan nama "${cleanName}" sudah ada.`);
      return;
    }

    try {
      setIsSubmitting(true);
      await editWallet(wallet.id, cleanName, newBalanceNum);
      setErrorMessage('');

      if (onSuccess) onSuccess();
      if (onClose) onClose();

      if (delta !== 0) {
        notifyUser(
          'Sukses Memperbarui Dompet',
          `Dompet "${cleanName}" berhasil diperbarui. Selisih saldo sebesar ${formatRupiah(Math.abs(delta))} telah dicatat di riwayat sebagai penyesuaian saldo.`
        );
      } else {
        notifyUser('Sukses', `Data dompet "${cleanName}" berhasil diperbarui.`);
      }
    } catch (error) {
      console.error('[EditWalletBottomSheet Error]', error);
      const msg = error?.message || 'Terjadi kesalahan saat menyimpan perubahan dompet.';
      setErrorMessage(msg);
      notifyUser('Gagal', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1 justify-end bg-slate-900/50"
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1" />
      </TouchableWithoutFeedback>

      <View className="bg-white rounded-t-[28px] p-6 shadow-2xl border-t border-slate-100 max-h-[90%]">
        {/* Drag Handle Indicator */}
        <View className="w-10 h-1.5 bg-slate-200 rounded-full self-center mb-4" />

        {/* Header Bottom Sheet */}
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-1 pr-2">
            <Text className="font-outfit-bold text-[19px] font-bold text-slate-900">
              Ubah Dompet
            </Text>
            <Text className="text-[12px] font-outfit text-slate-500 mt-0.5">
              Sesuaikan nama dan nominal saldo dompet ini.
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
          >
            <Ionicons name="close" size={18} color="#64748B" />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} className="mb-2">
          {/* Inline Error Message Banner */}
          {errorMessage ? (
            <View className="bg-rose-50 border border-rose-200/80 rounded-2xl p-3 mb-3.5 flex-row items-center">
              <Ionicons name="alert-circle" size={18} color="#E11D48" />
              <Text className="text-[12px] font-outfit-medium text-rose-700 flex-1 ml-2">
                {errorMessage}
              </Text>
            </View>
          ) : null}

          {/* 1. Field: Nama Dompet */}
          <View className="mb-4">
            <Text className="text-[13px] font-outfit-semibold font-semibold text-slate-700 mb-2">
              Nama Dompet <Text className="text-red-500">*</Text>
            </Text>
            <View
              className={`bg-[#F1F3F9] rounded-2xl px-4 py-3 border ${
                isNameFocused ? 'border-emerald-600/70 bg-white' : 'border-slate-200/60'
              }`}
            >
              <TextInput
                value={editedName}
                onChangeText={(val) => {
                  setErrorMessage('');
                  setEditedName(val);
                }}
                onFocus={() => setIsNameFocused(true)}
                onBlur={() => setIsNameFocused(false)}
                placeholder="Nama dompet..."
                placeholderTextColor="#94A3B8"
                selectionColor="#006A4E"
                className="text-[14px] text-slate-900 font-outfit p-0"
                style={Platform.OS === 'web' ? { outlineStyle: 'none' } : undefined}
              />
            </View>
          </View>

          {/* 2. Field: Nominal Saldo Dompet */}
          <View className="mb-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-[13px] font-outfit-semibold font-semibold text-slate-700">
                Nominal Saldo
              </Text>
              <Text className="text-[11px] font-outfit text-slate-400">
                Saldo saat ini: {formatRupiah(currentBalance)}
              </Text>
            </View>

            <View
              className={`bg-[#F1F3F9] rounded-2xl px-4 py-3 flex-row items-center border ${
                isBalanceFocused ? 'border-emerald-600/70 bg-white' : 'border-slate-200/60'
              }`}
            >
              <Text className="font-outfit-bold text-[15px] font-bold text-slate-800 mr-2">
                Rp
              </Text>
              <TextInput
                value={formatDisplayRupiah(editedBalance)}
                onChangeText={handleBalanceChange}
                onFocus={() => setIsBalanceFocused(true)}
                onBlur={() => setIsBalanceFocused(false)}
                placeholder="0"
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                selectionColor="#006A4E"
                className="text-[15px] font-outfit-bold font-bold text-slate-900 p-0 flex-1"
                style={Platform.OS === 'web' ? { outlineStyle: 'none' } : undefined}
              />
            </View>

            {/* Preset Chips Cepat Atur Nominal */}
            <View className="flex-row items-center flex-wrap gap-2 mt-2.5">
              {[
                {
                  label: 'Sesuai Asal',
                  action: () => setEditedBalance(String(currentBalance)),
                },
                {
                  label: 'Rp 0',
                  action: () => setEditedBalance('0'),
                },
                {
                  label: '+100rb',
                  action: () => {
                    const cur = parseInt(editedBalance, 10) || 0;
                    setEditedBalance(String(cur + 100000));
                  },
                },
                {
                  label: '+500rb',
                  action: () => {
                    const cur = parseInt(editedBalance, 10) || 0;
                    setEditedBalance(String(cur + 500000));
                  },
                },
                {
                  label: '+1 Juta',
                  action: () => {
                    const cur = parseInt(editedBalance, 10) || 0;
                    setEditedBalance(String(cur + 1000000));
                  },
                },
              ].map((chip, idx) => (
                <TouchableOpacity
                  key={idx}
                  activeOpacity={0.7}
                  onPress={chip.action}
                  className="bg-slate-100 active:bg-slate-200 px-3 py-1.5 rounded-full"
                >
                  <Text className="text-[11px] font-outfit-medium text-slate-600">
                    {chip.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* 3. Indikator & Transparansi Perubahan Saldo */}
          {delta !== 0 && (
            <View
              className={`rounded-2xl p-3 mb-4 flex-row items-start border ${
                delta > 0
                  ? 'bg-emerald-50 border-emerald-200/80'
                  : 'bg-amber-50 border-amber-200/80'
              }`}
            >
              <Ionicons
                name={delta > 0 ? 'arrow-up-circle' : 'arrow-down-circle'}
                size={19}
                color={delta > 0 ? '#059669' : '#D97706'}
                style={{ marginTop: 2, marginRight: 8 }}
              />
              <View className="flex-1">
                <Text
                  className={`text-[12px] font-outfit-semibold font-semibold ${
                    delta > 0 ? 'text-emerald-900' : 'text-amber-900'
                  }`}
                >
                  Penyesuaian Saldo: {delta > 0 ? '+' : '-'}
                  {formatRupiah(Math.abs(delta))}
                </Text>
                <Text
                  className={`text-[11px] font-outfit mt-0.5 leading-snug ${
                    delta > 0 ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  Saldo akan {delta > 0 ? 'bertambah' : 'berkurang'}. Perubahan ini akan otomatis dicatat pada riwayat transaksi sebagai{' '}
                  <Text className="font-bold">
                    {delta > 0 ? 'Pemasukan' : 'Pengeluaran'}
                  </Text>{' '}
                  dengan kategori{' '}
                  <Text className="font-bold">{'"Penyesuaian Saldo"'}</Text>.
                </Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Action Buttons */}
        <View className="flex-row items-center gap-x-3 pt-2">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onClose}
            className="flex-1 py-3.5 rounded-2xl bg-slate-100 items-center justify-center active:bg-slate-200"
          >
            <Text className="font-outfit-semibold text-[14px] font-semibold text-slate-700">
              Batal
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            disabled={isSubmitting || !editedName.trim()}
            onPress={handleSave}
            className={`flex-1 py-3.5 rounded-2xl items-center justify-center ${
              isSubmitting || !editedName.trim()
                ? 'bg-slate-300'
                : 'bg-[#006A4E] active:bg-[#00523C]'
            }`}
          >
            <Text className="font-outfit-bold text-[14px] font-semibold text-white">
              {isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

/**
 * Komponen Bottom Sheet untuk Mengubah Data Dompet (Nama & Nominal Saldo)
 */
export const EditWalletBottomSheet = ({ visible, wallet, onClose, onSuccess }) => {
  if (!visible || !wallet) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <EditWalletContent
        key={`${wallet.id}-${wallet.balance}`}
        wallet={wallet}
        onClose={onClose}
        onSuccess={onSuccess}
      />
    </Modal>
  );
};

export default EditWalletBottomSheet;
