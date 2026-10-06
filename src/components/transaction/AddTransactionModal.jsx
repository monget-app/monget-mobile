import React, { useState } from 'react';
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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  DEFAULT_TRANSFER_WALLETS,
  QUICK_INCREMENT_CHIPS,
  QUICK_INCREMENT_CHIPS_TRANSFER,
} from '../../constants';
import { insertTransaction } from '../../database';
import { useAppStore } from '../../store';

export const AddTransactionModal = ({
  visible = false,
  onClose,
  onSubmit,
}) => {
  // Zustand store action
  const refreshHomeData = useAppStore((state) => state.refreshHomeData);

  // 1. Manajemen State Inti untuk Input Pengguna
  const [amount, setAmount] = useState('0'); // Default '0' string
  const [transactionType, setTransactionType] = useState('expense'); // Default 'expense' ('expense' | 'income' | 'transfer')
  const [selectedWallet, setSelectedWallet] = useState(DEFAULT_TRANSFER_WALLETS[0]);
  const [selectedCategory, setSelectedCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [note, setNote] = useState('');

  // State khusus mode transfer (Dompet Asal & Dompet Tujuan)
  const [fromWallet, setFromWallet] = useState(DEFAULT_TRANSFER_WALLETS[0]);
  const [toWallet, setToWallet] = useState(DEFAULT_TRANSFER_WALLETS[1]);

  // Floating Dropdown state: null | 'category' | 'wallet-source' | 'wallet-from' | 'wallet-to'
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [isInputFocused, setIsInputFocused] = useState(false);

  const currentCategories =
    transactionType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const currentQuickChips =
    transactionType === 'transfer'
      ? QUICK_INCREMENT_CHIPS_TRANSFER
      : QUICK_INCREMENT_CHIPS;

  // Helper untuk menutup modal & mereset dropdown
  const handleModalClose = () => {
    setActiveDropdown(null);
    if (onClose) {
      onClose();
    }
  };

  // Swap dompet pada mode transfer
  const handleSwapWallets = () => {
    const temp = fromWallet;
    setFromWallet(toWallet);
    setToWallet(temp);
  };

  /**
   * 2. Mesin Pengeklik Angka (1-9, 0, 000)
   * Dilengkapi validasi mencegah '0' atau '000' berulang di awal (mencegah '00050')
   */
  const handleNumberPress = (num) => {
    setAmount((prev) => {
      // Jika angka saat ini masih '0'
      if (prev === '0') {
        // Cegah pengguna mengetik '0' atau '000' berkali-kali di awal
        if (num === '0' || num === '000') return '0';
        return num; // Ganti '0' dengan angka yang ditekan (cth: '5')
      }

      // Batasi maksimal 12 digit agar UI tetap proporsional
      if (prev.length >= 12) return prev;

      // Rangkai angka
      return prev + num;
    });
  };

  /**
   * 3. Fungsi Backspace
   * Menghapus satu digit terakhir, dan mengembalikan ke '0' jika digit habis
   */
  const handleBackspace = () => {
    setAmount((prev) => {
      // Jika sisa 1 digit atau habis, kembalikan ke '0'
      if (prev.length <= 1) return '0';
      // Hapus satu digit terakhir
      return prev.slice(0, -1);
    });
  };

  /**
   * 4. Fungsi Quick Add
   * Mengubah string amount menjadi integer, menjumlahkan dengan nilai nominal tombol,
   * lalu mengonversi kembali ke string.
   */
  const handleQuickAdd = (value) => {
    const currentInteger = parseInt(amount, 10) || 0;
    const nextAmount = currentInteger + value;
    setAmount(nextAmount.toString());
  };

  /**
   * 5. Fungsi Format Rupiah untuk me-render state amount di UI
   */
  const formatRupiah = (val) => {
    if (!val || val === '0') return '0';
    return String(val).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  /**
   * 6. Fungsi handleSaveTransaction()
   * Melakukan validasi dasar:
   * - amount > 0
   * - selectedWallet & selectedCategory tidak kosong (kecuali mode transfer)
   * Jika valid:
   * - Membungkus payload JSON (termasuk tanggal ISO)
   * - Menampilkan payload ke console.log
   * - Mereset semua state ke kondisi default
   * - Menutup modal
   */
  const handleSaveTransaction = async () => {
    const numericAmount = parseInt(amount, 10) || 0;

    // 1. Validasi nominal harus lebih dari 0
    if (numericAmount <= 0) {
      Alert.alert(
        'Nominal Kosong',
        'Silakan masukkan nominal transaksi lebih dari 0.'
      );
      return;
    }

    // 2. Validasi kelengkapan dompet & kategori
    if (transactionType !== 'transfer') {
      if (!selectedWallet) {
        Alert.alert('Peringatan', 'Silakan pilih dompet terlebih dahulu.');
        return;
      }
      if (!selectedCategory) {
        Alert.alert('Peringatan', 'Silakan pilih kategori transaksi terlebih dahulu.');
        return;
      }
    } else {
      if (!fromWallet || !toWallet) {
        Alert.alert('Peringatan', 'Silakan pilih dompet asal dan dompet tujuan.');
        return;
      }
      if (fromWallet.id === toWallet.id) {
        Alert.alert('Peringatan', 'Dompet asal dan tujuan tidak boleh sama.');
        return;
      }
    }

    // 3. Bungkus semua state ke satu objek payload JSON
    const payload = {
      type: transactionType,
      amount: numericAmount,
      wallet_id: transactionType === 'transfer' ? fromWallet.id : selectedWallet.id,
      category_id: transactionType === 'transfer' ? null : selectedCategory.id,
      to_wallet_id: transactionType === 'transfer' ? toWallet.id : null,
      wallet: selectedWallet,
      category: selectedCategory,
      fromWallet: transactionType === 'transfer' ? fromWallet : null,
      toWallet: transactionType === 'transfer' ? toWallet : null,
      note: note.trim(),
      date: new Date().toISOString(),
    };

    // 4. Eksekusi penyimpanan ke SQLite lokal dalam blok try-catch
    try {
      const savedTransaction = await insertTransaction(payload);

      // Panggil action Zustand untuk memperbarui totalBalance dan recentTransactions secara instan
      await refreshHomeData();

      // Jalankan callback onSubmit jika tersedia untuk refresh UI parent
      if (onSubmit) {
        onSubmit(savedTransaction);
      }

      // Tampilkan notifikasi sukses
      Alert.alert(
        'Transaksi Berhasil!',
        `Transaksi sebesar Rp ${formatRupiah(amount)} berhasil disimpan ke database lokal SQLite.`
      );

      // 5. Reset semua state kembali ke kondisi awal
      setAmount('0');
      setNote('');
      setTransactionType('expense');
      setSelectedCategory(EXPENSE_CATEGORIES[0]);
      setSelectedWallet(DEFAULT_TRANSFER_WALLETS[0]);
      setFromWallet(DEFAULT_TRANSFER_WALLETS[0]);
      setToWallet(DEFAULT_TRANSFER_WALLETS[1]);
      setActiveDropdown(null);

      // 6. Tutup modal
      if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error('[SQLite Error] Gagal menyimpan transaksi:', error);
      Alert.alert(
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
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleModalClose}
    >
      <TouchableWithoutFeedback onPress={handleModalClose}>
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
                    setSelectedCategory(EXPENSE_CATEGORIES[0]);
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
                    setSelectedCategory(INCOME_CATEGORIES[0]);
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
                      className="flex-1 bg-white border border-slate-200/90 rounded-xl px-3 py-1.5 flex-row items-center justify-between"
                    >
                      <View className="flex-1 mr-1">
                        <Text className="text-[10px] font-outfit text-slate-400">Dari</Text>
                        <Text className="text-[12px] font-outfit-semibold text-slate-800 font-bold" numberOfLines={1}>
                          {fromWallet.label}
                        </Text>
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
                      className="flex-1 bg-white border border-slate-200/90 rounded-xl px-3 py-1.5 flex-row items-center justify-between"
                    >
                      <View className="flex-1 mr-1">
                        <Text className="text-[10px] font-outfit text-slate-400">Ke</Text>
                        <Text className="text-[12px] font-outfit-semibold text-slate-800 font-bold" numberOfLines={1}>
                          {toWallet.label}
                        </Text>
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
                      className="flex-1 flex-row items-center justify-between bg-slate-50 border border-slate-200/80 px-3.5 py-2 rounded-2xl"
                    >
                      <Text className="text-[13px] font-outfit-medium text-slate-800">
                        {selectedCategory.label}
                      </Text>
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
                      className="flex-row items-center bg-slate-50 border border-slate-200/80 px-3.5 py-2 rounded-2xl"
                    >
                      <Text className="text-[12px] font-outfit-medium text-slate-700 mr-1.5">
                        {selectedWallet.label}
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
                          const isSelected = selectedCategory.id === cat.id;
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
                                  ? 'bg-emerald-50 border-emerald-400 shadow-xs'
                                  : 'bg-slate-50 border-slate-200/80 active:bg-slate-100'
                              }`}
                            >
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
                            : selectedWallet.id === w.id;

                        return (
                          <TouchableOpacity
                            key={w.id}
                            activeOpacity={0.7}
                            onPress={() => {
                              if (activeDropdown === 'wallet-from') setFromWallet(w);
                              else if (activeDropdown === 'wallet-to') setToWallet(w);
                              else setSelectedWallet(w);
                              setActiveDropdown(null);
                            }}
                            className={`flex-1 min-w-[46%] px-3 py-2.5 rounded-xl flex-row items-center border ${
                              isSelected
                                ? 'bg-indigo-50 border-indigo-400 shadow-xs'
                                : 'bg-slate-50 border-slate-200/80 active:bg-slate-100'
                            }`}
                          >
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

              {/* Backdrop untuk menutup floating dropdown saat klik di luar */}
              {activeDropdown !== null && (
                <TouchableWithoutFeedback onPress={() => setActiveDropdown(null)}>
                  <View className="absolute inset-0 z-20 bg-transparent" />
                </TouchableWithoutFeedback>
              )}

              {/* 3. Area Tampilan Nominal (Amount Display dengan formatRupiah) */}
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
                    {formatRupiah(amount)}
                  </Text>
                </View>
              </View>

              {/* Divider */}
              <View className="h-[1px] bg-slate-100 my-2.5" />

              {/* 4. Tombol-tombol Quick Add (+10k, +20k, +50k, +100k, dll) */}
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
                        onPress={() =>
                          k === 'backspace' ? handleBackspace() : handleNumberPress(k)
                        }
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

              {/* 6. Kolom Catatan (Note Input) */}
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
                onPress={handleSaveTransaction}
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
