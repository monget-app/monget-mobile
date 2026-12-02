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
import { useAppStore } from '../../store';
import { formatInputRupiah, formatRupiah, showAlert } from '../../utils';

export const AddWalletBottomSheet = ({ visible, onClose, onSuccess }) => {
  const { wallets, addWallet } = useAppStore();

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
          ? `Dompet "${cleanName}" dengan saldo awal ${formatRupiah(initialAmount)} berhasil ditambahkan dan dicatat di riwayat sebagai pemasukan ("Saldo Awal").`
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
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 justify-end bg-slate-900/50"
      >
        <TouchableWithoutFeedback onPress={handleClose}>
          <View className="flex-1" />
        </TouchableWithoutFeedback>

        <View className="bg-white rounded-t-[28px] p-6 shadow-2xl border-t border-slate-100 max-h-[90%]">
          {/* Drag Handle Indicator */}
          <View className="w-10 h-1.5 bg-slate-200 rounded-full self-center mb-4" />

          {/* Header Bottom Sheet */}
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-1 pr-2">
              <Text className="font-outfit-bold text-[19px] font-bold text-slate-900">
                Tambah Dompet Baru
              </Text>
              <Text className="text-[12px] font-outfit text-slate-500 mt-0.5">
                Buat akun atau tempat penyimpanan uang baru.
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleClose}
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
                  isInputFocused ? 'border-emerald-600/70 bg-white' : 'border-slate-200/60'
                }`}
              >
                <TextInput
                  value={newWalletName}
                  onChangeText={setNewWalletName}
                  onFocus={() => setIsInputFocused(true)}
                  onBlur={() => setIsInputFocused(false)}
                  placeholder="Contoh: BCA, Dompet Fisik, GoPay..."
                  placeholderTextColor="#94A3B8"
                  selectionColor="#006A4E"
                  className="text-[14px] text-slate-900 font-outfit p-0"
                  style={Platform.OS === 'web' ? { outlineStyle: 'none' } : undefined}
                  autoFocus
                />
              </View>
            </View>

            {/* 2. Field: Nominal / Saldo Awal (Default Rp 0) */}
            <View className="mb-4">
              <Text className="text-[13px] font-outfit-semibold font-semibold text-slate-700 mb-2">
                Saldo Awal
              </Text>

              <View
                className={`bg-[#F1F3F9] rounded-2xl px-4 py-3 flex-row items-center border ${
                  isBalanceInputFocused ? 'border-emerald-600/70 bg-white' : 'border-slate-200/60'
                }`}
              >
                <Text className="font-inter-bold text-[15px] font-bold text-slate-800 mr-2">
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
                  selectionColor="#006A4E"
                  className="text-[15px] font-inter-bold font-bold text-slate-900 p-0 flex-1"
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
                    className="bg-slate-100 active:bg-slate-200 px-3 py-1.5 rounded-full"
                  >
                    <Text className="text-[11px] font-outfit-medium text-slate-600">
                      {chip.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Helper teks halus saat saldo awal > 0 */}
              {parseInt(newWalletBalance, 10) > 0 && (
                <Text className="text-[11.5px] font-outfit text-slate-500 mt-3 leading-relaxed">
                  Saldo awal <Text className="font-inter-semibold font-semibold text-slate-700">{formatRupiah(parseInt(newWalletBalance, 10))}</Text> otomatis dicatat sebagai pemasukan{' '}
                  <Text className="font-outfit-semibold font-semibold text-slate-700">Saldo Awal</Text>.
                </Text>
              )}
            </View>
          </ScrollView>

          {/* Action Buttons */}
          <View className="flex-row items-center gap-x-3 pt-2">
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleClose}
              className="flex-1 py-3.5 rounded-2xl bg-slate-100 items-center justify-center active:bg-slate-200"
            >
              <Text className="font-outfit-semibold text-[14px] font-semibold text-slate-700">
                Batal
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              disabled={isSubmitting || !newWalletName.trim()}
              onPress={handleAddWallet}
              className={`flex-1 py-3.5 rounded-2xl items-center justify-center ${
                isSubmitting || !newWalletName.trim()
                  ? 'bg-[#006A4E]/60 opacity-70'
                  : 'bg-[#006A4E] active:bg-[#00523C]'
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
