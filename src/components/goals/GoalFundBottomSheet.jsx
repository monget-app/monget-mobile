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
import { formatRupiah } from '../../utils';

const formatDisplayRupiah = (val) => {
  if (!val) return '';
  return String(val).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

const DEPOSIT_QUICK_CHIPS = [
  { label: '+100 rb', amount: 100000 },
  { label: '+500 rb', amount: 500000 },
  { label: '+1 jt', amount: 1000000 },
];

const GoalFundContent = ({ goal, mode = 'deposit', onClose, onSuccess }) => {
  const { wallets = [], mutateGoalFunds } = useAppStore();
  const isDeposit = mode === 'deposit';

  const [amount, setAmount] = useState('');
  const [selectedWalletId, setSelectedWalletId] = useState(null); // null = catat manual di target saja
  const [isFocused, setIsFocused] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const collected = Number(goal?.collectedAmount) || 0;
  const remaining = Math.max(0, (Number(goal?.targetAmount) || 0) - collected);

  const handleAmountChange = (val) => {
    setErrorMessage('');
    const cleanDigits = val.replace(/\D/g, '');
    setAmount(cleanDigits);
  };

  const handleAddChip = (addVal) => {
    setErrorMessage('');
    const current = parseInt(amount, 10) || 0;
    setAmount(String(current + addVal));
  };

  const handleSetExact = (exactVal) => {
    setErrorMessage('');
    setAmount(String(Math.max(0, Math.floor(exactVal))));
  };

  const handleSubmit = async () => {
    setErrorMessage('');
    const numericVal = parseInt(amount, 10) || 0;

    if (numericVal <= 0) {
      setErrorMessage('Masukkan nominal dana yang valid (lebih dari Rp 0).');
      return;
    }

    if (!isDeposit && numericVal > collected) {
      setErrorMessage(
        `Maksimal penarikan adalah ${formatRupiah(collected)} sesuai dana yang terkumpul.`
      );
      return;
    }

    if (isDeposit && selectedWalletId) {
      const selectedWallet = wallets.find((w) => w.id === selectedWalletId);
      if (selectedWallet && Number(selectedWallet.balance) < numericVal) {
        setErrorMessage(
          `Saldo dompet ${selectedWallet.name} (${formatRupiah(
            selectedWallet.balance
          )}) tidak mencukupi.`
        );
        return;
      }
    }

    try {
      setIsSubmitting(true);
      await mutateGoalFunds(goal.id, {
        type: mode,
        amount: numericVal,
        walletId: selectedWalletId,
      });

      if (onSuccess) onSuccess();
      if (onClose) onClose();
    } catch (error) {
      console.error('[GoalFundBottomSheet Error]', error);
      setErrorMessage(error?.message || 'Gagal memperbarui dana target.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
      }}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={{ flex: 1 }} />
      </TouchableWithoutFeedback>

      <View className="bg-white rounded-t-[32px] px-5 pt-3 pb-8 shadow-2xl max-h-[90%]">
        {/* Drag Handle */}
        <View className="w-12 h-1.5 bg-slate-200 rounded-full self-center mb-3" />

        {/* Header */}
        <View className="flex-row items-center justify-between pb-3 mb-4 border-b border-slate-100">
          <View className="flex-1 mr-2">
            <Text className="font-outfit-bold text-[19px] font-bold text-slate-900">
              {isDeposit ? 'Tambah Dana Target' : 'Tarik Dana Target'}
            </Text>
            <Text
              numberOfLines={1}
              className="font-outfit text-[12.5px] text-slate-400 mt-0.5"
            >
              {goal?.name} • Terkumpul {formatRupiah(collected)}
            </Text>
          </View>
          <TouchableOpacity
            onPress={onClose}
            hitSlop={8}
            className="w-9 h-9 rounded-full bg-slate-100 items-center justify-center active:bg-slate-200"
          >
            <Ionicons name="close" size={18} color="#475569" />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Error Banner */}
          {Boolean(errorMessage) && (
            <View className="bg-rose-50 border border-rose-200 rounded-xl p-3 flex-row items-center mb-4">
              <Ionicons
                name="alert-circle"
                size={16}
                color="#E11D48"
                style={{ marginRight: 8 }}
              />
              <Text className="text-[12.5px] font-outfit-medium text-rose-700 flex-1">
                {errorMessage}
              </Text>
            </View>
          )}

          {/* 1. Nominal Input */}
          <View className="mb-3">
            <Text className="text-[12.5px] font-outfit-semibold font-semibold text-slate-700 mb-1.5">
              {isDeposit ? 'Nominal Setor (Rp)' : 'Nominal Penarikan (Rp)'}
            </Text>
            <View
              className={`flex-row items-center rounded-2xl px-4 border ${
                isFocused
                  ? 'border-[#059669] bg-white'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              <Text className="font-inter-bold text-[16px] font-bold text-slate-400 mr-2">
                Rp
              </Text>
              <TextInput
                value={formatDisplayRupiah(amount)}
                onChangeText={handleAmountChange}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor="#94A3B8"
                autoFocus
                className="flex-1 py-3.5 font-inter-bold text-[18px] font-bold text-slate-900"
              />
            </View>
          </View>

          {/* 2. Quick Chips */}
          <View className="flex-row flex-wrap items-center mb-5">
            {isDeposit ? (
              <>
                {DEPOSIT_QUICK_CHIPS.map((chip) => (
                  <TouchableOpacity
                    key={chip.label}
                    activeOpacity={0.7}
                    onPress={() => handleAddChip(chip.amount)}
                    className="bg-emerald-50/80 border border-emerald-200/80 px-3 py-1.5 rounded-full mr-2 mb-1.5 active:bg-emerald-100"
                  >
                    <Text className="text-[12px] font-outfit-semibold font-semibold text-[#059669]">
                      {chip.label}
                    </Text>
                  </TouchableOpacity>
                ))}
                {remaining > 0 && (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => handleSetExact(remaining)}
                    className="bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-full mr-2 mb-1.5 active:bg-slate-200"
                  >
                    <Text className="text-[12px] font-outfit-semibold font-semibold text-slate-700">
                      Lunasi ({formatRupiah(remaining)})
                    </Text>
                  </TouchableOpacity>
                )}
              </>
            ) : (
              collected > 0 && (
                <>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => handleSetExact(collected * 0.25)}
                    className="bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-full mr-2 mb-1.5 active:bg-slate-200"
                  >
                    <Text className="text-[12px] font-outfit-semibold font-semibold text-slate-700">
                      25%
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => handleSetExact(collected * 0.5)}
                    className="bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-full mr-2 mb-1.5 active:bg-slate-200"
                  >
                    <Text className="text-[12px] font-outfit-semibold font-semibold text-slate-700">
                      50%
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => handleSetExact(collected)}
                    className="bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-full mr-2 mb-1.5 active:bg-rose-100"
                  >
                    <Text className="text-[12px] font-outfit-semibold font-semibold text-rose-700">
                      Semua ({formatRupiah(collected)})
                    </Text>
                  </TouchableOpacity>
                </>
              )
            )}
          </View>

          {/* 3. Opsi Dompet (Sumber / Tujuan Dana) */}
          <View className="mb-5">
            <Text className="text-[12.5px] font-outfit-semibold font-semibold text-slate-700 mb-2">
              {isDeposit
                ? 'Sumber Dana (Opsional)'
                : 'Kembalikan ke Dompet (Opsional)'}
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="flex-row"
            >
              {/* Opsi Tanpa Potong Dompet */}
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => {
                  setErrorMessage('');
                  setSelectedWalletId(null);
                }}
                className={`px-3.5 py-2.5 rounded-xl border mr-2 ${
                  selectedWalletId === null
                    ? 'bg-emerald-50 border-[#059669]'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <Text
                  className={`text-[12.5px] font-outfit-bold font-bold ${
                    selectedWalletId === null ? 'text-[#059669]' : 'text-slate-700'
                  }`}
                >
                  Catat Manual Saja
                </Text>
                <Text className="text-[10.5px] font-outfit text-slate-400 mt-0.5">
                  Saldo dompet tetap utuh
                </Text>
              </TouchableOpacity>

              {/* Daftar Dompet Aktif */}
              {wallets.map((w) => {
                const isSelected = selectedWalletId === w.id;
                return (
                  <TouchableOpacity
                    key={w.id}
                    activeOpacity={0.75}
                    onPress={() => {
                      setErrorMessage('');
                      setSelectedWalletId(w.id);
                    }}
                    className={`px-3.5 py-2.5 rounded-xl border mr-2 ${
                      isSelected
                        ? 'bg-emerald-50 border-[#059669]'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <Text
                      className={`text-[12.5px] font-outfit-bold font-bold ${
                        isSelected ? 'text-[#059669]' : 'text-slate-800'
                      }`}
                    >
                      {w.name}
                    </Text>
                    <Text className="text-[10.5px] font-inter text-slate-400 mt-0.5">
                      {formatRupiah(w.balance)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text className="text-[11px] font-outfit text-slate-400 mt-2">
              {selectedWalletId === null
                ? 'Cocok jika tabungan disimpan terpisah (mis. reksadana/deposito).'
                : isDeposit
                ? 'Saldo dompet terpilih akan otomatis terpotong dan tercatat di Riwayat.'
                : 'Dana yang ditarik akan otomatis ditambahkan ke saldo dompet terpilih.'}
            </Text>
          </View>

          {/* 4. Submit Button */}
          <TouchableOpacity
            activeOpacity={0.85}
            disabled={isSubmitting}
            onPress={handleSubmit}
            className={`rounded-2xl py-3.5 items-center justify-center flex-row shadow-sm ${
              isSubmitting
                ? 'bg-slate-400'
                : isDeposit
                ? 'bg-[#059669] active:bg-emerald-700'
                : 'bg-slate-900 active:bg-slate-800'
            }`}
          >
            <Text className="font-outfit-bold text-[15px] font-bold text-white">
              {isSubmitting
                ? 'Memproses...'
                : isDeposit
                ? 'Simpan Tambah Dana'
                : 'Tarik Dana Sekarang'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
};

export const GoalFundBottomSheet = ({
  visible = false,
  goal = null,
  mode = 'deposit',
  onClose,
  onSuccess,
}) => {
  if (!visible || !goal) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <GoalFundContent
        key={`${mode}-${goal.id}`}
        goal={goal}
        mode={mode}
        onClose={onClose}
        onSuccess={onSuccess}
      />
    </Modal>
  );
};

export default GoalFundBottomSheet;
