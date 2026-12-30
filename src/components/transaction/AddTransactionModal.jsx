import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  TouchableWithoutFeedback,
  ScrollView,
  Platform,
  Keyboard,
  KeyboardAvoidingView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  QUICK_INCREMENT_CHIPS,
  QUICK_INCREMENT_CHIPS_TRANSFER,
} from '../../constants';
import { insertTransaction, SYSTEM_CATEGORY_NAMES } from '../../database';
import { useShallow } from 'zustand/react/shallow';
import { useAppStore } from '../../store';
import { useReduceMotion, useAdaptiveLayout, useKeyboardInset } from '../../hooks';
import { getThemeColors } from '../../theme/colors';
import {
  toSQLDate,
  extractLocalSQLDate,
  MONTH_NAMES_ID,
  MONTH_SHORT_NAMES_ID,
} from '../../utils';

const WEEKDAY_LABELS_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

const parseInitialDate = (dateInput) => {
  if (!dateInput) return new Date();
  const parsed = new Date(dateInput);
  if (!Number.isNaN(parsed.getTime())) return parsed;
  const ymd = extractLocalSQLDate(dateInput);
  if (ymd && /^\d{4}-\d{2}-\d{2}$/.test(ymd)) {
    const [y, m, d] = ymd.split('-').map(Number);
    return new Date(y, m - 1, d, 12, 0, 0, 0);
  }
  return new Date();
};

const formatSelectedDateLabel = (dateObj) => {
  const today = new Date();
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  const selectedSQL = toSQLDate(dateObj);
  if (selectedSQL === toSQLDate(today)) return 'Hari ini';
  if (selectedSQL === toSQLDate(yesterday)) return 'Kemarin';
  const base = `${dateObj.getDate()} ${MONTH_SHORT_NAMES_ID[dateObj.getMonth()]}`;
  return dateObj.getFullYear() !== today.getFullYear()
    ? `${base} ${dateObj.getFullYear()}`
    : base;
};

/**
 * Konten Form Transaksi (Mount baru setiap kali mode / editingTransaction berubah)
 */
const AddTransactionContent = ({
  onClose,
  onSubmit,
  preselectedCategoryId = null,
}) => {
  // Zustand store
  const {
    wallets,
    categories,
    refreshHomeData,
    editingTransaction,
    setEditingTransaction,
    updateTransaction,
    showToast,
  } = useAppStore(
    useShallow((state) => ({
      wallets: state.wallets,
      categories: state.categories,
      refreshHomeData: state.refreshHomeData,
      editingTransaction: state.editingTransaction,
      setEditingTransaction: state.setEditingTransaction,
      updateTransaction: state.updateTransaction,
      showToast: state.showToast,
    }))
  );

  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { sheetContainerStyle } = useAdaptiveLayout();
  const keyboardHeight = useKeyboardInset();
  const theme = getThemeColors(isDark);
  const chevronColor = theme.iconMuted;

  const availableWallets =
    wallets && wallets.length > 0
      ? wallets.map((w) => ({ id: w.id, label: w.name }))
      : [];

  // 1. Inisialisasi State Inti Langsung dari editingTransaction (jika dalam mode edit)
  const [amount, setAmount] = useState(
    editingTransaction
      ? String(Math.abs(Number(editingTransaction.amount)) || 0)
      : '0'
  );
  const [transactionType, setTransactionType] = useState(
    editingTransaction?.type || 'expense'
  );

  const initialWallet =
    (editingTransaction?.wallet_id &&
      availableWallets.find((w) => w.id === editingTransaction.wallet_id)) ||
    null;
  const [selectedWallet, setSelectedWallet] = useState(initialWallet);

  const initialFromWallet =
    (editingTransaction?.type === 'transfer' &&
      editingTransaction?.wallet_id &&
      availableWallets.find((w) => w.id === editingTransaction.wallet_id)) ||
    null;
  const [fromWallet, setFromWallet] = useState(initialFromWallet);

  const initialToWallet =
    (editingTransaction?.to_wallet_id &&
      availableWallets.find((w) => w.id === editingTransaction.to_wallet_id)) ||
    null;
  const [toWallet, setToWallet] = useState(initialToWallet);

  const targetCatId = editingTransaction?.category_id || preselectedCategoryId;
  const initialCategory =
    targetCatId && categories && categories.length > 0
      ? categories.find((c) => c.id === targetCatId)
      : null;
  const [selectedCategory, setSelectedCategory] = useState(
    initialCategory ? { id: initialCategory.id, label: initialCategory.name } : null
  );

  const [note, setNote] = useState(
    editingTransaction
      ? editingTransaction.note || editingTransaction.notes || ''
      : ''
  );

  const [selectedDate, setSelectedDate] = useState(() =>
    parseInitialDate(editingTransaction?.date)
  );
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const base = parseInitialDate(editingTransaction?.date);
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });

  // Kategori dinamis dari SQLite store (sembunyikan kategori sistem) dengan fallback ke konstanta
  const currentCategories = useMemo(() => {
    if (categories && categories.length > 0) {
      const filtered = categories.filter(
        (c) => c.type === transactionType && !SYSTEM_CATEGORY_NAMES.includes(c.name)
      );
      if (filtered.length > 0) {
        return filtered.map((c) => ({ id: c.id, label: c.name }));
      }
    }
    return transactionType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  }, [categories, transactionType]);

  const currentSelectedCategory =
    currentCategories.find((c) => c.id === selectedCategory?.id) || null;

  // Active wallets (null jika belum dipilih user)
  const currentSelectedWallet =
    availableWallets.find((w) => w.id === selectedWallet?.id) || null;
  const currentFromWallet =
    availableWallets.find((w) => w.id === fromWallet?.id) || null;
  const currentToWallet =
    availableWallets.find((w) => w.id === toWallet?.id) || null;

  // Floating Dropdown state: null | 'category' | 'wallet-source' | 'wallet-from' | 'wallet-to' | 'date'
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Status validasi mode transfer & dompet
  const isTransfer = transactionType === 'transfer';
  const hasInsufficientWallets = isTransfer && availableWallets.length < 2;
  const isSameWallet =
    isTransfer &&
    Boolean(
      currentFromWallet &&
        currentToWallet &&
        currentFromWallet.id === currentToWallet.id
    );
  const hasNoWallets = availableWallets.length === 0;

  const isSubmitDisabled =
    isSaving ||
    (isTransfer
      ? hasInsufficientWallets || isSameWallet
      : hasNoWallets);

  // In-app toast notification helper
  const notifyUser = (title, message, type = 'info') => {
    showToast(message || title, type);
  };

  const todayDate = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);
  const todaySQL = toSQLDate(todayDate);
  const yesterdayDate = useMemo(
    () => new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate() - 1),
    [todayDate]
  );
  const yesterdaySQL = toSQLDate(yesterdayDate);
  const selectedDateSQL = toSQLDate(selectedDate);

  const calendarYear = calendarMonth.getFullYear();
  const calendarMonthIdx = calendarMonth.getMonth();
  const firstDayOffset = new Date(calendarYear, calendarMonthIdx, 1).getDay();
  const daysInCalendarMonth = new Date(calendarYear, calendarMonthIdx + 1, 0).getDate();
  const isNextMonthFuture =
    calendarYear > todayDate.getFullYear() ||
    (calendarYear === todayDate.getFullYear() && calendarMonthIdx >= todayDate.getMonth());

  const calendarCells = useMemo(() => {
    const cells = [];
    for (let i = 0; i < firstDayOffset; i += 1) {
      cells.push({ key: `empty-${i}`, day: null });
    }
    for (let day = 1; day <= daysInCalendarMonth; day += 1) {
      const cellDate = new Date(calendarYear, calendarMonthIdx, day, 12, 0, 0, 0);
      const sql = toSQLDate(cellDate);
      cells.push({
        key: sql,
        day,
        sql,
        isFuture: sql > todaySQL,
        isSelected: sql === selectedDateSQL,
        isToday: sql === todaySQL,
      });
    }
    return cells;
  }, [calendarYear, calendarMonthIdx, firstDayOffset, daysInCalendarMonth, todaySQL, selectedDateSQL]);

  const handleSelectDate = (year, monthIdx, day) => {
    const chosenSQL = toSQLDate(new Date(year, monthIdx, day));
    if (chosenSQL > todaySQL) return;
    if (chosenSQL === todaySQL) {
      setSelectedDate(new Date());
    } else {
      setSelectedDate(new Date(year, monthIdx, day, 12, 0, 0, 0));
    }
    setCalendarMonth(new Date(year, monthIdx, 1));
    setActiveDropdown(null);
  };

  const currentQuickChips =
    transactionType === 'transfer'
      ? QUICK_INCREMENT_CHIPS_TRANSFER
      : QUICK_INCREMENT_CHIPS;

  const handleModalClose = () => {
    setEditingTransaction(null);
    if (onClose) {
      onClose();
    }
  };

  const handleSwapWallets = () => {
    const temp = currentFromWallet;
    setFromWallet(currentToWallet);
    setToWallet(temp);
  };

  const handleNumberPress = (num) => {
    Keyboard.dismiss();
    setAmount((prev) => {
      if (prev === '0') {
        if (num === '0' || num === '000') return '0';
        return num;
      }
      if (prev.length >= 12) return prev;
      return prev + num;
    });
  };

  const handleBackspace = () => {
    Keyboard.dismiss();
    setAmount((prev) => {
      if (prev.length <= 1) return '0';
      return prev.slice(0, -1);
    });
  };

  const handleQuickAdd = (value) => {
    Keyboard.dismiss();
    const currentInteger = parseInt(amount, 10) || 0;
    const nextAmount = Math.min(999_999_999_999, currentInteger + value);
    setAmount(nextAmount.toString());
  };

  const formatRupiah = (val) => {
    if (!val || val === '0') return '0';
    return String(val).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  const handleSaveTransaction = async () => {
    if (isSaving) return;
    const numericAmount = parseInt(amount, 10) || 0;
    if (numericAmount <= 0) {
      notifyUser('Nominal Kosong', 'Masukkan nominal lebih dari Rp 0.', 'error');
      return;
    }

    if (!isTransfer && !currentSelectedCategory) {
      notifyUser('Kategori Belum Dipilih', 'Pilih kategori terlebih dahulu.', 'error');
      setActiveDropdown('category');
      return;
    }

    if (!isTransfer && !currentSelectedWallet) {
      notifyUser(
        'Dompet Belum Dipilih',
        hasNoWallets
          ? 'Tambah dompet terlebih dahulu.'
          : 'Pilih dompet terlebih dahulu.',
        'error'
      );
      if (!hasNoWallets) setActiveDropdown('wallet-source');
      return;
    }

    if (isTransfer) {
      if (!currentFromWallet) {
        notifyUser('Peringatan', 'Pilih dompet asal terlebih dahulu.', 'error');
        setActiveDropdown('wallet-from');
        return;
      }
      if (!currentToWallet) {
        notifyUser('Peringatan', 'Pilih dompet tujuan terlebih dahulu.', 'error');
        setActiveDropdown('wallet-to');
        return;
      }
      if (currentFromWallet.id === currentToWallet.id) {
        notifyUser(
          'Dompet Sama',
          'Dompet asal dan tujuan harus berbeda.',
          'error'
        );
        return;
      }
    }

    const payload = {
      type: transactionType,
      amount: numericAmount,
      wallet_id: transactionType === 'transfer' ? currentFromWallet?.id : currentSelectedWallet?.id,
      category_id: transactionType === 'transfer' ? null : currentSelectedCategory?.id,
      to_wallet_id: transactionType === 'transfer' ? currentToWallet?.id : null,
      wallet: currentSelectedWallet,
      category: currentSelectedCategory,
      fromWallet: transactionType === 'transfer' ? currentFromWallet : null,
      toWallet: transactionType === 'transfer' ? currentToWallet : null,
      note: note.trim(),
      date: selectedDate.toISOString(),
    };

    try {
      setIsSaving(true);
      if (editingTransaction) {
        await updateTransaction(editingTransaction, payload);
        notifyUser(
          'Perubahan tersimpan',
          'Perubahan transaksi tersimpan',
          'success'
        );
      } else {
        const savedTransaction = await insertTransaction(payload);
        await refreshHomeData();

        if (onSubmit) {
          onSubmit(savedTransaction);
        }

        const successMsg =
          transactionType === 'transfer'
            ? `Transfer Rp ${formatRupiah(amount)} selesai`
            : transactionType === 'income'
            ? `Pemasukan Rp ${formatRupiah(amount)} tercatat`
            : `Pengeluaran Rp ${formatRupiah(amount)} tercatat`;
        notifyUser(successMsg, successMsg, 'success');
      }

      setEditingTransaction(null);
      if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error('[SQLite Error] Gagal menyimpan transaksi:', error);
      notifyUser(
        'Gagal Menyimpan Transaksi',
        error.message || 'Gagal menyimpan transaksi. Coba tekan simpan sekali lagi.',
        'error'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const numpadKeys = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['000', '0', 'backspace'],
  ];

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
      <TouchableWithoutFeedback onPress={handleModalClose}>
        <View style={{ flex: 1 }} />
      </TouchableWithoutFeedback>

      <View
        style={[
          {
            maxHeight: '92%',
            paddingBottom: keyboardHeight > 0 ? 16 : Math.max(insets.bottom + 20, 24),
          },
          sheetContainerStyle,
        ]}
        className="bg-white dark:bg-slate-900 border-t border-transparent dark:border-slate-800 rounded-t-[32px] px-5 pt-3 shadow-2xl relative"
      >
        {/* Top Drag Handle Indicator */}
        <View className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full self-center mb-3" />

        {/* Banner Indikator Mode Ubah Transaksi */}
        {editingTransaction && (
          <View className="flex-row items-center justify-between bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/90 dark:border-emerald-800 rounded-2xl px-3.5 py-2 mb-3">
            <View className="flex-row items-center">
              <Ionicons name="pencil" size={13} color={theme.brandAccent} style={{ marginRight: 6 }} />
              <Text className="text-[12px] font-outfit-bold font-bold text-emerald-900 dark:text-emerald-200">
                Mode Ubah Transaksi
              </Text>
            </View>
            <TouchableOpacity onPress={handleModalClose} hitSlop={8}>
              <Text className="text-[11px] font-outfit-semibold font-semibold text-emerald-700 dark:text-emerald-400">
                Batal
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bounces={false}
        >
          {/* 1. Three-way Segmented Navigation (Pengeluaran | Pemasukan | Transfer) */}
          <View className="flex-row bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl mb-3">
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                setTransactionType('expense');
                setSelectedCategory(null);
                setActiveDropdown(null);
              }}
              className={`flex-1 py-2 items-center justify-center rounded-xl ${
                transactionType === 'expense'
                  ? 'bg-rose-500 shadow-xs'
                  : 'bg-transparent'
              }`}
            >
              <Text
                className={`font-outfit-bold text-[13px] font-semibold ${
                  transactionType === 'expense'
                    ? 'text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Pengeluaran
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                setTransactionType('income');
                setSelectedCategory(null);
                setActiveDropdown(null);
              }}
              className={`flex-1 py-2 items-center justify-center rounded-xl ${
                transactionType === 'income'
                  ? 'bg-brand shadow-xs'
                  : 'bg-transparent'
              }`}
            >
              <Text
                className={`font-outfit-bold text-[13px] font-semibold ${
                  transactionType === 'income'
                    ? 'text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Pemasukan
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                setTransactionType('transfer');
                setActiveDropdown(null);
                if (currentFromWallet?.id === currentToWallet?.id) {
                  const otherWallet = availableWallets.find((w) => w.id !== currentFromWallet?.id);
                  if (otherWallet) {
                    setToWallet(otherWallet);
                  }
                }
              }}
              className={`flex-1 py-2 items-center justify-center rounded-xl ${
                transactionType === 'transfer'
                  ? 'bg-indigo-600 shadow-xs'
                  : 'bg-transparent'
              }`}
            >
              <Text
                className={`font-outfit-bold text-[13px] font-semibold ${
                  transactionType === 'transfer'
                    ? 'text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Transfer
              </Text>
            </TouchableOpacity>
          </View>

          {/* 2. Context Controls Row (Relative wrapper for Floating Dropdowns) */}
          <View className="relative z-30 mb-2.5">
            {transactionType === 'transfer' ? (
              <View>
                <View className="flex-row items-center justify-between bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 rounded-2xl p-2.5">
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() =>
                      setActiveDropdown(activeDropdown === 'wallet-from' ? null : 'wallet-from')
                    }
                    className="flex-1 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 rounded-xl px-3 py-1.5 flex-row items-center justify-between"
                  >
                    <View className="flex-1 mr-1">
                      <Text className="text-[11px] font-outfit text-slate-400">Dari</Text>
                      <Text
                        className={`text-[12px] font-outfit-semibold font-bold ${
                          currentFromWallet
                            ? 'text-slate-800 dark:text-slate-100'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                        numberOfLines={1}
                      >
                        {currentFromWallet?.label || 'Pilih Dompet'}
                      </Text>
                    </View>
                    <Ionicons
                      name={activeDropdown === 'wallet-from' ? 'chevron-up' : 'chevron-down'}
                      size={13}
                      color={chevronColor}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={handleSwapWallets}
                    accessibilityRole="button"
                    accessibilityLabel="Tukar dompet asal dan tujuan"
                    hitSlop={8}
                    className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-700 items-center justify-center mx-2"
                  >
                    <Ionicons name="swap-horizontal" size={16} color={theme.transferAccent} />
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() =>
                      setActiveDropdown(activeDropdown === 'wallet-to' ? null : 'wallet-to')
                    }
                    className="flex-1 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 rounded-xl px-3 py-1.5 flex-row items-center justify-between"
                  >
                    <View className="flex-1 mr-1">
                      <Text className="text-[11px] font-outfit text-slate-400">Ke</Text>
                      <Text
                        className={`text-[12px] font-outfit-semibold font-bold ${
                          currentToWallet
                            ? 'text-slate-800 dark:text-slate-100'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                        numberOfLines={1}
                      >
                        {currentToWallet?.label || 'Pilih Dompet'}
                      </Text>
                    </View>
                    <Ionicons
                      name={activeDropdown === 'wallet-to' ? 'chevron-up' : 'chevron-down'}
                      size={13}
                      color={chevronColor}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View className="flex-row items-center gap-x-2">
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() =>
                    setActiveDropdown(activeDropdown === 'category' ? null : 'category')
                  }
                  className="flex-1 flex-row items-center justify-between bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 px-3.5 py-2 rounded-2xl"
                >
                  <Text
                    className={`text-[13px] font-outfit-medium flex-1 ${
                      currentSelectedCategory
                        ? 'text-slate-800 dark:text-slate-100'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {currentSelectedCategory?.label || 'Pilih Kategori'}
                  </Text>
                  <Ionicons
                    name={activeDropdown === 'category' ? 'chevron-up' : 'chevron-down'}
                    size={14}
                    color={chevronColor}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() =>
                    setActiveDropdown(activeDropdown === 'wallet-source' ? null : 'wallet-source')
                  }
                  className="flex-row items-center max-w-[46%] bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 px-3.5 py-2 rounded-2xl"
                >
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    className={`text-[12px] font-outfit-medium mr-1.5 flex-shrink ${
                      currentSelectedWallet
                        ? 'text-slate-700 dark:text-slate-200'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {currentSelectedWallet?.label || (hasNoWallets ? 'Belum Ada Dompet' : 'Pilih Dompet')}
                  </Text>
                  <Ionicons
                    name={activeDropdown === 'wallet-source' ? 'chevron-up' : 'chevron-down'}
                    size={13}
                    color={chevronColor}
                  />
                </TouchableOpacity>
              </View>
            )}

            {/* --- FLOATING DROPDOWN: KATEGORI --- */}
            {activeDropdown === 'category' && (
              <View className="absolute top-[102%] left-0 right-0 mt-1 bg-white dark:bg-slate-800 rounded-2xl p-3 border border-slate-200/90 dark:border-slate-700 shadow-2xl z-50">
                <View className="flex-row items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-700">
                  <Text className="text-[11px] font-outfit-bold text-slate-400 font-bold uppercase tracking-wider">
                    Pilih Kategori {transactionType === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                  </Text>
                  <TouchableOpacity
                    onPress={() => setActiveDropdown(null)}
                    hitSlop={8}
                    className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-700 items-center justify-center"
                  >
                    <Ionicons name="close" size={13} color={theme.iconSecondary} />
                  </TouchableOpacity>
                </View>

                <ScrollView style={{ maxHeight: 200 }} showsVerticalScrollIndicator={false}>
                  <View className="flex-row flex-wrap gap-2 pb-1">
                    {currentCategories.map((cat) => {
                      const isSelected = currentSelectedCategory?.id === cat.id;
                      return (
                        <TouchableOpacity
                          key={cat.id}
                          activeOpacity={0.7}
                          accessibilityRole="button"
                          accessibilityLabel={`Kategori ${cat.label}`}
                          accessibilityState={{ selected: isSelected }}
                          onPress={() => {
                            setSelectedCategory(cat);
                            setActiveDropdown(null);
                          }}
                          className={`px-3 py-2 rounded-xl flex-row items-center border ${
                            isSelected
                              ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-400 dark:border-emerald-600 shadow-xs'
                              : 'bg-slate-50 dark:bg-slate-900/70 border-slate-200/80 dark:border-slate-700 active:bg-slate-100 dark:active:bg-slate-700'
                          }`}
                        >
                          <Text
                            className={`text-xs font-outfit-medium ${
                              isSelected ? 'text-emerald-800 dark:text-emerald-300 font-bold' : 'text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            {cat.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </ScrollView>
              </View>
            )}

            {/* --- FLOATING DROPDOWN: DOMPET / WALLET --- */}
            {(activeDropdown === 'wallet-source' ||
              activeDropdown === 'wallet-from' ||
              activeDropdown === 'wallet-to') && (
              <View className="absolute top-[102%] left-0 right-0 mt-1 bg-white dark:bg-slate-800 rounded-2xl p-3 border border-slate-200/90 dark:border-slate-700 shadow-2xl z-50">
                <View className="flex-row items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-700">
                  <Text className="text-[11px] font-outfit-bold text-slate-400 font-bold uppercase tracking-wider">
                    {activeDropdown === 'wallet-from'
                      ? 'Pilih Dompet Asal'
                      : activeDropdown === 'wallet-to'
                      ? 'Pilih Dompet Tujuan'
                      : 'Pilih Dompet'}
                  </Text>
                  <TouchableOpacity
                    onPress={() => setActiveDropdown(null)}
                    hitSlop={8}
                    className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-700 items-center justify-center"
                  >
                    <Ionicons name="close" size={13} color={theme.iconSecondary} />
                  </TouchableOpacity>
                </View>

                <ScrollView style={{ maxHeight: 200 }} showsVerticalScrollIndicator={false}>
                  <View className="flex-row flex-wrap gap-2 pb-1">
                    {availableWallets.map((w) => {
                      const isSelected =
                        activeDropdown === 'wallet-from'
                          ? currentFromWallet?.id === w.id
                          : activeDropdown === 'wallet-to'
                          ? currentToWallet?.id === w.id
                          : currentSelectedWallet?.id === w.id;

                      const isOppositeWallet =
                        activeDropdown === 'wallet-from'
                          ? currentToWallet?.id === w.id
                          : activeDropdown === 'wallet-to'
                          ? currentFromWallet?.id === w.id
                          : false;

                      return (
                        <TouchableOpacity
                          key={w.id}
                          activeOpacity={0.7}
                          accessibilityRole="button"
                          accessibilityLabel={`Dompet ${w.name}`}
                          accessibilityState={{ selected: isSelected }}
                          onPress={() => {
                            if (activeDropdown === 'wallet-from') {
                              setFromWallet(w);
                              if (w.id === currentToWallet?.id) {
                                const otherWallet = availableWallets.find((other) => other.id !== w.id);
                                if (otherWallet) setToWallet(otherWallet);
                              }
                            } else if (activeDropdown === 'wallet-to') {
                              setToWallet(w);
                              if (w.id === currentFromWallet?.id) {
                                const otherWallet = availableWallets.find((other) => other.id !== w.id);
                                if (otherWallet) setFromWallet(otherWallet);
                              }
                            } else {
                              setSelectedWallet(w);
                            }
                            setActiveDropdown(null);
                          }}
                          className={`flex-1 min-w-[46%] px-3 py-2.5 rounded-xl flex-row items-center justify-between border ${
                            isSelected
                              ? 'bg-indigo-50 dark:bg-indigo-950/70 border-indigo-400 dark:border-indigo-500 shadow-xs'
                              : isOppositeWallet
                              ? 'bg-slate-50/70 dark:bg-slate-900/40 border-slate-200 dark:border-slate-700 opacity-70'
                              : 'bg-slate-50 dark:bg-slate-900/70 border-slate-200/80 dark:border-slate-700 active:bg-slate-100 dark:active:bg-slate-700'
                          }`}
                        >
                          <Text
                            className={`text-xs font-outfit-medium ${
                              isSelected ? 'text-indigo-900 dark:text-indigo-200 font-bold' : 'text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            {w.label}
                          </Text>
                          {isOppositeWallet && !isSelected && (
                            <Text className="text-[11px] font-outfit text-slate-400 ml-1">
                              {activeDropdown === 'wallet-from' ? '(Tujuan)' : '(Asal)'}
                            </Text>
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </ScrollView>
              </View>
            )}
          </View>

          {/* Backdrop untuk menutup floating dropdown saat klik di luar */}
          {activeDropdown !== null && (
            <TouchableWithoutFeedback onPress={() => setActiveDropdown(null)}>
              <View className="absolute inset-0 z-20 bg-transparent" />
            </TouchableWithoutFeedback>
          )}

          {/* 3. Area Tampilan Nominal (Amount Display dengan formatRupiah) */}
          <View className="relative z-20 py-1">
            <View className="flex-row items-center justify-between mb-1">
              <Text className="text-[11px] font-outfit-semibold text-slate-400 tracking-widest uppercase">
                {transactionType === 'expense'
                  ? 'Nominal Pengeluaran'
                  : transactionType === 'income'
                  ? 'Nominal Pemasukan'
                  : 'Nominal Transfer'}
              </Text>
              <TouchableOpacity
                activeOpacity={0.7}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`Pilih tanggal transaksi, saat ini ${formatSelectedDateLabel(selectedDate)}`}
                onPress={() => {
                  Keyboard.dismiss();
                  setCalendarMonth(
                    new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
                  );
                  setActiveDropdown(activeDropdown === 'date' ? null : 'date');
                }}
                className="flex-row items-center bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-full px-2.5 py-1"
              >
                <Ionicons
                  name="calendar-outline"
                  size={12}
                  color={theme.brandAccent}
                  style={{ marginRight: 4 }}
                />
                <Text className="text-[11px] font-outfit-semibold text-slate-700 dark:text-slate-200 mr-1">
                  {formatSelectedDateLabel(selectedDate)}
                </Text>
                <Ionicons
                  name={activeDropdown === 'date' ? 'chevron-up' : 'chevron-down'}
                  size={12}
                  color={chevronColor}
                />
              </TouchableOpacity>
            </View>

            <View className="flex-row items-baseline justify-center">
              <Text
                className={`text-[24px] font-numeric-semibold tabular-nums mr-1.5 ${
                  transactionType === 'expense'
                    ? 'text-rose-500'
                    : transactionType === 'income'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-indigo-600 dark:text-indigo-400'
                }`}
              >
                {transactionType === 'expense'
                  ? '-'
                  : transactionType === 'income'
                  ? '+'
                  : '⇄'}{' '}
                Rp
              </Text>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
                className="text-[36px] font-numeric-bold font-bold tabular-nums text-slate-900 dark:text-slate-50 tracking-tight"
              >
                {formatRupiah(amount)}
              </Text>
            </View>

            {activeDropdown === 'date' && (
              <View className="mt-2 bg-white dark:bg-slate-800 rounded-2xl p-3 border border-slate-200/90 dark:border-slate-700 shadow-lg">
                <View className="flex-row items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-700">
                  <Text className="text-[11px] font-outfit-bold text-slate-400 font-bold uppercase tracking-wider">
                    Pilih Tanggal
                  </Text>
                  <TouchableOpacity
                    onPress={() => setActiveDropdown(null)}
                    hitSlop={8}
                    className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-700 items-center justify-center"
                  >
                    <Ionicons name="close" size={13} color={theme.iconSecondary} />
                  </TouchableOpacity>
                </View>

                <View className="flex-row gap-x-2 mb-2.5">
                  <TouchableOpacity
                    activeOpacity={0.75}
                    onPress={() =>
                      handleSelectDate(
                        todayDate.getFullYear(),
                        todayDate.getMonth(),
                        todayDate.getDate()
                      )
                    }
                    className={`flex-1 py-1.5 rounded-xl items-center border ${
                      selectedDateSQL === todaySQL
                        ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-400 dark:border-emerald-600'
                        : 'bg-slate-50 dark:bg-slate-900/70 border-slate-200/80 dark:border-slate-700'
                    }`}
                  >
                    <Text
                      className={`text-[12px] font-outfit-semibold ${
                        selectedDateSQL === todaySQL
                          ? 'text-brand dark:text-emerald-300 font-bold'
                          : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      Hari ini
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.75}
                    onPress={() =>
                      handleSelectDate(
                        yesterdayDate.getFullYear(),
                        yesterdayDate.getMonth(),
                        yesterdayDate.getDate()
                      )
                    }
                    className={`flex-1 py-1.5 rounded-xl items-center border ${
                      selectedDateSQL === yesterdaySQL
                        ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-400 dark:border-emerald-600'
                        : 'bg-slate-50 dark:bg-slate-900/70 border-slate-200/80 dark:border-slate-700'
                    }`}
                  >
                    <Text
                      className={`text-[12px] font-outfit-semibold ${
                        selectedDateSQL === yesterdaySQL
                          ? 'text-brand dark:text-emerald-300 font-bold'
                          : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      Kemarin
                    </Text>
                  </TouchableOpacity>
                </View>

                <View className="flex-row items-center justify-between mb-2">
                  <TouchableOpacity
                    activeOpacity={0.7}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel="Bulan sebelumnya"
                    onPress={() =>
                      setCalendarMonth(new Date(calendarYear, calendarMonthIdx - 1, 1))
                    }
                    className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-700 items-center justify-center"
                  >
                    <Ionicons name="chevron-back" size={14} color={theme.iconPrimary} />
                  </TouchableOpacity>
                  <Text className="text-[12.5px] font-outfit-bold font-bold text-slate-800 dark:text-slate-100">
                    {MONTH_NAMES_ID[calendarMonthIdx]} {calendarYear}
                  </Text>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    hitSlop={10}
                    disabled={isNextMonthFuture}
                    accessibilityRole="button"
                    accessibilityLabel="Bulan berikutnya"
                    onPress={() =>
                      setCalendarMonth(new Date(calendarYear, calendarMonthIdx + 1, 1))
                    }
                    className={`w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-700 items-center justify-center ${
                      isNextMonthFuture ? 'opacity-35' : ''
                    }`}
                  >
                    <Ionicons name="chevron-forward" size={14} color={theme.iconPrimary} />
                  </TouchableOpacity>
                </View>

                <View className="flex-row mb-1">
                  {WEEKDAY_LABELS_ID.map((label) => (
                    <Text
                      key={label}
                      className="w-[14.28%] text-center text-[11px] font-outfit-semibold text-slate-400"
                    >
                      {label}
                    </Text>
                  ))}
                </View>

                <View className="flex-row flex-wrap">
                  {calendarCells.map((cell) => {
                    if (!cell.day) {
                      return <View key={cell.key} className="w-[14.28%] h-10" />;
                    }
                    return (
                      <TouchableOpacity
                        key={cell.key}
                        activeOpacity={0.75}
                        hitSlop={4}
                        disabled={cell.isFuture}
                        accessibilityRole="button"
                        accessibilityLabel={`Tanggal ${cell.day} ${MONTH_NAMES_ID[calendarMonthIdx]} ${calendarYear}`}
                        accessibilityState={{ selected: cell.isSelected, disabled: cell.isFuture }}
                        onPress={() =>
                          handleSelectDate(calendarYear, calendarMonthIdx, cell.day)
                        }
                        className="w-[14.28%] h-10 items-center justify-center"
                      >
                        <View
                          className={`w-7 h-7 rounded-full items-center justify-center ${
                            cell.isSelected
                              ? 'bg-brand'
                              : cell.isToday
                              ? 'border border-emerald-500/60 dark:border-emerald-400/60'
                              : ''
                          }`}
                        >
                          <Text
                            className={`text-[12px] font-numeric-semibold tabular-nums ${
                              cell.isSelected
                                ? 'text-white font-bold'
                                : cell.isFuture
                                ? 'text-slate-300 dark:text-slate-600'
                                : 'text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {cell.day}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}
          </View>

          {/* 4. Kolom Catatan (Note Input) - Diposisikan di bawah Nominal agar tidak tertutup Keyboard HP */}
          <View
            className={`bg-slate-50 dark:bg-slate-800 border rounded-xl px-3.5 py-2 flex-row items-center my-1.5 ${
              isInputFocused ? 'border-emerald-600/70 dark:border-emerald-500 bg-white dark:bg-slate-900 shadow-xs' : 'border-slate-200/80 dark:border-slate-700'
            }`}
          >
            <Ionicons name="document-text-outline" size={16} color="#94A3B8" />
            <TextInput
              value={note}
              onChangeText={setNote}
              maxLength={120}
              onFocus={() => setIsInputFocused(true)}
              onBlur={() => setIsInputFocused(false)}
              returnKeyType="done"
              onSubmitEditing={() => Keyboard.dismiss()}
              placeholder={
                transactionType === 'transfer'
                  ? 'Catatan transfer (cth. Tarik tunai ATM, Top up Gopay)...'
                  : transactionType === 'income'
                  ? 'Catatan pemasukan (cth. Bonus project, Freelance)...'
                  : 'Catatan pengeluaran (cth. Nasi Padang, Kopi susu)...'
              }
              placeholderTextColor="#94A3B8"
              selectionColor={theme.brandAccent}
              style={Platform.OS === 'web' ? { outlineStyle: 'none' } : undefined}
              className="flex-1 text-[13px] font-outfit text-slate-800 dark:text-slate-100 ml-2 py-0"
            />
            {note.length > 0 && (
              <TouchableOpacity
                onPress={() => setNote('')}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Hapus catatan"
              >
                <Ionicons name="close-circle" size={16} color={theme.iconSubtle} />
              </TouchableOpacity>
            )}
          </View>

          {/* Divider */}
          <View className="h-[1px] bg-slate-100 dark:bg-slate-800 my-2" />

          {/* 5. Tombol-tombol Quick Add (+10k, +20k, +50k, +100k, dll) */}
          <View className="flex-row items-center justify-between mb-2.5 gap-x-2">
            {currentQuickChips.map((chip) => (
              <TouchableOpacity
                key={chip.label}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={`Tambah nominal ${chip.label}`}
                onPress={() => handleQuickAdd(chip.val)}
                className="flex-1 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-full items-center justify-center active:bg-slate-100 dark:active:bg-slate-700"
              >
                <Text className="text-[11px] font-numeric-semibold tabular-nums text-slate-700 dark:text-slate-200 font-semibold">
                  {chip.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* 6. Custom Numpad Grid */}
          <View className="gap-y-2 mb-3.5">
            {numpadKeys.map((row, rowIdx) => (
              <View key={rowIdx} className="flex-row justify-between gap-x-2">
                {row.map((k) => (
                  <TouchableOpacity
                    key={k}
                    activeOpacity={0.65}
                    accessibilityRole="button"
                    accessibilityLabel={k === 'backspace' ? 'Hapus angka' : `Angka ${k}`}
                    onPress={() =>
                      k === 'backspace' ? handleBackspace() : handleNumberPress(k)
                    }
                    className="flex-1 h-[48px] bg-slate-100 dark:bg-slate-800 rounded-2xl items-center justify-center active:bg-slate-200 dark:active:bg-slate-700"
                  >
                    {k === 'backspace' ? (
                      <Ionicons name="backspace-outline" size={21} color={theme.iconPrimary} />
                    ) : (
                      <Text className="text-[20px] font-numeric-bold tabular-nums font-semibold text-slate-800 dark:text-slate-100">
                        {k}
                      </Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </View>

          {/* 7. Primary Action Button */}
          <TouchableOpacity
            activeOpacity={0.85}
            disabled={isSubmitDisabled}
            accessibilityRole="button"
            accessibilityState={{ disabled: isSubmitDisabled }}
            onPress={handleSaveTransaction}
            className={`w-full py-3.5 rounded-2xl items-center justify-center shadow-md active:opacity-90 ${
              isSubmitDisabled
                ? 'bg-slate-300 dark:bg-slate-700 shadow-none'
                : isTransfer
                ? 'bg-indigo-600 shadow-indigo-900/20'
                : transactionType === 'expense'
                ? 'bg-rose-600 shadow-rose-900/20'
                : 'bg-brand shadow-emerald-900/20'
            }`}
          >
            <Text className="text-white font-outfit-bold font-bold text-[15px] tracking-wide">
              {isSaving ? (
                'Menyimpan...'
              ) : editingTransaction ? (
                'Perbarui Transaksi'
              ) : isTransfer ? (
                hasInsufficientWallets
                  ? 'Perlu Minimal 2 Dompet'
                  : isSameWallet
                  ? 'Pilih Dompet Tujuan Berbeda'
                  : 'Simpan Transfer'
              ) : hasNoWallets ? (
                'Belum Ada Dompet'
              ) : transactionType === 'expense' ? (
                'Simpan Pengeluaran'
              ) : (
                'Simpan Pemasukan'
              )}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
};

export const AddTransactionModal = ({
  visible = false,
  onClose,
  onSubmit,
  preselectedCategoryId = null,
}) => {
  const { editingTransaction, setEditingTransaction } = useAppStore(
    useShallow((state) => ({
      editingTransaction: state.editingTransaction,
      setEditingTransaction: state.setEditingTransaction,
    }))
  );
  const reduceMotion = useReduceMotion();

  if (!visible) return null;

  const handleClose = () => {
    setEditingTransaction(null);
    if (onClose) onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'fade' : 'slide'}
      onRequestClose={handleClose}
    >
      <AddTransactionContent
        key={
          editingTransaction
            ? `edit-${editingTransaction.id}`
            : `create-${preselectedCategoryId || 'default'}`
        }
        onClose={handleClose}
        onSubmit={onSubmit}
        preselectedCategoryId={preselectedCategoryId}
      />
    </Modal>
  );
};

export default AddTransactionModal;