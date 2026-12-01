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
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../store';
import { formatRupiah } from '../../utils';

const formatDisplayRupiah = (val) => {
  if (!val) return '';
  return String(val).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

const DEPOSIT_QUICK_CHIPS = [
  { label: '+100rb', amount: 100000 },
  { label: '+500rb', amount: 500000 },
  { label: '+1jt', amount: 1000000 },
];

/**
 * Komponen tunggal reusable untuk mencatat penambahan & pengurangan dana Target Masa Depan.
 * Dipanggil secara konsisten dari Kartu Target di Beranda maupun Halaman Target Masa Depan.
 */
const GoalFundContent = ({ goal, onClose, onEdit, onSuccess }) => {
  const {
    wallets = [],
    goalFundPref,
    setGoalFundPref,
    mutateGoalFunds,
  } = useAppStore();

  const collected = Number(goal?.collectedAmount) || 0;
  const targetAmount = Number(goal?.targetAmount) || 0;
  const canWithdraw = collected > 0;
  const hasFundedWallet = wallets.some((w) => (Number(w.balance) || 0) > 0);

  // Tab "+ Tambah" aktif secara default
  const [activeMode, setActiveMode] = useState('deposit'); // 'deposit' | 'withdraw'
  const isDeposit = activeMode === 'deposit';

  const [amount, setAmount] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  // Tentukan dompet awal: prioritaskan dompet terakhir yang disimpan di preferensi (selama masih ada & cocok)
  const savedWalletObj =
    goalFundPref?.lastWalletId &&
    wallets.find((w) => w.id === goalFundPref.lastWalletId);
  const firstFundedWallet =
    wallets.find((w) => (Number(w.balance) || 0) > 0) || null;
  const fallbackWallet = firstFundedWallet || wallets[0] || null;

  const initialWallet =
    savedWalletObj && (Number(savedWalletObj.balance) || 0) > 0
      ? savedWalletObj
      : fallbackWallet;

  // Toggle dompet: Default ON (Pay Yourself First) mengikuti preferensi tersimpan,
  // KECUALI bila belum ada dompet atau seluruh dompet bersaldo Rp 0 saat mode Tambah -> otomatis OFF.
  const savedUseWalletPref = goalFundPref?.useWallet ?? true;
  const initialUseWallet =
    wallets.length === 0 || !hasFundedWallet ? false : Boolean(savedUseWalletPref);

  const [useWallet, setUseWallet] = useState(initialUseWallet);
  const [selectedWalletId, setSelectedWalletId] = useState(
    initialWallet ? initialWallet.id : null
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const numericVal = parseInt(amount, 10) || 0;
  const activeWalletId = useWallet ? selectedWalletId : null;
  const selectedWallet = wallets.find((w) => w.id === activeWalletId) || null;

  // Validasi real-time untuk mengunci tombol simpan secara otomatis bila tidak valid
  let validationWarning = '';
  if (numericVal > 0) {
    if (!isDeposit && numericVal > collected) {
      validationWarning = `Nominal melebihi dana terkumpul (${formatRupiah(collected)}).`;
    } else if (
      isDeposit &&
      selectedWallet &&
      numericVal > (Number(selectedWallet.balance) || 0)
    ) {
      validationWarning = `Saldo ${selectedWallet.name} (${formatRupiah(
        selectedWallet.balance
      )}) tidak mencukupi.`;
    }
  }

  const displayedError = submitError || validationWarning;
  const isActionDisabled =
    isSubmitting ||
    numericVal <= 0 ||
    Boolean(validationWarning) ||
    (useWallet && !selectedWallet);

  const handleModeSwitch = (nextMode) => {
    if (nextMode === 'withdraw' && !canWithdraw) return;
    if (nextMode === activeMode) return;

    setSubmitError('');
    setAmount('');
    setActiveMode(nextMode);

    // Pengecualian dompet kosong: bila masuk ke "+ Tambah" & semua dompet Rp 0, pastikan toggle OFF
    if (nextMode === 'deposit' && (wallets.length === 0 || !hasFundedWallet)) {
      setUseWallet(false);
    } else if (nextMode === 'withdraw' && wallets.length > 0) {
      setUseWallet(Boolean(goalFundPref?.useWallet ?? true));
    }
  };

  const handleToggleWallet = (nextVal) => {
    setSubmitError('');
    if (nextVal) {
      if (wallets.length === 0) {
        setSubmitError('Belum ada dompet aktif. Tambahkan dompet terlebih dahulu.');
        return;
      }
      if (isDeposit && !hasFundedWallet) {
        setSubmitError(
          'Semua dompetmu masih bersaldo Rp 0. Isi saldo dompet dahulu atau biarkan toggle nonaktif untuk catat manual.'
        );
        return;
      }
    }

    const nextWalletId =
      selectedWalletId || (initialWallet ? initialWallet.id : null);
    if (nextVal && !selectedWalletId && nextWalletId) {
      setSelectedWalletId(nextWalletId);
    }
    setUseWallet(nextVal);
    setGoalFundPref({
      useWallet: nextVal,
      ...(nextWalletId ? { lastWalletId: nextWalletId } : {}),
    });
  };

  const handleSelectWallet = (walletObj) => {
    setSubmitError('');
    setSelectedWalletId(walletObj.id);
    setGoalFundPref({ lastWalletId: walletObj.id });
  };

  const handleAmountChange = (val) => {
    setSubmitError('');
    const cleanDigits = val.replace(/\D/g, '');
    setAmount(cleanDigits);
  };

  const handleAddChip = (addVal) => {
    setSubmitError('');
    setAmount(String(numericVal + addVal));
  };

  const handleSetExact = (exactVal) => {
    setSubmitError('');
    setAmount(String(Math.max(0, Math.floor(exactVal))));
  };

  const handleSubmit = async () => {
    if (isActionDisabled) return;
    setSubmitError('');

    try {
      setIsSubmitting(true);
      await mutateGoalFunds(goal.id, {
        type: activeMode,
        amount: numericVal,
        walletId: activeWalletId,
      });

      if (useWallet && activeWalletId) {
        setGoalFundPref({ useWallet: true, lastWalletId: activeWalletId });
      }

      if (onSuccess) onSuccess();
      if (onClose) onClose();
    } catch (error) {
      console.error('[GoalFundBottomSheet Error]', error);
      setSubmitError(error?.message || 'Gagal menyimpan catatan dana goal.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const walletCardTitle = isDeposit
    ? 'Ambil dari Dompetmu'
    : 'Simpan ke Dompetmu';

  const walletCardSubtitle = !useWallet
    ? 'Hanya mengubah catatan goal, saldo dompet tetap utuh.'
    : isDeposit
    ? selectedWallet
      ? `Saldo ${selectedWallet.name} (${formatRupiah(
          selectedWallet.balance
        )}) akan otomatis berkurang.`
      : 'Saldo dompet sumber akan otomatis berkurang.'
    : selectedWallet
    ? `Saldo ${selectedWallet.name} (${formatRupiah(
        selectedWallet.balance
      )}) akan otomatis bertambah.`
    : 'Saldo dompet tujuan akan otomatis bertambah.';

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

        {/* 1. Header: Nama Target + Nominal Ringkas 1 Baris & Tombol Edit + Tutup */}
        <View className="flex-row items-start justify-between pb-3.5 mb-3.5 border-b border-slate-100">
          <View className="flex-1 mr-2">
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              className="font-outfit-bold text-[19px] font-bold text-slate-900"
            >
              {goal?.name}
            </Text>
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              className="font-outfit text-[12.5px] text-slate-500 mt-0.5"
            >
              <Text className="font-inter-bold font-bold text-slate-800">
                {formatRupiah(collected)}
              </Text>{' '}
              dari {formatRupiah(targetAmount)}
            </Text>
          </View>

          <View className="flex-row items-center">
            {Boolean(onEdit) && (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => onEdit(goal)}
                hitSlop={6}
                className="w-9 h-9 rounded-full bg-slate-100 items-center justify-center mr-2 active:bg-slate-200"
              >
                <Ionicons name="pencil" size={16} color="#475569" />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onClose}
              hitSlop={8}
              className="w-9 h-9 rounded-full bg-slate-100 items-center justify-center active:bg-slate-200"
            >
              <Ionicons name="close" size={18} color="#475569" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* 2. Segmented Tab: + Dana Masuk | - Dana Keluar */}
          <View className="bg-[#F1F5F9] p-1 rounded-[14px] flex-row mb-4">
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handleModeSwitch('deposit')}
              className={`flex-1 flex-row items-center justify-center py-[9px] rounded-[11px] ${
                isDeposit ? 'bg-white shadow-2xs' : ''
              }`}
            >
              <Ionicons
                name="add"
                size={15}
                color={isDeposit ? '#059669' : '#64748B'}
                style={{ marginRight: 4 }}
              />
              <Text
                className={`text-[13px] font-outfit-bold font-bold ${
                  isDeposit ? 'text-[#0F172A]' : 'text-[#64748B]'
                }`}
              >
                Dana Masuk
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={canWithdraw ? 0.8 : 1}
              disabled={!canWithdraw}
              onPress={() => handleModeSwitch('withdraw')}
              className={`flex-1 flex-row items-center justify-center py-[9px] rounded-[11px] ${
                !isDeposit ? 'bg-white shadow-2xs' : ''
              } ${!canWithdraw ? 'opacity-45' : ''}`}
            >
              <Ionicons
                name="remove"
                size={15}
                color={!isDeposit ? '#0F172A' : '#64748B'}
                style={{ marginRight: 4 }}
              />
              <Text
                className={`text-[13px] font-outfit-bold font-bold ${
                  !isDeposit ? 'text-[#0F172A]' : 'text-[#64748B]'
                }`}
              >
                Dana Keluar
              </Text>
            </TouchableOpacity>
          </View>

          {/* Error / Validation Banner */}
          {Boolean(displayedError) && (
            <View className="bg-rose-50 border border-rose-200 rounded-xl p-3 flex-row items-center mb-3.5">
              <Ionicons
                name="alert-circle"
                size={16}
                color="#E11D48"
                style={{ marginRight: 8 }}
              />
              <Text className="text-[12.5px] font-outfit-medium text-rose-700 flex-1">
                {displayedError}
              </Text>
            </View>
          )}

          {/* 3. Input Nominal Masuk / Nominal Keluar dengan Tombol Clear (×) */}
          <View className="mb-3">
            <Text className="text-[13px] font-outfit text-slate-500 mb-2">
              {isDeposit ? 'Nominal Masuk' : 'Nominal Keluar'}
            </Text>
            <View
              className={`flex-row items-center rounded-2xl px-4 border ${
                validationWarning
                  ? 'border-rose-400 bg-rose-50/30'
                  : isFocused
                  ? 'border-[#059669] bg-white'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <Text className="font-inter-bold text-[20px] font-bold text-slate-900 mr-1.5">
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
                className="flex-1 py-3.5 font-inter-bold text-[20px] font-bold text-slate-900"
              />
              {Boolean(amount) && (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => {
                    setSubmitError('');
                    setAmount('');
                  }}
                  hitSlop={8}
                  className="w-6 h-6 rounded-full bg-slate-100 items-center justify-center ml-2 active:bg-slate-200"
                >
                  <Ionicons name="close" size={14} color="#64748B" />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* 4. Grid 3 Chip Nominal Cepat Seimbang */}
          <View className="flex-row items-center gap-x-2.5 mb-4">
            {isDeposit ? (
              DEPOSIT_QUICK_CHIPS.map((chip) => {
                const isMatched = numericVal === chip.amount;
                return (
                  <TouchableOpacity
                    key={chip.label}
                    activeOpacity={0.75}
                    onPress={() => handleAddChip(chip.amount)}
                    className={`flex-1 py-2.5 rounded-xl border items-center justify-center ${
                      isMatched
                        ? 'bg-emerald-50/60 border-[#059669]'
                        : 'bg-white border-slate-200 active:bg-slate-50'
                    }`}
                  >
                    <Text
                      className={`text-[13px] font-outfit-semibold font-semibold ${
                        isMatched ? 'text-[#059669]' : 'text-slate-700'
                      }`}
                    >
                      {chip.label}
                    </Text>
                  </TouchableOpacity>
                );
              })
            ) : (
              <>
                {[
                  { label: '25%', val: collected * 0.25 },
                  { label: '50%', val: collected * 0.5 },
                  { label: 'Semua', val: collected },
                ].map((chip) => {
                  const targetFloor = Math.floor(chip.val);
                  const isMatched = numericVal > 0 && numericVal === targetFloor;
                  return (
                    <TouchableOpacity
                      key={chip.label}
                      activeOpacity={0.75}
                      onPress={() => handleSetExact(chip.val)}
                      className={`flex-1 py-2.5 rounded-xl border items-center justify-center ${
                        isMatched
                          ? 'bg-slate-900 border-slate-900'
                          : 'bg-white border-slate-200 active:bg-slate-50'
                      }`}
                    >
                      <Text
                        className={`text-[13px] font-outfit-semibold font-semibold ${
                          isMatched ? 'text-white' : 'text-slate-700'
                        }`}
                      >
                        {chip.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </>
            )}
          </View>

          {/* 5. Kartu Toggle Dompet ("Ambil dari Dompetmu" / "Simpan ke Dompetmu") */}
          <View className="bg-white rounded-2xl p-4 border border-slate-200/80 mb-5">
            <View className="flex-row items-center justify-between">
              <View className="flex-1 mr-3">
                <Text className="font-outfit-bold text-[14.5px] font-bold text-slate-900">
                  {walletCardTitle}
                </Text>
                <Text className="font-outfit text-[12px] text-slate-500 mt-0.5">
                  {walletCardSubtitle}
                </Text>
              </View>

              <Switch
                value={useWallet}
                onValueChange={handleToggleWallet}
                trackColor={{ false: '#E2E8F0', true: '#006A4E' }}
                thumbColor="#FFFFFF"
              />
            </View>

            {/* Pilihan Dompet Khusus Nama (tanpa nominal & centang, saldo tampil utuh di keterangan) */}
            {useWallet && wallets.length > 0 && (
              <View className="flex-row flex-wrap gap-2 mt-3.5">
                {wallets.map((w) => {
                  const isSelected = selectedWalletId === w.id;
                  return (
                    <TouchableOpacity
                      key={w.id}
                      activeOpacity={0.75}
                      onPress={() => handleSelectWallet(w)}
                      className={`px-3.5 py-2 rounded-xl border ${
                        isSelected
                          ? 'bg-emerald-50/80 border-[#059669]'
                          : 'bg-white border-slate-200 active:bg-slate-50'
                      }`}
                    >
                      <Text
                        className={`text-[13px] ${
                          isSelected
                            ? 'font-outfit-bold font-bold text-[#006A4E]'
                            : 'font-outfit-medium text-slate-700'
                        }`}
                      >
                        {w.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>

          {/* 6. Bottom CTA Button */}
          <TouchableOpacity
            activeOpacity={isActionDisabled ? 1 : 0.85}
            disabled={isActionDisabled}
            onPress={handleSubmit}
            className={`rounded-2xl py-3.5 items-center justify-center flex-row shadow-sm ${
              isActionDisabled
                ? 'bg-slate-200'
                : isDeposit
                ? 'bg-[#006A4E] active:bg-[#059669]'
                : 'bg-[#0F172A] active:bg-slate-800'
            }`}
          >
            <Text
              className={`font-outfit-bold text-[15px] font-bold ${
                isActionDisabled ? 'text-slate-400' : 'text-white'
              }`}
            >
              {isSubmitting ? 'Menyimpan...' : 'Simpan Catatan'}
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
  onClose,
  onEdit,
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
        key={`fund-${goal.id}`}
        goal={goal}
        onClose={onClose}
        onEdit={onEdit}
        onSuccess={onSuccess}
      />
    </Modal>
  );
};

export default GoalFundBottomSheet;
