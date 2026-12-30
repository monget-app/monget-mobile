import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';
import { useAppStore } from '../../store';
import { useReduceMotion, useKeyboardInset, useAdaptiveLayout } from '../../hooks';
import { colors } from '../../theme/colors';
import { formatInputRupiah, formatRupiah, showAlert } from '../../utils';

/**
 * Konten Form Edit Dompet yang dimount dengan key unik
 * Menghindari anti-pattern setState di useEffect dan memastikan state selalu sinkron saat form dibuka.
 */
const EditWalletContent = ({ wallet, onClose, onSuccess }) => {
  const { wallets, editWallet } = useAppStore(
    useShallow((state) => ({
      wallets: state.wallets,
      editWallet: state.editWallet,
    }))
  );
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { sheetContainerStyle } = useAdaptiveLayout();
  const keyboardHeight = useKeyboardInset();

  const [editedName, setEditedName] = useState(wallet?.name || '');
  const [editedBalance, setEditedBalance] = useState(String(wallet?.balance ?? 0));
  const [isNameFocused, setIsNameFocused] = useState(false);
  const [isBalanceFocused, setIsBalanceFocused] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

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
      showAlert('Perhatian', 'Nama dompet tidak boleh kosong.');
      return;
    }

    // Cek apakah ada duplikasi nama dengan dompet lain yang aktif
    const isDuplicate = Array.isArray(wallets) && wallets.some(
      (w) => w.id !== wallet.id && w.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (isDuplicate) {
      setErrorMessage(`Dompet dengan nama "${cleanName}" sudah ada.`);
      showAlert('Perhatian', `Dompet dengan nama "${cleanName}" sudah ada.`);
      return;
    }

    try {
      setIsSubmitting(true);
      await editWallet(wallet.id, cleanName, newBalanceNum);
      setErrorMessage('');

      if (onSuccess) onSuccess();
      if (onClose) onClose();

      if (delta !== 0) {
        showAlert(
          'Sukses Memperbarui Dompet',
          `Dompet "${cleanName}" berhasil diperbarui. Selisih saldo sebesar ${formatRupiah(Math.abs(delta))} telah dicatat di riwayat sebagai penyesuaian saldo.`
        );
      } else {
        showAlert('Sukses', `Data dompet "${cleanName}" berhasil diperbarui.`);
      }
    } catch (error) {
      console.error('[EditWalletBottomSheet Error]', error);
      const msg = error?.message || 'Terjadi kesalahan saat menyimpan perubahan dompet.';
      setErrorMessage(msg);
      showAlert('Gagal', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ paddingBottom: keyboardHeight }}
      className="flex-1 justify-end bg-slate-900/50"
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1" />
      </TouchableWithoutFeedback>

      <View
        style={[
          { paddingBottom: keyboardHeight > 0 ? 16 : Math.max(insets.bottom + 20, 24) },
          sheetContainerStyle,
        ]}
        className="bg-white dark:bg-slate-900 rounded-t-[28px] px-6 pt-6 shadow-2xl border-t border-slate-100 dark:border-slate-800 max-h-[90%]"
      >
        {/* Drag Handle Indicator */}
        <View className="w-10 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full self-center mb-4" />

        {/* Header Bottom Sheet */}
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-1 pr-2">
            <Text className="font-outfit-bold text-[19px] font-bold text-slate-900 dark:text-slate-50">
              Ubah Dompet
            </Text>
            <Text className="text-[12px] font-outfit text-slate-500 dark:text-slate-400 mt-0.5">
              Sesuaikan nama dan nominal saldo dompet ini.
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Tutup"
            hitSlop={8}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700 items-center justify-center"
          >
            <Ionicons name="close" size={18} color={isDark ? '#CBD5E1' : '#64748B'} />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          className="mb-2"
        >
          {/* Inline Error Message Banner */}
          {errorMessage ? (
            <View className="bg-rose-50 dark:bg-rose-950/60 border border-rose-200/80 dark:border-rose-800 rounded-2xl p-3 mb-3.5 flex-row items-center">
              <Ionicons name="alert-circle" size={18} color={isDark ? '#FB7185' : '#E11D48'} />
              <Text className="text-[12px] font-outfit-medium text-rose-700 dark:text-rose-300 flex-1 ml-2">
                {errorMessage}
              </Text>
            </View>
          ) : null}

          {/* 1. Field: Nama Dompet */}
          <View className="mb-4">
            <Text className="text-[13px] font-outfit-semibold font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Nama Dompet <Text className="text-red-500">*</Text>
            </Text>
            <View
              className={`bg-slate-100 dark:bg-slate-800 rounded-2xl px-4 py-3 border ${
                isNameFocused ? 'border-emerald-600/70 dark:border-emerald-500 bg-white dark:bg-slate-900' : 'border-slate-200/60 dark:border-slate-700'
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
                selectionColor={isDark ? '#34D399' : colors.brand}
                className="text-[14px] text-slate-900 dark:text-slate-50 font-outfit p-0"
                style={Platform.OS === 'web' ? { outlineStyle: 'none' } : undefined}
              />
            </View>
          </View>

          {/* 2. Field: Nominal Saldo Dompet */}
          <View className="mb-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-[13px] font-outfit-semibold font-semibold text-slate-700 dark:text-slate-300">
                Nominal Saldo
              </Text>
              <Text className="text-[11px] font-outfit text-slate-400">
                Saldo saat ini: {formatRupiah(currentBalance)}
              </Text>
            </View>

            <View
              className={`bg-slate-100 dark:bg-slate-800 rounded-2xl px-4 py-3 flex-row items-center border ${
                isBalanceFocused ? 'border-emerald-600/70 dark:border-emerald-500 bg-white dark:bg-slate-900' : 'border-slate-200/60 dark:border-slate-700'
              }`}
            >
              <Text className="font-numeric-bold text-[15px] font-bold text-slate-800 dark:text-slate-100 mr-2">
                Rp
              </Text>
              <TextInput
                value={formatInputRupiah(editedBalance, '0')}
                onChangeText={handleBalanceChange}
                onFocus={() => setIsBalanceFocused(true)}
                onBlur={() => setIsBalanceFocused(false)}
                placeholder="0"
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                selectionColor={isDark ? '#34D399' : colors.brand}
                className="text-[15px] font-numeric-bold font-bold text-slate-900 dark:text-slate-50 p-0 flex-1"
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
                  className="bg-slate-100 dark:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700 px-3 py-1.5 rounded-full"
                >
                  <Text className="text-[11px] font-outfit-medium text-slate-600 dark:text-slate-300">
                    {chip.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Helper teks halus saat ada selisih saldo */}
            {delta !== 0 && (
              <Text className="text-[11.5px] font-outfit text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
                Selisih{' '}
                <Text
                  className={`font-numeric-semibold font-semibold ${
                    delta > 0 ? 'text-primary dark:text-emerald-400' : 'text-warning dark:text-amber-400'
                  }`}
                >
                  {delta > 0 ? '+' : '-'}
                  {formatRupiah(Math.abs(delta))}
                </Text>{' '}
                otomatis dicatat sebagai {delta > 0 ? 'Pemasukan' : 'Pengeluaran'} (Penyesuaian Saldo).
              </Text>
            )}
          </View>
        </ScrollView>

        {/* Action Buttons */}
        <View className="flex-row items-center gap-x-3 pt-2">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onClose}
            className="flex-1 py-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 items-center justify-center active:bg-slate-200 dark:active:bg-slate-700"
          >
            <Text className="font-outfit-semibold text-[14px] font-semibold text-slate-700 dark:text-slate-200">
              Batal
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            disabled={isSubmitting || !editedName.trim()}
            onPress={handleSave}
            className={`flex-1 py-3.5 rounded-2xl items-center justify-center ${
              isSubmitting || !editedName.trim()
                ? 'bg-slate-300 dark:bg-slate-700'
                : 'bg-brand active:bg-brand-pressed'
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
  const reduceMotion = useReduceMotion();
  if (!visible || !wallet) return null;

  return (
    <Modal
      visible={visible}
      animationType={reduceMotion ? 'fade' : 'slide'}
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
