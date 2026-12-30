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
import { useColorScheme } from 'nativewind';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';
import { useAppStore } from '../../store';
import { useReduceMotion, useKeyboardInset, useAdaptiveLayout } from '../../hooks';
import { formatInputRupiah, formatRupiah } from '../../utils';
import { colors, getThemeColors } from '../../theme/colors';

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
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = getThemeColors(isDark);
  const insets = useSafeAreaInsets();
  const { sheetContainerStyle } = useAdaptiveLayout();
  const keyboardHeight = useKeyboardInset();
  const {
    wallets = [],
    goalFundPref,
    setGoalFundPref,
    mutateGoalFunds,
    showToast,
  } = useAppStore(
    useShallow((state) => ({
      wallets: state.wallets,
      goalFundPref: state.goalFundPref,
      setGoalFundPref: state.setGoalFundPref,
      mutateGoalFunds: state.mutateGoalFunds,
      showToast: state.showToast,
    }))
  );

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

      if (isDeposit && collected < targetAmount && collected + numericVal >= targetAmount) {
        showToast(`Target "${goal.name}" tercapai! Selamat!`, 'success');
      } else if (isDeposit) {
        showToast(`Dana masuk ${formatRupiah(numericVal)} ke "${goal.name}" tercatat`, 'success');
      } else {
        showToast(`Dana keluar ${formatRupiah(numericVal)} dari "${goal.name}" tercatat`, 'info');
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
        paddingBottom: keyboardHeight,
      }}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={{ flex: 1 }} />
      </TouchableWithoutFeedback>

      <View
        style={[
          { paddingBottom: keyboardHeight > 0 ? 16 : Math.max(insets.bottom + 20, 24) },
          sheetContainerStyle,
        ]}
        className="bg-white dark:bg-slate-900 border-t border-transparent dark:border-slate-800 rounded-t-[32px] px-5 pt-3 shadow-2xl max-h-[90%]"
      >
        {/* Drag Handle */}
        <View className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full self-center mb-3" />

        {/* 1. Header: Nama Target + Nominal Ringkas 1 Baris & Tombol Edit + Tutup */}
        <View className="flex-row items-start justify-between pb-3.5 mb-3.5 border-b border-slate-100 dark:border-slate-800">
          <View className="flex-1 mr-2">
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              className="font-outfit-bold text-[19px] font-bold text-slate-900 dark:text-slate-50"
            >
              {goal?.name}
            </Text>
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              className="font-outfit text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5"
            >
              <Text className="font-numeric-bold font-bold text-slate-800 dark:text-slate-100">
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
                accessibilityRole="button"
                accessibilityLabel="Ubah goal"
                hitSlop={6}
                className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center mr-2 active:bg-slate-200 dark:active:bg-slate-700"
              >
                <Ionicons name="pencil" size={16} color={theme.iconSecondary} />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Tutup"
              hitSlop={8}
              className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center active:bg-slate-200 dark:active:bg-slate-700"
            >
              <Ionicons name="close" size={18} color={theme.iconSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* 2. Segmented Tab: + Dana Masuk | - Dana Keluar */}
          <View className="bg-slate-100 dark:bg-slate-800 p-1 rounded-[14px] flex-row mb-4">
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handleModeSwitch('deposit')}
              className={`flex-1 flex-row items-center justify-center py-[9px] rounded-[11px] ${
                isDeposit ? 'bg-white dark:bg-slate-900 shadow-2xs' : ''
              }`}
            >
              <Ionicons
                name="add"
                size={15}
                color={isDeposit ? theme.primaryAccent : colors.textSecondary}
                style={{ marginRight: 4 }}
              />
              <Text
                className={`text-[13px] font-outfit-bold font-bold ${
                  isDeposit ? 'text-slate-900 dark:text-slate-50' : 'text-slate-500 dark:text-slate-400'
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
                !isDeposit ? 'bg-white dark:bg-slate-900 shadow-2xs' : ''
              } ${!canWithdraw ? 'opacity-45' : ''}`}
            >
              <Ionicons
                name="remove"
                size={15}
                color={!isDeposit ? (isDark ? '#F8FAFC' : '#0F172A') : colors.textSecondary}
                style={{ marginRight: 4 }}
              />
              <Text
                className={`text-[13px] font-outfit-bold font-bold ${
                  !isDeposit ? 'text-slate-900 dark:text-slate-50' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Dana Keluar
              </Text>
            </TouchableOpacity>
          </View>

          {/* Error / Validation Banner */}
          {Boolean(displayedError) && (
            <View className="bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 rounded-xl p-3 flex-row items-center mb-3.5">
              <Ionicons
                name="alert-circle"
                size={16}
                color={theme.dangerAccent}
                style={{ marginRight: 8 }}
              />
              <Text className="text-[12.5px] font-outfit-medium text-rose-700 dark:text-rose-300 flex-1">
                {displayedError}
              </Text>
            </View>
          )}

          {/* 3. Input Nominal Masuk / Nominal Keluar dengan Tombol Clear (×) */}
          <View className="mb-3">
            <Text className="text-[13px] font-outfit text-slate-500 dark:text-slate-400 mb-2">
              {isDeposit ? 'Nominal Masuk' : 'Nominal Keluar'}
            </Text>
            <View
              className={`flex-row items-center rounded-2xl px-4 border ${
                validationWarning
                  ? 'border-rose-400 bg-rose-50/30 dark:bg-rose-950/30'
                  : isFocused
                  ? 'border-primary dark:border-emerald-500 bg-white dark:bg-slate-800'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
              }`}
            >
              <Text className="font-numeric-bold text-[20px] font-bold text-slate-900 dark:text-slate-50 mr-1.5">
                Rp
              </Text>
              <TextInput
                value={formatInputRupiah(amount)}
                onChangeText={handleAmountChange}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor="#94A3B8"
                autoFocus
                style={Platform.OS === 'web' ? { outlineStyle: 'none' } : undefined}
                className="flex-1 py-3.5 font-numeric-bold text-[20px] font-bold text-slate-900 dark:text-slate-50"
              />
              {Boolean(amount) && (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => {
                    setSubmitError('');
                    setAmount('');
                  }}
                  hitSlop={8}
                  className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-700 items-center justify-center ml-2 active:bg-slate-200 dark:active:bg-slate-600"
                >
                  <Ionicons name="close" size={14} color={theme.iconSecondary} />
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
                        ? 'bg-emerald-50/60 dark:bg-emerald-950/70 border-primary dark:border-emerald-500'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 active:bg-slate-50 dark:active:bg-slate-700'
                    }`}
                  >
                    <Text
                      className={`text-[13px] font-outfit-semibold font-semibold ${
                        isMatched ? 'text-primary dark:text-emerald-300' : 'text-slate-700 dark:text-slate-200'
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
                          ? 'bg-slate-900 dark:bg-slate-100 border-slate-900 dark:border-slate-100'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 active:bg-slate-50 dark:active:bg-slate-700'
                      }`}
                    >
                      <Text
                        className={`text-[13px] font-outfit-semibold font-semibold ${
                          isMatched ? 'text-white dark:text-slate-900' : 'text-slate-700 dark:text-slate-200'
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
          <View className="bg-white dark:bg-slate-800/70 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-700 mb-5">
            <View className="flex-row items-center justify-between">
              <View className="flex-1 mr-3">
                <Text className="font-outfit-bold text-[14.5px] font-bold text-slate-900 dark:text-slate-50">
                  {walletCardTitle}
                </Text>
                <Text className="font-outfit text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {walletCardSubtitle}
                </Text>
              </View>

              <Switch
                value={useWallet}
                onValueChange={handleToggleWallet}
                trackColor={{ false: theme.switchTrackOff, true: colors.brand }}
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
                          ? 'bg-emerald-50/80 dark:bg-emerald-950/70 border-primary dark:border-emerald-500'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 active:bg-slate-50 dark:active:bg-slate-800'
                      }`}
                    >
                      <Text
                        className={`text-[13px] ${
                          isSelected
                            ? 'font-outfit-bold font-bold text-brand dark:text-emerald-300'
                            : 'font-outfit-medium text-slate-700 dark:text-slate-200'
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
                ? 'bg-slate-200 dark:bg-slate-800'
                : isDeposit
                ? 'bg-brand active:bg-primary'
                : 'bg-slate-900 dark:bg-slate-700 active:bg-slate-800 dark:active:bg-slate-600'
            }`}
          >
            <Text
              className={`font-outfit-bold text-[15px] font-bold ${
                isActionDisabled ? 'text-slate-400 dark:text-slate-500' : 'text-white'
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
  const reduceMotion = useReduceMotion();
  if (!visible || !goal) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'fade' : 'slide'}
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
