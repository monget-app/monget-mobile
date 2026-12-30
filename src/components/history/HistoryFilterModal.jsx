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
import { useColorScheme } from 'nativewind';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReduceMotion, useAdaptiveLayout } from '../../hooks';
import { getThemeColors } from '../../theme/colors';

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
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = getThemeColors(isDark);
  const insets = useSafeAreaInsets();
  const { sheetContainerStyle } = useAdaptiveLayout();

  // Sesuaikan kategori yang tampil dengan tab riwayat yang sedang aktif:
  // - Tab Transfer: Mutasi transfer antar-dompet tidak memiliki kategori pengeluaran/pemasukan
  // - Tab Pengeluaran: Sembunyikan kategori Pemasukan
  // - Tab Pemasukan: Sembunyikan kategori Pengeluaran
  const isTransferTab = activeTabType === 'transfer';
  const showExpenses = !isTransferTab && activeTabType !== 'pemasukan';
  const showIncomes = !isTransferTab && activeTabType !== 'pengeluaran';

  // Pastikan draft category valid terhadap opsi yang tampil di tab saat ini
  const isInitialCatVisible =
    !isTransferTab &&
    (!initialCategoryId ||
      categories.some(
        (c) =>
          c.id === initialCategoryId &&
          ((c.type === 'expense' && showExpenses) ||
            (c.type === 'income' && showIncomes))
      ));

  const [draftWalletId, setDraftWalletId] = useState(initialWalletId);
  const [draftCategoryId, setDraftCategoryId] = useState(
    isInitialCatVisible ? initialCategoryId : null
  );
  const [draftSortBy, setDraftSortBy] = useState(initialSortBy);

  const handleApply = () => {
    // Validasi apakah kategori draft masih relevan dengan tab aktif
    const isCatVisible =
      !isTransferTab &&
      (!draftCategoryId ||
        categories.some(
          (c) =>
            c.id === draftCategoryId &&
            ((c.type === 'expense' && showExpenses) ||
              (c.type === 'income' && showIncomes))
        ));
    const finalCategoryId = isCatVisible ? draftCategoryId : null;

    if (onApply) {
      onApply({
        walletId: draftWalletId,
        categoryId: finalCategoryId,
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

  return (
    <View
      style={[
        { paddingBottom: Math.max(insets.bottom + 20, 24) },
        sheetContainerStyle,
      ]}
      className="bg-white dark:bg-slate-900 border-t border-transparent dark:border-slate-800 rounded-t-[32px] px-5 pt-3 shadow-2xl max-h-[85%]"
    >
      {/* Drag Handle Indicator */}
      <View className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full self-center mb-3" />

      {/* Header */}
      <View className="flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
        <View>
          <Text className="text-[17px] font-outfit-bold font-bold text-slate-900 dark:text-slate-50">
            Filter Lanjutan
          </Text>
          <Text className="text-[12px] font-outfit text-slate-400 mt-0.5">
            Saring transaksi berdasarkan dompet, kategori, atau urutan
          </Text>
        </View>

        <TouchableOpacity
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Tutup"
          hitSlop={8}
          className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700 items-center justify-center"
        >
          <Ionicons name="close" size={18} color={theme.iconSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} className="mb-4">
        {/* 1. Filter Dompet */}
        <View className="mb-5">
          <Text className="text-[12px] font-outfit-bold font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2.5">
            {isTransferTab ? 'Dompet Asal / Terkait' : 'Dompet / Sumber Dana'}
          </Text>
          <View className="flex-row flex-wrap gap-2">
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setDraftWalletId(null)}
              accessibilityRole="button"
              accessibilityLabel="Semua Dompet"
              accessibilityState={{ selected: draftWalletId === null }}
              className={`px-3.5 py-2 rounded-xl border ${
                draftWalletId === null
                  ? 'bg-brand border-brand'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200/80 dark:border-slate-700 active:bg-slate-100 dark:active:bg-slate-700'
              }`}
            >
              <Text
                className={`text-[12px] font-outfit-medium ${
                  draftWalletId === null
                    ? 'text-white font-semibold'
                    : 'text-slate-700 dark:text-slate-200'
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
                  accessibilityRole="button"
                  accessibilityLabel={`Filter dompet ${w.name}`}
                  accessibilityState={{ selected: isSelected }}
                  className={`px-3.5 py-2 rounded-xl border ${
                    isSelected
                      ? 'bg-brand border-brand'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200/80 dark:border-slate-700 active:bg-slate-100 dark:active:bg-slate-700'
                  }`}
                >
                  <Text
                    className={`text-[12px] font-outfit-medium ${
                      isSelected
                        ? 'text-white font-semibold'
                        : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {w.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* 2. Filter Kategori (Jika tab Transfer aktif, tampilkan info mutasi antar-dompet) */}
        {isTransferTab ? (
          <View className="mb-5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 rounded-2xl p-4 flex-row items-center">
            <View className="w-9 h-9 rounded-full bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200/60 dark:border-emerald-800 items-center justify-center mr-3">
              <Ionicons name="swap-horizontal" size={18} color={theme.brandAccent} />
            </View>
            <View className="flex-1">
              <Text className="text-[13px] font-outfit-bold font-bold text-slate-800 dark:text-slate-100">
                Transfer Antar Dompet
              </Text>
              <Text className="text-[11px] font-outfit text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                Transaksi transfer tidak menggunakan kategori pengeluaran maupun pemasukan. Anda dapat memfilter dompet asal/tujuan di atas dan urutan nominal di bawah.
              </Text>
            </View>
          </View>
        ) : (
          <View className="mb-5">
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="text-[12px] font-outfit-bold font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Kategori Transaksi
              </Text>
              {activeTabType === 'pengeluaran' && (
                <View className="bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 rounded-md border border-rose-100 dark:border-rose-800 flex-row items-center">
                  <View className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1" />
                  <Text className="text-[11px] font-outfit-medium text-rose-700 dark:text-rose-300">
                    Tab: Pengeluaran
                  </Text>
                </View>
              )}
              {activeTabType === 'pemasukan' && (
                <View className="bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-100 dark:border-emerald-800 flex-row items-center">
                  <View className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1" />
                  <Text className="text-[11px] font-outfit-medium text-brand dark:text-emerald-300">
                    Tab: Pemasukan
                  </Text>
                </View>
              )}
            </View>

            {/* Opsi Semua Kategori */}
            <View className="flex-row flex-wrap gap-2 mb-3">
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setDraftCategoryId(null)}
                accessibilityRole="button"
                accessibilityLabel="Semua Kategori"
                accessibilityState={{ selected: draftCategoryId === null }}
                className={`px-3.5 py-2 rounded-xl border ${
                  draftCategoryId === null
                    ? 'bg-brand border-brand'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200/80 dark:border-slate-700 active:bg-slate-100 dark:active:bg-slate-700'
                }`}
              >
                <Text
                  className={`text-[12px] font-outfit-medium ${
                    draftCategoryId === null
                      ? 'text-white font-semibold'
                      : 'text-slate-700 dark:text-slate-200'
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
                        accessibilityRole="button"
                        accessibilityLabel={`Filter kategori ${label}`}
                        accessibilityState={{ selected: isSelected }}
                        className={`px-3 py-1.5 rounded-xl border flex-row items-center ${
                          isSelected
                            ? 'bg-brand border-brand'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200/80 dark:border-slate-700 active:bg-slate-100 dark:active:bg-slate-700'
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
                              : 'text-slate-700 dark:text-slate-200'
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
                        accessibilityRole="button"
                        accessibilityLabel={`Filter kategori ${label}`}
                        accessibilityState={{ selected: isSelected }}
                        className={`px-3 py-1.5 rounded-xl border flex-row items-center ${
                          isSelected
                            ? 'bg-brand border-brand'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200/80 dark:border-slate-700 active:bg-slate-100 dark:active:bg-slate-700'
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
                              : 'text-slate-700 dark:text-slate-200'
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
        )}

        {/* 3. Urutkan (Sort By) */}
        <View className="mb-2">
          <Text className="text-[12px] font-outfit-bold font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2.5">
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
                  accessibilityRole="button"
                  accessibilityLabel={`Urutkan ${opt.label}`}
                  accessibilityState={{ selected: isSelected }}
                  className={`px-3.5 py-2 rounded-xl flex-row items-center border ${
                    isSelected
                      ? 'bg-brand border-brand'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200/80 dark:border-slate-700 active:bg-slate-100 dark:active:bg-slate-700'
                  }`}
                >
                  <Ionicons
                    name={opt.icon}
                    size={14}
                    color={isSelected ? '#FFFFFF' : theme.iconMuted}
                    style={{ marginRight: 6 }}
                  />
                  <Text
                    className={`text-[12px] font-outfit-medium ${
                      isSelected
                        ? 'text-white font-semibold'
                        : 'text-slate-700 dark:text-slate-200'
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
      <View className="flex-row items-center gap-x-3 pt-2 border-t border-slate-100 dark:border-slate-800">
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleReset}
          disabled={!hasAnyActive}
          className={`flex-1 py-3 rounded-2xl items-center justify-center border ${
            hasAnyActive
              ? 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 active:bg-slate-100 dark:active:bg-slate-700'
              : 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/60 opacity-50'
          }`}
        >
          <Text className="text-[14px] font-outfit-semibold font-semibold text-slate-600 dark:text-slate-300">
            Reset Filter
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleApply}
          className="flex-1 py-3 rounded-2xl items-center justify-center bg-brand shadow-sm active:opacity-90"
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
  const reduceMotion = useReduceMotion();
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'fade' : 'slide'}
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
