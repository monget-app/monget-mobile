import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  TouchableWithoutFeedback,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  DEFAULT_TRANSFER_WALLETS,
  QUICK_INCREMENT_CHIPS,
  QUICK_INCREMENT_CHIPS_TRANSFER,
} from '../../constants';
import { formatRupiah } from '../../utils';

export const AddTransactionModal = ({
  visible = false,
  onClose,
  onSubmit,
}) => {
  // Transaction Mode: 'expense' | 'income' | 'transfer'
  const [transactionType, setTransactionType] = useState('expense');

  // Categories & Wallets state
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [sourceWallet, setSourceWallet] = useState(DEFAULT_TRANSFER_WALLETS[0]); // for expense / income
  const [fromWallet, setFromWallet] = useState(DEFAULT_TRANSFER_WALLETS[0]); // for transfer
  const [toWallet, setToWallet] = useState(DEFAULT_TRANSFER_WALLETS[1]); // for transfer

  // Floating Dropdown state: null | 'category' | 'wallet-source' | 'wallet-from' | 'wallet-to'
  const [activeDropdown, setActiveDropdown] = useState(null);

  // Value & notes
  const [amountStr, setAmountStr] = useState('50000');
  const [note, setNote] = useState('');
  const [isInputFocused, setIsInputFocused] = useState(false);

  const currentCategories =
    transactionType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const currentQuickChips =
    transactionType === 'transfer'
      ? QUICK_INCREMENT_CHIPS_TRANSFER
      : QUICK_INCREMENT_CHIPS;

  // Reset dropdown when modal opens or closes
  useEffect(() => {
    if (visible) {
      setActiveDropdown(null);
    }
  }, [visible]);

  // Swap wallets in transfer mode
  const handleSwapWallets = () => {
    const temp = fromWallet;
    setFromWallet(toWallet);
    setToWallet(temp);
  };

  // Numpad keypress handler
  const handleNumPress = (val) => {
    if (val === 'backspace') {
      setAmountStr((prev) => {
        if (prev.length <= 1) return '0';
        return prev.slice(0, -1);
      });
      return;
    }

    if (val === '000') {
      setAmountStr((prev) => {
        if (prev === '0' || prev === '') return '0';
        if (prev.length >= 9) return prev; // max 999 million
        return prev + '000';
      });
      return;
    }

    if (val === '0') {
      setAmountStr((prev) => {
        if (prev === '0') return '0';
        if (prev.length >= 10) return prev;
        return prev + '0';
      });
      return;
    }

    // Numbers 1 - 9
    setAmountStr((prev) => {
      if (prev === '0' || prev === '') return val;
      if (prev.length >= 10) return prev;
      return prev + val;
    });
  };

  // Quick increment chips
  const handleQuickAdd = (valueToAdd) => {
    const current = Number(amountStr) || 0;
    setAmountStr(String(current + valueToAdd));
  };

  // Handle Save Submission
  const handleSave = () => {
    const finalAmount = Number(amountStr) || 0;
    if (finalAmount <= 0) return;

    if (onSubmit) {
      if (transactionType === 'transfer') {
        onSubmit({
          type: 'transfer',
          amount: finalAmount,
          fromWallet,
          toWallet,
          note: note.trim(),
          date: new Date().toISOString(),
        });
      } else {
        onSubmit({
          type: transactionType,
          category,
          wallet: sourceWallet,
          amount: finalAmount,
          note: note.trim(),
          date: new Date().toISOString(),
        });
      }
    }

    // Reset default
    setAmountStr('50000');
    setNote('');
    setActiveDropdown(null);
    if (onClose) onClose();
  };

  const numpadKeys = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['000', '0', 'backspace'],
  ];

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
            <View className="bg-white rounded-t-[32px] px-5 pt-3 pb-8 shadow-2xl relative">
              {/* Top Drag Handle Indicator */}
              <View className="w-12 h-1.5 bg-slate-200 rounded-full self-center mb-3" />

              {/* 1. Three-way Segmented Navigation (Pengeluaran | Pemasukan | Transfer) */}
              <View className="flex-row bg-slate-100 p-1 rounded-2xl mb-3">
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => {
                    setTransactionType('expense');
                    setCategory(EXPENSE_CATEGORIES[0]);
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
                        : 'text-slate-600'
                    }`}
                  >
                    Pengeluaran
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => {
                    setTransactionType('income');
                    setCategory(INCOME_CATEGORIES[0]);
                    setActiveDropdown(null);
                  }}
                  className={`flex-1 py-2 items-center justify-center rounded-xl ${
                    transactionType === 'income'
                      ? 'bg-[#006A4E] shadow-xs'
                      : 'bg-transparent'
                  }`}
                >
                  <Text
                    className={`font-outfit-bold text-[13px] font-semibold ${
                      transactionType === 'income'
                        ? 'text-white'
                        : 'text-slate-600'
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
                        : 'text-slate-600'
                    }`}
                  >
                    Transfer
                  </Text>
                </TouchableOpacity>
              </View>

              {/* 2. Context Controls Row (Relative wrapper for Floating Dropdowns) */}
              <View className="relative z-30 mb-2.5">
                {transactionType === 'transfer' ? (
                  /* Mode Transfer: Dari Dompet -> Ke Dompet */
                  <View className="flex-row items-center justify-between bg-slate-50 border border-slate-200/80 rounded-2xl p-2.5">
                    {/* From Wallet Pill */}
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() =>
                        setActiveDropdown(activeDropdown === 'wallet-from' ? null : 'wallet-from')
                      }
                      className="flex-1 bg-white border border-slate-200/90 rounded-xl px-2.5 py-1.5 flex-row items-center justify-between"
                    >
                      <View className="flex-row items-center flex-1 mr-1">
                        <Text className="mr-1.5 text-sm">{fromWallet.icon}</Text>
                        <View>
                          <Text className="text-[10px] font-outfit text-slate-400">Dari</Text>
                          <Text className="text-[12px] font-outfit-semibold text-slate-800 font-bold" numberOfLines={1}>
                            {fromWallet.label}
                          </Text>
                        </View>
                      </View>
                      <Ionicons
                        name={activeDropdown === 'wallet-from' ? 'chevron-up' : 'chevron-down'}
                        size={13}
                        color="#64748B"
                      />
                    </TouchableOpacity>

                    {/* Swap Button */}
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={handleSwapWallets}
                      className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-200 items-center justify-center mx-2"
                    >
                      <Ionicons name="swap-horizontal" size={17} color="#4F46E5" />
                    </TouchableOpacity>

                    {/* To Wallet Pill */}
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() =>
                        setActiveDropdown(activeDropdown === 'wallet-to' ? null : 'wallet-to')
                      }
                      className="flex-1 bg-white border border-slate-200/90 rounded-xl px-2.5 py-1.5 flex-row items-center justify-between"
                    >
                      <View className="flex-row items-center flex-1 mr-1">
                        <Text className="mr-1.5 text-sm">{toWallet.icon}</Text>
                        <View>
                          <Text className="text-[10px] font-outfit text-slate-400">Ke</Text>
                          <Text className="text-[12px] font-outfit-semibold text-slate-800 font-bold" numberOfLines={1}>
                            {toWallet.label}
                          </Text>
                        </View>
                      </View>
                      <Ionicons
                        name={activeDropdown === 'wallet-to' ? 'chevron-up' : 'chevron-down'}
                        size={13}
                        color="#64748B"
                      />
                    </TouchableOpacity>
                  </View>
                ) : (
                  /* Mode Expense / Income: Kategori & Dompet Sumber */
                  <View className="flex-row items-center justify-between gap-x-2">
                    {/* Category Pill Dropdown Trigger */}
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() =>
                        setActiveDropdown(activeDropdown === 'category' ? null : 'category')
                      }
                      className="flex-1 flex-row items-center justify-between bg-slate-50 border border-slate-200/80 px-3 py-2 rounded-2xl"
                    >
                      <View className="flex-row items-center">
                        <Text className="text-sm mr-2">{category.icon}</Text>
                        <Text className="text-[13px] font-outfit-medium text-slate-800">
                          {category.label}
                        </Text>
                      </View>
                      <Ionicons
                        name={activeDropdown === 'category' ? 'chevron-up' : 'chevron-down'}
                        size={14}
                        color="#64748B"
                      />
                    </TouchableOpacity>

                    {/* Wallet Pill Dropdown Trigger */}
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() =>
                        setActiveDropdown(activeDropdown === 'wallet-source' ? null : 'wallet-source')
                      }
                      className="flex-row items-center bg-slate-50 border border-slate-200/80 px-3 py-2 rounded-2xl"
                    >
                      <Text className="text-sm mr-1.5">{sourceWallet.icon}</Text>
                      <Text className="text-[12px] font-outfit-medium text-slate-700 mr-1.5">
                        {sourceWallet.label}
                      </Text>
                      <Ionicons
                        name={activeDropdown === 'wallet-source' ? 'chevron-up' : 'chevron-down'}
                        size={13}
                        color="#64748B"
                      />
                    </TouchableOpacity>
                  </View>
                )}

                {/* --- FLOATING DROPDOWN: KATEGORI (Absolute, No Layout Shift) --- */}
                {activeDropdown === 'category' && (
                  <View className="absolute top-[102%] left-0 right-0 mt-1 bg-white rounded-2xl p-3 border border-slate-200/90 shadow-2xl z-50">
                    <View className="flex-row items-center justify-between pb-2 mb-2 border-b border-slate-100">
                      <Text className="text-[11px] font-outfit-bold text-slate-400 font-bold uppercase tracking-wider">
                        Pilih Kategori {transactionType === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                      </Text>
                      <TouchableOpacity
                        onPress={() => setActiveDropdown(null)}
                        hitSlop={8}
                        className="w-5 h-5 rounded-full bg-slate-100 items-center justify-center"
                      >
                        <Ionicons name="close" size={13} color="#64748B" />
                      </TouchableOpacity>
                    </View>

                    <ScrollView style={{ maxHeight: 200 }} showsVerticalScrollIndicator={false}>
                      <View className="flex-row flex-wrap gap-2 pb-1">
                        {currentCategories.map((cat) => {
                          const isSelected = category.id === cat.id;
                          return (
                            <TouchableOpacity
                              key={cat.id}
                              activeOpacity={0.7}
                              onPress={() => {
                                setCategory(cat);
                                setActiveDropdown(null);
                              }}
                              className={`px-3 py-2 rounded-xl flex-row items-center border ${
                                isSelected
                                  ? 'bg-emerald-50 border-emerald-400 shadow-xs'
                                  : 'bg-slate-50 border-slate-200/80 active:bg-slate-100'
                              }`}
                            >
                              <Text className="mr-1.5 text-base">{cat.icon}</Text>
                              <Text
                                className={`text-xs font-outfit-medium ${
                                  isSelected ? 'text-emerald-800 font-bold' : 'text-slate-700'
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

                {/* --- FLOATING DROPDOWN: DOMPET / WALLET (Absolute, No Layout Shift) --- */}
                {(activeDropdown === 'wallet-source' ||
                  activeDropdown === 'wallet-from' ||
                  activeDropdown === 'wallet-to') && (
                  <View className="absolute top-[102%] left-0 right-0 mt-1 bg-white rounded-2xl p-3 border border-slate-200/90 shadow-2xl z-50">
                    <View className="flex-row items-center justify-between pb-2 mb-2 border-b border-slate-100">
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
                        className="w-5 h-5 rounded-full bg-slate-100 items-center justify-center"
                      >
                        <Ionicons name="close" size={13} color="#64748B" />
                      </TouchableOpacity>
                    </View>

                    <View className="flex-row flex-wrap gap-2 pb-1">
                      {DEFAULT_TRANSFER_WALLETS.map((w) => {
                        const isSelected =
                          activeDropdown === 'wallet-from'
                            ? fromWallet.id === w.id
                            : activeDropdown === 'wallet-to'
                            ? toWallet.id === w.id
                            : sourceWallet.id === w.id;

                        return (
                          <TouchableOpacity
                            key={w.id}
                            activeOpacity={0.7}
                            onPress={() => {
                              if (activeDropdown === 'wallet-from') setFromWallet(w);
                              else if (activeDropdown === 'wallet-to') setToWallet(w);
                              else setSourceWallet(w);
                              setActiveDropdown(null);
                            }}
                            className={`flex-1 min-w-[46%] px-3 py-2.5 rounded-xl flex-row items-center border ${
                              isSelected
                                ? 'bg-indigo-50 border-indigo-400 shadow-xs'
                                : 'bg-slate-50 border-slate-200/80 active:bg-slate-100'
                            }`}
                          >
                            <Text className="mr-2 text-base">{w.icon}</Text>
                            <Text
                              className={`text-xs font-outfit-medium ${
                                isSelected ? 'text-indigo-900 font-bold' : 'text-slate-800'
                              }`}
                            >
                              {w.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                )}
              </View>

              {/* Backdrop to dismiss floating dropdown on outside click */}
              {activeDropdown !== null && (
                <TouchableWithoutFeedback onPress={() => setActiveDropdown(null)}>
                  <View className="absolute inset-0 z-20 bg-transparent" />
                </TouchableWithoutFeedback>
              )}

              {/* 3. Amount Display Area (Stable & Unmoving) */}
              <View className="items-center py-1">
                <Text className="text-[10px] font-outfit-semibold text-slate-400 tracking-widest uppercase mb-1">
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
                        ? 'text-emerald-600'
                        : 'text-indigo-600'
                    }`}
                  >
                    {transactionType === 'expense'
                      ? '-'
                      : transactionType === 'income'
                      ? '+'
                      : '⇄'}{' '}
                    Rp
                  </Text>
                  <Text className="text-[36px] font-inter-bold font-bold text-slate-900 tracking-tight">
                    {formatRupiah(amountStr, false)}
                  </Text>
                </View>
              </View>

              {/* Divider */}
              <View className="h-[1px] bg-slate-100 my-2.5" />

              {/* 4. Quick Increment Chips */}
              <View className="flex-row items-center justify-between mb-3 gap-x-2">
                {currentQuickChips.map((chip) => (
                  <TouchableOpacity
                    key={chip.label}
                    activeOpacity={0.7}
                    onPress={() => handleQuickAdd(chip.val)}
                    className="flex-1 py-1.5 bg-slate-50 border border-slate-200/80 rounded-full items-center justify-center active:bg-slate-100"
                  >
                    <Text className="text-[11px] font-inter-semibold text-slate-700 font-semibold">
                      {chip.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* 5. Custom Numpad Grid */}
              <View className="gap-y-2 mb-3">
                {numpadKeys.map((row, rowIdx) => (
                  <View key={rowIdx} className="flex-row justify-between gap-x-2">
                    {row.map((k) => (
                      <TouchableOpacity
                        key={k}
                        activeOpacity={0.65}
                        onPress={() => handleNumPress(k)}
                        className="flex-1 h-[48px] bg-[#F1F4F9] rounded-2xl items-center justify-center active:bg-slate-200"
                      >
                        {k === 'backspace' ? (
                          <Ionicons name="backspace-outline" size={21} color="#1E293B" />
                        ) : (
                          <Text className="text-[20px] font-inter-bold font-semibold text-slate-800">
                            {k}
                          </Text>
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                ))}
              </View>

              {/* 6. Note Field - Outline black box removed on web & native */}
              <View
                className={`bg-slate-50 border rounded-xl px-3.5 py-2.5 flex-row items-center mb-3.5 ${
                  isInputFocused ? 'border-emerald-600/60 bg-white' : 'border-slate-200/80'
                }`}
              >
                <Ionicons name="document-text-outline" size={17} color="#94A3B8" />
                <TextInput
                  value={note}
                  onChangeText={setNote}
                  onFocus={() => setIsInputFocused(true)}
                  onBlur={() => setIsInputFocused(false)}
                  placeholder={
                    transactionType === 'transfer'
                      ? 'Catatan transfer (cth. Tarik tunai ATM, Top up Gopay)...'
                      : transactionType === 'income'
                      ? 'Catatan pemasukan (cth. Bonus project, Freelance)...'
                      : 'Catatan pengeluaran (cth. Nasi Padang, Kopi susu)...'
                  }
                  placeholderTextColor="#94A3B8"
                  selectionColor="#006A4E"
                  style={Platform.OS === 'web' ? { outlineStyle: 'none' } : undefined}
                  className="flex-1 text-[13px] font-outfit text-slate-800 ml-2 py-0"
                />
                {note.length > 0 && (
                  <TouchableOpacity onPress={() => setNote('')} hitSlop={8}>
                    <Ionicons name="close-circle" size={16} color="#CBD5E1" />
                  </TouchableOpacity>
                )}
              </View>

              {/* 7. Primary Action Button */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleSave}
                className={`w-full py-3.5 rounded-2xl items-center justify-center shadow-md active:opacity-90 ${
                  transactionType === 'transfer'
                    ? 'bg-indigo-600 shadow-indigo-900/20'
                    : transactionType === 'expense'
                    ? 'bg-rose-600 shadow-rose-900/20'
                    : 'bg-[#006A4E] shadow-emerald-900/20'
                }`}
              >
                <Text className="text-white font-outfit-bold font-bold text-[15px] tracking-wide">
                  {transactionType === 'transfer'
                    ? 'Pindahkan Saldo Sekarang'
                    : transactionType === 'expense'
                    ? 'Simpan Pengeluaran'
                    : 'Simpan Pemasukan'}
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};
