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
  Alert,
  Keyboard,
  KeyboardAvoidingView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  DEFAULT_TRANSFER_WALLETS,
  QUICK_INCREMENT_CHIPS,
  QUICK_INCREMENT_CHIPS_TRANSFER,
} from '../../constants';
import { insertTransaction, SYSTEM_CATEGORY_NAMES } from '../../database';
import { useAppStore } from '../../store';
import { colors } from '../../theme/colors';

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
  } = useAppStore();

  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const chevronColor = isDark ? '#94A3B8' : '#64748B';

  const availableWallets =
    wallets && wallets.length > 0
      ? wallets.map((w) => ({ id: w.id, label: w.name }))
      : DEFAULT_TRANSFER_WALLETS;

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
    availableWallets[0] ||
    DEFAULT_TRANSFER_WALLETS[0];
  const [selectedWallet, setSelectedWallet] = useState(initialWallet);

  const initialFromWallet =
    (editingTransaction?.type === 'transfer' &&
      editingTransaction?.wallet_id &&
      availableWallets.find((w) => w.id === editingTransaction.wallet_id)) ||
    availableWallets[0] ||
    DEFAULT_TRANSFER_WALLETS[0];
  const [fromWallet, setFromWallet] = useState(initialFromWallet);

  const initialToWallet =
    (editingTransaction?.to_wallet_id &&
      availableWallets.find((w) => w.id === editingTransaction.to_wallet_id)) ||
    availableWallets.find((w) => w.id !== initialFromWallet.id) ||
    availableWallets[1] ||
    DEFAULT_TRANSFER_WALLETS[1];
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
    currentCategories.find((c) => c.id === selectedCategory?.id) ||
    currentCategories[0] ||
    (transactionType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]);

  // Active wallets with robust fallback jika dompet dihapus atau belum sync
  const currentSelectedWallet =
    availableWallets.find((w) => w.id === selectedWallet?.id) ||
    availableWallets[0] ||
    DEFAULT_TRANSFER_WALLETS[0];
  const currentFromWallet =
    availableWallets.find((w) => w.id === fromWallet?.id) ||
    availableWallets[0] ||
    DEFAULT_TRANSFER_WALLETS[0];
  const currentToWallet =
    availableWallets.find((w) => w.id === toWallet?.id) ||
    availableWallets.find((w) => w.id !== currentFromWallet.id) ||
    availableWallets[1] ||
    availableWallets[0] ||
    DEFAULT_TRANSFER_WALLETS[1];

  // Status validasi mode transfer & dompet
  const isTransfer = transactionType === 'transfer';
  const hasInsufficientWallets = isTransfer && availableWallets.length < 2;
  const isSameWallet =
    isTransfer && currentFromWallet?.id === currentToWallet?.id;
  const hasNoWallets = availableWallets.length === 0;

  const isSubmitDisabled = isTransfer
    ? hasInsufficientWallets || isSameWallet
    : hasNoWallets;

  // Cross-platform alert helper
  const notifyUser = (title, message) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  // Floating Dropdown state: null | 'category' | 'wallet-source' | 'wallet-from' | 'wallet-to'
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [isInputFocused, setIsInputFocused] = useState(false);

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
    const nextAmount = currentInteger + value;
    setAmount(nextAmount.toString());
  };

  const formatRupiah = (val) => {
    if (!val || val === '0') return '0';
    return String(val).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  const handleSaveTransaction = async () => {
    const numericAmount = parseInt(amount, 10) || 0;
    if (numericAmount <= 0) {
      notifyUser('Nominal Kosong', 'Silakan masukkan nominal transaksi lebih dari 0.');
      return;
    }

    if (!isTransfer && !currentSelectedCategory) {
      notifyUser('Kategori Belum Dipilih', 'Silakan pilih kategori transaksi.');
      return;
    }

    if (isTransfer) {
      if (!currentFromWallet || !currentToWallet) {
        notifyUser('Peringatan', 'Silakan pilih dompet asal dan dompet tujuan.');
        return;
      }
      if (currentFromWallet.id === currentToWallet.id) {
        notifyUser(
          'Dompet Sama',
          'Dompet asal dan tujuan tidak boleh sama. Silakan pilih dompet tujuan yang berbeda.'
        );
        return;
      }
    }

    const payload = {
      type: transactionType,
      amount: numericAmount,
      wallet_id: transactionType === 'transfer' ? currentFromWallet.id : currentSelectedWallet.id,
      category_id: transactionType === 'transfer' ? null : currentSelectedCategory?.id,
      to_wallet_id: transactionType === 'transfer' ? currentToWallet.id : null,
      wallet: currentSelectedWallet,
      category: currentSelectedCategory,
      fromWallet: transactionType === 'transfer' ? currentFromWallet : null,
      toWallet: transactionType === 'transfer' ? currentToWallet : null,
      note: note.trim(),
      date: editingTransaction?.date || new Date().toISOString(),
    };

    try {
      if (editingTransaction) {
        await updateTransaction(editingTransaction, payload);
        notifyUser(
          'Transaksi Berhasil Diperbarui!',
          `Perubahan transaksi sebesar Rp ${formatRupiah(amount)} berhasil disimpan.`
        );
      } else {
        const savedTransaction = await insertTransaction(payload);
        await refreshHomeData();

        if (onSubmit) {
          onSubmit(savedTransaction);
        }

        notifyUser(
          'Transaksi Berhasil!',
          `Transaksi sebesar Rp ${formatRupiah(amount)} berhasil disimpan ke database lokal SQLite.`
        );
      }

      setEditingTransaction(null);
      if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error('[SQLite Error] Gagal menyimpan transaksi:', error);
      notifyUser(
        'Gagal Menyimpan Transaksi',
        error.message || 'Terjadi kesalahan saat menyimpan transaksi ke database lokal.'
      );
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
      }}
    >
      <TouchableWithoutFeedback onPress={handleModalClose}>
        <View style={{ flex: 1 }} />
      </TouchableWithoutFeedback>

      <View
        style={{ maxHeight: '92%' }}
        className="bg-white dark:bg-slate-900 border-t border-transparent dark:border-slate-800 rounded-t-[32px] px-5 pt-3 pb-8 shadow-2xl relative"
      >
        {/* Top Drag Handle Indicator */}
        <View className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full self-center mb-3" />

        {/* Banner Indikator Mode Ubah Transaksi */}
        {editingTransaction && (
          <View className="flex-row items-center justify-between bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/90 dark:border-emerald-800 rounded-2xl px-3.5 py-2 mb-3">
            <View className="flex-row items-center">
              <Ionicons name="pencil" size={13} color={isDark ? '#34D399' : colors.brand} style={{ marginRight: 6 }} />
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
                      <Text className="text-[12px] font-outfit-semibold text-slate-800 dark:text-slate-100 font-bold" numberOfLines={1}>
                        {currentFromWallet.label}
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
                    className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-700 items-center justify-center mx-2"
                  >
                    <Ionicons name="swap-horizontal" size={16} color={isDark ? '#818CF8' : '#4F46E5'} />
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
                      <Text className="text-[12px] font-outfit-semibold text-slate-800 dark:text-slate-100 font-bold" numberOfLines={1}>
                        {currentToWallet.label}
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
                    className="text-[13px] font-outfit-medium text-slate-800 dark:text-slate-100 flex-1"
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
                  className="flex-row items-center bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 px-3.5 py-2 rounded-2xl"
                >
                  <Text className="text-[12px] font-outfit-medium text-slate-700 dark:text-slate-200 mr-1.5">
                    {currentSelectedWallet.label}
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
                    <Ionicons name="close" size={13} color={isDark ? '#CBD5E1' : '#64748B'} />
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
                      : 'Pilih Dompet Akun'}
                  </Text>
                  <TouchableOpacity
                    onPress={() => setActiveDropdown(null)}
                    hitSlop={8}
                    className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-700 items-center justify-center"
                  >
                    <Ionicons name="close" size={13} color={isDark ? '#CBD5E1' : '#64748B'} />
                  </TouchableOpacity>
                </View>

                <ScrollView style={{ maxHeight: 200 }} showsVerticalScrollIndicator={false}>
                  <View className="flex-row flex-wrap gap-2 pb-1">
                    {availableWallets.map((w) => {
                      const isSelected =
                        activeDropdown === 'wallet-from'
                          ? currentFromWallet.id === w.id
                          : activeDropdown === 'wallet-to'
                          ? currentToWallet.id === w.id
                          : currentSelectedWallet.id === w.id;

                      const isOppositeWallet =
                        activeDropdown === 'wallet-from'
                          ? currentToWallet.id === w.id
                          : activeDropdown === 'wallet-to'
                          ? currentFromWallet.id === w.id
                          : false;

                      return (
                        <TouchableOpacity
                          key={w.id}
                          activeOpacity={0.7}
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
          <View className="items-center py-1">
            <Text className="text-[11px] font-outfit-semibold text-slate-400 tracking-widest uppercase mb-1">
              {transactionType === 'expense'
                ? 'Nominal Pengeluaran'
                : transactionType === 'income'
                ? 'Nominal Pemasukan'
                : 'Nominal Transfer'}
            </Text>
            <View className="flex-row items-baseline justify-center">
              <Text
                className={`text-[24px] font-inter-semibold mr-1.5 ${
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
              <Text className="text-[36px] font-inter-bold font-bold text-slate-900 dark:text-slate-50 tracking-tight">
                {formatRupiah(amount)}
              </Text>
            </View>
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
              selectionColor={isDark ? '#34D399' : '#006A4E'}
              style={Platform.OS === 'web' ? { outlineStyle: 'none' } : undefined}
              className="flex-1 text-[13px] font-outfit text-slate-800 dark:text-slate-100 ml-2 py-0"
            />
            {note.length > 0 && (
              <TouchableOpacity onPress={() => setNote('')} hitSlop={8}>
                <Ionicons name="close-circle" size={16} color={isDark ? '#64748B' : '#CBD5E1'} />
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
                onPress={() => handleQuickAdd(chip.val)}
                className="flex-1 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-full items-center justify-center active:bg-slate-100 dark:active:bg-slate-700"
              >
                <Text className="text-[11px] font-inter-semibold text-slate-700 dark:text-slate-200 font-semibold">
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
                    onPress={() =>
                      k === 'backspace' ? handleBackspace() : handleNumberPress(k)
                    }
                    className="flex-1 h-[48px] bg-[#F1F4F9] dark:bg-slate-800 rounded-2xl items-center justify-center active:bg-slate-200 dark:active:bg-slate-700"
                  >
                    {k === 'backspace' ? (
                      <Ionicons name="backspace-outline" size={21} color={isDark ? '#F1F5F9' : '#1E293B'} />
                    ) : (
                      <Text className="text-[20px] font-inter-bold font-semibold text-slate-800 dark:text-slate-100">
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
              {editingTransaction ? (
                'Perbarui Transaksi'
              ) : isTransfer ? (
                hasInsufficientWallets
                  ? 'Minimal Butuh 2 Dompet'
                  : isSameWallet
                  ? 'Pilih Dompet Tujuan Berbeda'
                  : 'Pindahkan Saldo Sekarang'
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
  const { editingTransaction, setEditingTransaction } = useAppStore();

  if (!visible) return null;

  const handleClose = () => {
    setEditingTransaction(null);
    if (onClose) onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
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