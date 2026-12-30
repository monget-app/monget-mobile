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

export const AddWalletBottomSheet = ({ visible, onClose, onSuccess }) => {
  const { wallets, addWallet } = useAppStore(
    useShallow((state) => ({
      wallets: state.wallets,
      addWallet: state.addWallet,
    }))
  );
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { sheetContainerStyle } = useAdaptiveLayout();
  const keyboardHeight = useKeyboardInset();
  const reduceMotion = useReduceMotion();

  const [newWalletName, setNewWalletName] = useState('');
  const [newWalletBalance, setNewWalletBalance] = useState('0');
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isBalanceInputFocused, setIsBalanceInputFocused] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Helper untuk format angka di input saldo awal
  const handleBalanceChange = (val) => {
    setErrorMessage('');
    const cleanDigits = val.replace(/\D/g, '');
    if (!cleanDigits || cleanDigits === '0') {
      setNewWalletBalance('0');
    } else {
      const numericVal = parseInt(cleanDigits, 10);
      setNewWalletBalance(String(numericVal));
    }
  };

  const handleClose = () => {
    setNewWalletName('');
    setNewWalletBalance('0');
    setErrorMessage('');
    if (onClose) onClose();
  };

  // Handler tambah dompet baru
  const handleAddWallet = async () => {
    setErrorMessage('');
    const cleanName = newWalletName.trim();
    if (!cleanName) {
      setErrorMessage('Silakan masukkan nama dompet terlebih dahulu.');
      showAlert('Perhatian', 'Silakan masukkan nama dompet terlebih dahulu.');
      return;
    }

    // Cek duplikasi nama dompet aktif
    const isDuplicate = Array.isArray(wallets) && wallets.some(
      (w) => w?.name && w.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (isDuplicate) {
      setErrorMessage(`Dompet dengan nama "${cleanName}" sudah ada.`);
      showAlert('Perhatian', `Dompet dengan nama "${cleanName}" sudah ada.`);
      return;
    }

    const initialAmount = parseInt(newWalletBalance, 10) || 0;

    try {
      setIsSubmitting(true);
      await addWallet(cleanName, initialAmount);
      setNewWalletName('');
      setNewWalletBalance('0');
      setErrorMessage('');
      if (onSuccess) onSuccess();
      if (onClose) onClose();

      showAlert(
        'Sukses Menambahkan Dompet!',
        initialAmount > 0
          ? `Dompet "${cleanName}" ditambahkan (saldo awal ${formatRupiah(initialAmount)})`
          : `Dompet "${cleanName}" berhasil ditambahkan.`
      );
    } catch (error) {
      console.error('[AddWalletBottomSheet Error]', error);
      const msg = error?.message || 'Terjadi kesalahan saat menambahkan dompet.';
      setErrorMessage(msg);
      showAlert('Gagal', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType={reduceMotion ? 'fade' : 'slide'}
      transparent
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ paddingBottom: keyboardHeight }}
        className="flex-1 justify-end bg-slate-900/50"
      >
        <TouchableWithoutFeedback onPress={handleClose}>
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
                Tambah Dompet Baru
              </Text>
              <Text className="text-[12px] font-outfit text-slate-500 dark:text-slate-400 mt-0.5">
                Buat akun atau tempat penyimpanan uang baru.
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleClose}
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
                  isInputFocused ? 'border-emerald-600/70 dark:border-emerald-500 bg-white dark:bg-slate-900' : 'border-slate-200/60 dark:border-slate-700'
                }`}
              >
                <TextInput
                  value={newWalletName}
                  onChangeText={setNewWalletName}
                  onFocus={() => setIsInputFocused(true)}
                  onBlur={() => setIsInputFocused(false)}
                  placeholder="Contoh: BCA, Dompet Fisik, GoPay..."
                  placeholderTextColor="#94A3B8"
                  selectionColor={isDark ? '#34D399' : colors.brand}
                  className="text-[14px] text-slate-900 dark:text-slate-50 font-outfit p-0"
                  style={Platform.OS === 'web' ? { outlineStyle: 'none' } : undefined}
                  autoFocus
                />
              </View>
            </View>

            {/* 2. Field: Nominal / Saldo Awal (Default Rp 0) */}
            <View className="mb-4">
              <Text className="text-[13px] font-outfit-semibold font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Saldo Awal
              </Text>

              <View
                className={`bg-slate-100 dark:bg-slate-800 rounded-2xl px-4 py-3 flex-row items-center border ${
                  isBalanceInputFocused ? 'border-emerald-600/70 dark:border-emerald-500 bg-white dark:bg-slate-900' : 'border-slate-200/60 dark:border-slate-700'
                }`}
              >
                <Text className="font-numeric-bold text-[15px] font-bold text-slate-800 dark:text-slate-100 mr-2">
                  Rp
                </Text>
                <TextInput
                  value={formatInputRupiah(newWalletBalance, '0')}
                  onChangeText={handleBalanceChange}
                  onFocus={() => setIsBalanceInputFocused(true)}
                  onBlur={() => setIsBalanceInputFocused(false)}
                  placeholder="0"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  selectionColor={isDark ? '#34D399' : colors.brand}
                  className="text-[15px] font-numeric-bold font-bold text-slate-900 dark:text-slate-50 p-0 flex-1"
                  style={Platform.OS === 'web' ? { outlineStyle: 'none' } : undefined}
                />
              </View>

              {/* Preset Chips Cepat Tambah Nominal */}
              <View className="flex-row items-center gap-2 mt-2.5">
                {[
                  { label: 'Rp 0', value: 0 },
                  { label: '+100rb', value: 100000 },
                  { label: '+500rb', value: 500000 },
                  { label: '+1 Juta', value: 1000000 },
                ].map((chip, idx) => (
                  <TouchableOpacity
                    key={idx}
                    activeOpacity={0.7}
                    onPress={() => {
                      if (chip.value === 0) {
                        setNewWalletBalance('0');
                      } else {
                        const current = parseInt(newWalletBalance, 10) || 0;
                        setNewWalletBalance(String(current + chip.value));
                      }
                    }}
                    className="bg-slate-100 dark:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700 px-3 py-1.5 rounded-full"
                  >
                    <Text className="text-[11px] font-outfit-medium text-slate-600 dark:text-slate-300">
                      {chip.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Helper teks halus saat saldo awal > 0 */}
              {parseInt(newWalletBalance, 10) > 0 && (
                <Text className="text-[11.5px] font-outfit text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
                  Saldo awal <Text className="font-numeric-semibold font-semibold text-slate-700 dark:text-slate-200">{formatRupiah(parseInt(newWalletBalance, 10))}</Text> otomatis dicatat sebagai pemasukan{' '}
                  <Text className="font-outfit-semibold font-semibold text-slate-700 dark:text-slate-200">Saldo Awal</Text>.
                </Text>
              )}
            </View>
          </ScrollView>

          {/* Action Buttons */}
          <View className="flex-row items-center gap-x-3 pt-2">
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleClose}
              className="flex-1 py-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 items-center justify-center active:bg-slate-200 dark:active:bg-slate-700"
            >
              <Text className="font-outfit-semibold text-[14px] font-semibold text-slate-700 dark:text-slate-200">
                Batal
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              disabled={isSubmitting || !newWalletName.trim()}
              onPress={handleAddWallet}
              className={`flex-1 py-3.5 rounded-2xl items-center justify-center ${
                isSubmitting || !newWalletName.trim()
                  ? 'bg-brand/60 opacity-70'
                  : 'bg-brand active:bg-brand-pressed'
              }`}
            >
              <Text className="font-outfit-bold text-[14px] font-semibold text-white">
                {isSubmitting ? 'Menyimpan...' : 'Simpan Dompet'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default AddWalletBottomSheet;
