import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const sortOptions = [
  { id: 'newest', label: 'Terbaru', icon: 'time-outline' },
  { id: 'oldest', label: 'Terlama', icon: 'hourglass-outline' },
  { id: 'highest', label: 'Nominal Terbesar', icon: 'trending-up-outline' },
  { id: 'lowest', label: 'Nominal Terkecil', icon: 'trending-down-outline' },
];

/**
 * Konten Form Bottom Sheet Filter
 * Mengelola state draft secara mandiri saat modal dibuka
 */
const FilterSheetContent = ({
  onClose,
  wallets = [],
  categories = [],
  activeTabType = 'semua',
  initialWalletId = null,
  initialCategoryId = null,
  initialSortBy = 'newest',
  onApply,
  onReset,
}) => {
  const [draftWalletId, setDraftWalletId] = useState(initialWalletId);
  const [draftCategoryId, setDraftCategoryId] = useState(initialCategoryId);
  const [draftSortBy, setDraftSortBy] = useState(initialSortBy);

  const handleApply = () => {
    if (onApply) {
      onApply({
        walletId: draftWalletId,
        categoryId: draftCategoryId,
        sortBy: draftSortBy,
      });
    }
    if (onClose) onClose();
  };

  const handleReset = () => {
    setDraftWalletId(null);
    setDraftCategoryId(null);
    setDraftSortBy('newest');
    if (onReset) {
      onReset();
    }
    if (onClose) onClose();
  };

  const hasAnyActive =
    Boolean(draftWalletId) ||
    Boolean(draftCategoryId) ||
    draftSortBy !== 'newest';

  // Format label pembeda untuk kategori yang memiliki nama sama (misal: Penyesuaian Saldo)
  const getCategoryLabel = (c) => {
    if (c.name.toLowerCase().includes('penyesuaian saldo')) {
      return c.type === 'income'
        ? 'Penyesuaian Saldo (+ Masuk)'
        : 'Penyesuaian Saldo (- Keluar)';
    }

    // Deteksi duplikasi nama kategori
    const duplicates = categories.filter(
      (item) => item.name.toLowerCase() === c.name.toLowerCase()
    );
    if (duplicates.length > 1) {
      return `${c.name} (${c.type === 'income' ? '+ Masuk' : '- Keluar'})`;
    }

    return c.name;
  };

  const expenseCategories = categories.filter((c) => c.type === 'expense');
  const incomeCategories = categories.filter((c) => c.type === 'income');

  // Sesuaikan kategori yang tampil dengan tab riwayat yang sedang aktif
  const showExpenses = activeTabType !== 'pemasukan';
  const showIncomes = activeTabType !== 'pengeluaran';

  return (
    <View className="bg-white rounded-t-[32px] px-5 pt-3 pb-8 shadow-2xl max-h-[85%]">
      {/* Drag Handle Indicator */}
      <View className="w-12 h-1.5 bg-slate-200 rounded-full self-center mb-3" />

      {/* Header */}
      <View className="flex-row items-center justify-between pb-3 border-b border-slate-100 mb-4">
        <View>
          <Text className="text-[17px] font-outfit-bold font-bold text-slate-900">
            Filter Lanjutan
          </Text>
          <Text className="text-[12px] font-outfit text-slate-400 mt-0.5">
            Saring mutasi berdasarkan dompet, kategori, atau urutan
          </Text>
        </View>

        <TouchableOpacity
          onPress={onClose}
          hitSlop={8}
          className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
        >
          <Ionicons name="close" size={18} color="#64748B" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} className="mb-4">
        {/* 1. Filter Dompet */}
        <View className="mb-5">
          <Text className="text-[12px] font-outfit-bold font-bold text-slate-500 uppercase tracking-wider mb-2.5">
            Dompet / Sumber Dana
          </Text>
          <View className="flex-row flex-wrap gap-2">
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setDraftWalletId(null)}
              className={`px-3.5 py-2 rounded-xl border ${
                draftWalletId === null
                  ? 'bg-[#006A4E] border-[#006A4E]'
                  : 'bg-slate-50 border-slate-200/80 active:bg-slate-100'
              }`}
            >
              <Text
                className={`text-[12px] font-outfit-medium ${
                  draftWalletId === null
                    ? 'text-white font-semibold'
                    : 'text-slate-700'
                }`}
              >
                Semua Dompet
              </Text>
            </TouchableOpacity>

            {wallets.map((w) => {
              const isSelected = draftWalletId === w.id;
              return (
                <TouchableOpacity
                  key={w.id}
                  activeOpacity={0.7}
                  onPress={() => setDraftWalletId(w.id)}
                  className={`px-3.5 py-2 rounded-xl border ${
                    isSelected
                      ? 'bg-[#006A4E] border-[#006A4E]'
                      : 'bg-slate-50 border-slate-200/80 active:bg-slate-100'
                  }`}
                >
                  <Text
                    className={`text-[12px] font-outfit-medium ${
                      isSelected
                        ? 'text-white font-semibold'
                        : 'text-slate-700'
                    }`}
                  >
                    {w.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* 2. Filter Kategori (Dikelompokkan Pengeluaran vs Pemasukan dengan Pembeda Jelas) */}
        <View className="mb-5">
          <Text className="text-[12px] font-outfit-bold font-bold text-slate-500 uppercase tracking-wider mb-2.5">
            Kategori Transaksi
          </Text>

          {/* Opsi Semua Kategori */}
          <View className="flex-row flex-wrap gap-2 mb-3">
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setDraftCategoryId(null)}
              className={`px-3.5 py-2 rounded-xl border ${
                draftCategoryId === null
                  ? 'bg-[#006A4E] border-[#006A4E]'
                  : 'bg-slate-50 border-slate-200/80 active:bg-slate-100'
              }`}
            >
              <Text
                className={`text-[12px] font-outfit-medium ${
                  draftCategoryId === null
                    ? 'text-white font-semibold'
                    : 'text-slate-700'
                }`}
              >
                Semua Kategori
              </Text>
            </TouchableOpacity>
          </View>

          {/* Sub-Group: Kategori Pengeluaran */}
          {showExpenses && expenseCategories.length > 0 && (
            <View className="mb-3">
              <View className="flex-row items-center mb-2">
                <View className="w-2 h-2 rounded-full bg-rose-500 mr-1.5" />
                <Text className="text-[11px] font-outfit-bold font-bold text-slate-400 uppercase tracking-wider">
                  Pengeluaran
                </Text>
              </View>
              <View className="flex-row flex-wrap gap-2">
                {expenseCategories.map((c) => {
                  const isSelected = draftCategoryId === c.id;
                  const label = getCategoryLabel(c);
                  return (
                    <TouchableOpacity
                      key={c.id}
                      activeOpacity={0.7}
                      onPress={() => setDraftCategoryId(c.id)}
                      className={`px-3 py-1.5 rounded-xl border flex-row items-center ${
                        isSelected
                          ? 'bg-[#006A4E] border-[#006A4E]'
                          : 'bg-slate-50 border-slate-200/80 active:bg-slate-100'
                      }`}
                    >
                      <View
                        className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                          isSelected ? 'bg-white' : 'bg-rose-400'
                        }`}
                      />
                      <Text
                        className={`text-[12px] font-outfit-medium ${
                          isSelected
                            ? 'text-white font-semibold'
                            : 'text-slate-700'
                        }`}
                      >
                        {label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Sub-Group: Kategori Pemasukan */}
          {showIncomes && incomeCategories.length > 0 && (
            <View className="mb-2">
              <View className="flex-row items-center mb-2">
                <View className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5" />
                <Text className="text-[11px] font-outfit-bold font-bold text-slate-400 uppercase tracking-wider">
                  Pemasukan
                </Text>
              </View>
              <View className="flex-row flex-wrap gap-2">
                {incomeCategories.map((c) => {
                  const isSelected = draftCategoryId === c.id;
                  const label = getCategoryLabel(c);
                  return (
                    <TouchableOpacity
                      key={c.id}
                      activeOpacity={0.7}
                      onPress={() => setDraftCategoryId(c.id)}
                      className={`px-3 py-1.5 rounded-xl border flex-row items-center ${
                        isSelected
                          ? 'bg-[#006A4E] border-[#006A4E]'
                          : 'bg-slate-50 border-slate-200/80 active:bg-slate-100'
                      }`}
                    >
                      <View
                        className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                          isSelected ? 'bg-white' : 'bg-emerald-500'
                        }`}
                      />
                      <Text
                        className={`text-[12px] font-outfit-medium ${
                          isSelected
                            ? 'text-white font-semibold'
                            : 'text-slate-700'
                        }`}
                      >
                        {label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}
        </View>

        {/* 3. Urutkan (Sort By) */}
        <View className="mb-2">
          <Text className="text-[12px] font-outfit-bold font-bold text-slate-500 uppercase tracking-wider mb-2.5">
            Urutkan Berdasarkan
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {sortOptions.map((opt) => {
              const isSelected = draftSortBy === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  activeOpacity={0.7}
                  onPress={() => setDraftSortBy(opt.id)}
                  className={`px-3.5 py-2 rounded-xl flex-row items-center border ${
                    isSelected
                      ? 'bg-[#006A4E] border-[#006A4E]'
                      : 'bg-slate-50 border-slate-200/80 active:bg-slate-100'
                  }`}
                >
                  <Ionicons
                    name={opt.icon}
                    size={14}
                    color={isSelected ? '#FFFFFF' : '#64748B'}
                    style={{ marginRight: 6 }}
                  />
                  <Text
                    className={`text-[12px] font-outfit-medium ${
                      isSelected
                        ? 'text-white font-semibold'
                        : 'text-slate-700'
                    }`}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Action Buttons: Reset & Terapkan */}
      <View className="flex-row items-center gap-x-3 pt-2 border-t border-slate-100">
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleReset}
          disabled={!hasAnyActive}
          className={`flex-1 py-3 rounded-2xl items-center justify-center border ${
            hasAnyActive
              ? 'border-slate-300 bg-slate-50 active:bg-slate-100'
              : 'border-slate-200 bg-slate-100 opacity-50'
          }`}
        >
          <Text className="text-[14px] font-outfit-semibold font-semibold text-slate-600">
            Reset Filter
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleApply}
          className="flex-1 py-3 rounded-2xl items-center justify-center bg-[#006A4E] shadow-sm active:opacity-90"
        >
          <Text className="text-[14px] font-outfit-bold font-bold text-white">
            Terapkan Filter
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

/**
 * Bottom Sheet Filter Ringkas untuk Layar Riwayat
 * Menyediakan filter berdasarkan Dompet, Kategori (dikelompokkan Pengeluaran vs Pemasukan),
 * dan Urutan (Sort By) tanpa redundansi.
 */
export const HistoryFilterModal = ({
  visible = false,
  onClose,
  wallets = [],
  categories = [],
  activeTabType = 'semua',
  selectedWalletId = null,
  selectedCategoryId = null,
  sortBy = 'newest',
  onApply,
  onReset,
}) => {
  if (!visible) return null;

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
            <FilterSheetContent
              key={`${selectedWalletId}-${selectedCategoryId}-${sortBy}-${activeTabType}`}
              onClose={onClose}
              wallets={wallets}
              categories={categories}
              activeTabType={activeTabType}
              initialWalletId={selectedWalletId}
              initialCategoryId={selectedCategoryId}
              initialSortBy={sortBy}
              onApply={onApply}
              onReset={onReset}
            />
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default HistoryFilterModal;
