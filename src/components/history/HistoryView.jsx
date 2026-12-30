import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, SectionList, TouchableOpacity, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { HistoryHeader } from './HistoryHeader';
import { PeriodSelectorCard } from './PeriodSelectorCard';
import { MonthlySummaryBanner } from './MonthlySummaryBanner';
import { HistoryFilterTabs } from './HistoryFilterTabs';
import { TransactionHistoryCard } from './TransactionHistoryCard';
import { HistoryFilterModal } from './HistoryFilterModal';
import { EmptyState, PeriodPickerBottomSheet } from '../common';
import {
  extractLocalSQLDate,
  formatPeriodLabel,
  formatRupiah,
  getPeriodRange,
  getPeriodRangeByYearMonth,
  MONTH_NAME_TO_NUMBER_ID,
  normalizeCycleStartDay,
  shiftYearMonth,
  summarizeTransactionMonths,
} from '../../utils';
import { useAppStore } from '../../store';
import { useShallow } from 'zustand/react/shallow';
import { useAdaptiveLayout } from '../../hooks';
import { getThemeColors } from '../../theme/colors';

/**
 * Helper untuk mengekstrak format 'YYYY-MM' dari nama periode (contoh: "November 2026" -> "2026-11")
 */
const getYearMonthFromPeriod = (periodStr) => {
  if (!periodStr || periodStr === 'Semua Periode' || periodStr === 'Bulan Ini') return null;
  const parts = periodStr.split(' ');
  if (parts.length >= 2) {
    const monthName = parts[0].toLowerCase();
    const year = parts[1];
    const m = MONTH_NAME_TO_NUMBER_ID[monthName];
    if (m && year) {
      return `${year}-${m}`;
    }
  }
  return null;
};

/**
 * Helper untuk format label periode singkat pada chip filter (contoh: "November 2026" -> "Nov 2026")
 */
const formatShortPeriod = (periodStr) => {
  if (!periodStr || periodStr === 'Semua Periode') return 'Semua';
  const parts = periodStr.split(' ');
  if (parts.length >= 2) {
    const shortMonth = parts[0].slice(0, 3);
    return `${shortMonth} ${parts[1]}`;
  }
  return periodStr;
};

export const HistoryView = ({
  showHeader = false,
  transactions: propTransactions,
  onCloudPress,
  onNotificationPress,
  onTransactionPress,
  filterParams = null,
  onClearFilterParams = null,
}) => {
  // Ambil data dan action dari Zustand store
  const {
    riwayatTransaksi,
    refreshHomeData,
    wallets = [],
    categories = [],
    preferences,
    setIsSyncModalOpen,
    isBalanceHidden,
    isLoggedIn,
  } = useAppStore(
    useShallow((state) => ({
      riwayatTransaksi: state.riwayatTransaksi,
      refreshHomeData: state.refreshHomeData,
      wallets: state.wallets,
      categories: state.categories,
      preferences: state.preferences,
      setIsSyncModalOpen: state.setIsSyncModalOpen,
      isBalanceHidden: state.isBalanceHidden,
      isLoggedIn: state.isLoggedIn,
    }))
  );
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = getThemeColors(isDark);
  const { contentContainerStyle: adaptiveContainerStyle } = useAdaptiveLayout();
  const cycleStartDay = normalizeCycleStartDay(preferences?.cycleStartDay);

  const defaultPeriodYM = getPeriodRange(cycleStartDay, 0).yearMonth;

  const [selectedPeriodYM, setSelectedPeriodYM] = useState(() => {
    if (filterParams && typeof filterParams.periodOffset === 'number') {
      return getPeriodRange(cycleStartDay, filterParams.periodOffset).yearMonth;
    }
    if (filterParams?.period) {
      return getYearMonthFromPeriod(filterParams.period) || defaultPeriodYM;
    }
    return defaultPeriodYM;
  });

  const activePeriodRange = useMemo(
    () =>
      selectedPeriodYM
        ? getPeriodRangeByYearMonth(selectedPeriodYM, cycleStartDay)
        : null,
    [selectedPeriodYM, cycleStartDay]
  );
  const selectedPeriod = activePeriodRange
    ? formatPeriodLabel(activePeriodRange)
    : 'Semua Periode';
  const [activeFilter, setActiveFilter] = useState(
    filterParams?.filter || 'semua'
  );

  // Search & Filter state
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isPeriodModalVisible, setIsPeriodModalVisible] = useState(false);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [selectedWalletId, setSelectedWalletId] = useState(
    filterParams?.walletId || null
  );
  const [selectedCategoryId, setSelectedCategoryId] = useState(
    filterParams?.categoryId || null
  );
  const [sortBy, setSortBy] = useState('newest');

  // Pemicu via useEffect saat layar Riwayat pertama kali terbuka
  useEffect(() => {
    refreshHomeData();
  }, [refreshHomeData]);

  // Format transaksi mentah dari SQLite jika tersedia, fallback ke props/mock
  const sourceTransactions = useMemo(() => {
    if (riwayatTransaksi && riwayatTransaksi.length > 0) {
      return riwayatTransaksi.map((tx) => {
        const isExpense = tx.type === 'expense';
        const isIncome = tx.type === 'income';
        const isTransfer = tx.type === 'transfer';
        const numericAmount = Math.abs(Number(tx.amount)) || 0;

        let formattedAmount = `${isExpense ? '-' : '+'}Rp ${formatRupiah(numericAmount, false)}`;
        if (isTransfer) {
          formattedAmount = `⇄ Rp ${formatRupiah(numericAmount, false)}`;
        }

        let categoryDisplay = tx.category_name || 'Umum';
        if (isTransfer) {
          categoryDisplay = `${tx.wallet_name || 'Dompet Asal'} ➔ ${tx.to_wallet_name || 'Tujuan'}`;
        } else if (tx.wallet_name) {
          categoryDisplay = `${tx.wallet_name}${tx.category_name ? ` • ${tx.category_name}` : ''}`;
        }

        return {
          id: tx.id,
          title:
            tx.note ||
            (isTransfer
              ? 'Transfer Antar Dompet'
              : tx.category_name || (isExpense ? 'Pengeluaran' : 'Pemasukan')),
          category: categoryDisplay,
          amount: formattedAmount,
          numericAmount,
          isExpense,
          isIncome,
          isTransfer,
          isSynced: tx.sync_status === 1,
          date: tx.date,
          rawTx: tx,
        };
      });
    }
    return Array.isArray(propTransactions) ? propTransactions : [];
  }, [riwayatTransaksi, propTransactions]);

  // Status apakah filter chip aktif (periode default siklus berjalan tidak dianggap filter tambahan)
  const isCustomPeriodFilter = Boolean(
    selectedPeriodYM !== defaultPeriodYM
  );
  const hasActiveChips = Boolean(
    selectedWalletId ||
    selectedCategoryId ||
    activeFilter !== 'semua' ||
    isCustomPeriodFilter
  );

  // Status apakah filter lanjutan modal aktif
  const hasActiveFilters = Boolean(
    selectedWalletId || selectedCategoryId || sortBy !== 'newest'
  );

  // 1. Saring transaksi berdasarkan Dompet, Kategori, Periode (siklus aktif), dan Search Query
  const baseFilteredTransactions = useMemo(() => {
    return sourceTransactions.filter((item) => {
      // Filter Periode (mengikuti siklus tanggal user)
      if (activePeriodRange && item.date) {
        const txYmd = extractLocalSQLDate(item.date);
        if (
          !txYmd ||
          txYmd < activePeriodRange.startSQL ||
          txYmd > activePeriodRange.endSQL
        ) {
          return false;
        }
      }

      // Filter Dompet
      if (selectedWalletId) {
        const raw = item.rawTx;
        if (
          raw &&
          raw.wallet_id !== selectedWalletId &&
          raw.from_wallet_id !== selectedWalletId &&
          raw.to_wallet_id !== selectedWalletId
        ) {
          return false;
        }
      }

      // Filter Kategori
      if (selectedCategoryId) {
        const raw = item.rawTx;
        if (raw && raw.category_id !== selectedCategoryId) {
          return false;
        }
      }

      // Filter Kata Kunci Pencarian (Search Query)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchTitle = item.title?.toLowerCase().includes(q);
        const matchCat = item.category?.toLowerCase().includes(q);
        const matchNote = item.rawTx?.note?.toLowerCase().includes(q);
        const matchWallet = item.rawTx?.wallet_name?.toLowerCase().includes(q);
        const matchToWallet = item.rawTx?.to_wallet_name?.toLowerCase().includes(q);
        const matchCatName = item.rawTx?.category_name?.toLowerCase().includes(q);
        const matchAmount = String(item.numericAmount).includes(q);

        if (
          !matchTitle &&
          !matchCat &&
          !matchNote &&
          !matchWallet &&
          !matchToWallet &&
          !matchCatName &&
          !matchAmount
        ) {
          return false;
        }
      }

    return true;
    });
  }, [
    sourceTransactions,
    activePeriodRange,
    selectedWalletId,
    selectedCategoryId,
    searchQuery,
  ]);

  // 2. Filter Tab Tipe diterapkan di atas baseFilteredTransactions beserta pengurutan (Sorting)
  const filteredTransactions = useMemo(() => {
    const list = baseFilteredTransactions.filter((item) => {
      if (activeFilter === 'pengeluaran' && !item.isExpense) return false;
      if (activeFilter === 'pemasukan' && !item.isIncome) return false;
      if (activeFilter === 'transfer' && !item.isTransfer) return false;
      if (activeFilter === 'offline' && item.isSynced) return false;
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'oldest') {
      sorted.sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0));
    } else if (sortBy === 'highest') {
      sorted.sort((a, b) => (b.numericAmount || 0) - (a.numericAmount || 0));
    } else if (sortBy === 'lowest') {
      sorted.sort((a, b) => (a.numericAmount || 0) - (b.numericAmount || 0));
    } else {
      // 'newest' (default)
      sorted.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
    }

    return sorted;
  }, [baseFilteredTransactions, activeFilter, sortBy]);

  // 3. Hitung total ringkasan secara DINAMIS dari hasil filter (filteredTransactions)
  const { dynamicIncome, dynamicExpense, dynamicNetCashFlow } = useMemo(() => {
    let income = 0;
    let expense = 0;
    filteredTransactions.forEach((tx) => {
      if (tx.isIncome) income += (tx.numericAmount || 0);
      if (tx.isExpense) expense += (tx.numericAmount || 0);
    });
    return {
      dynamicIncome: income,
      dynamicExpense: expense,
      dynamicNetCashFlow: income - expense,
    };
  }, [filteredTransactions]);

  // 4. Hitung jumlah badge pill tabs secara dinamis
  const tabCounts = useMemo(() => {
    return {
      all: baseFilteredTransactions.length,
      expense: baseFilteredTransactions.filter((tx) => tx.isExpense).length,
      income: baseFilteredTransactions.filter((tx) => tx.isIncome).length,
      transfer: baseFilteredTransactions.filter((tx) => tx.isTransfer).length,
      offline: baseFilteredTransactions.filter((tx) => !tx.isSynced).length,
    };
  }, [baseFilteredTransactions]);

  // 5. Tentukan judul label kartu ringkasan secara dinamis & rapi
  const bannerLabel = useMemo(() => {
    const trimmedQuery = searchQuery.trim();
    const isAllPeriods = !selectedPeriodYM;
    const currentCycleYM = getPeriodRange(cycleStartDay, 0).yearMonth;
    const isCurrentCycle = !isAllPeriods && selectedPeriodYM === currentCycleYM;
    const periodUpper = isAllPeriods
      ? 'SEMUA PERIODE'
      : (selectedPeriod || 'PERIODE INI').toUpperCase();
    const periodScopeTag = isAllPeriods
      ? 'SEMUA PERIODE'
      : cycleStartDay === 1 && isCurrentCycle
      ? 'BULAN INI'
      : periodUpper;

    // Skenario 1: Pencarian Kata Kunci Aktif
    if (trimmedQuery) {
      const searchTitle =
        cycleStartDay === 1 && isCurrentCycle
          ? `"${trimmedQuery.toUpperCase()}" BULAN INI`
          : `"${trimmedQuery.toUpperCase()}" • ${periodUpper}`;
      return searchTitle.length > 28
        ? `HASIL PENCARIAN • ${periodUpper}`
        : searchTitle;
    }

    // Skenario 2: Filter Dompet dan/atau Kategori / Urutan Aktif
    if (selectedWalletId || selectedCategoryId || sortBy !== 'newest') {
      if (selectedWalletId && selectedCategoryId) {
        return `HASIL FILTER • ${periodScopeTag}`;
      }

      const activeWallet = wallets.find((w) => w.id === selectedWalletId);
      const activeCat = categories.find((c) => c.id === selectedCategoryId);

      if (activeCat) {
        let catName = activeCat.name;
        if (catName.toLowerCase().includes('penyesuaian saldo')) {
          catName =
            activeCat.type === 'income'
              ? 'Penyesuaian (+)'
              : 'Penyesuaian (-)';
        }
        const fullTitle = isAllPeriods
          ? `TOTAL KATEGORI ${catName.toUpperCase()}`
          : cycleStartDay === 1 && isCurrentCycle
          ? `KATEGORI ${catName.toUpperCase()} BULAN INI`
          : `KATEGORI ${catName.toUpperCase()} • ${periodUpper}`;
        return fullTitle.length > 28
          ? `HASIL FILTER • ${periodScopeTag}`
          : fullTitle;
      }

      if (activeWallet) {
        const prefix = activeFilter === 'transfer' ? 'TRANSFER' : 'DOMPET';
        const fullTitle = isAllPeriods
          ? `TOTAL ${prefix} ${activeWallet.name.toUpperCase()}`
          : cycleStartDay === 1 && isCurrentCycle
          ? `${prefix} ${activeWallet.name.toUpperCase()} BULAN INI`
          : `${prefix} ${activeWallet.name.toUpperCase()} • ${periodUpper}`;
        return fullTitle.length > 28
          ? `HASIL FILTER • ${periodScopeTag}`
          : fullTitle;
      }

      return `HASIL FILTER • ${periodScopeTag}`;
    }

    // Skenario 3: Filter Tab Pill Aktif
    if (isAllPeriods) {
      if (activeFilter === 'pengeluaran') return 'TOTAL PENGELUARAN';
      if (activeFilter === 'pemasukan') return 'TOTAL PEMASUKAN';
      if (activeFilter === 'transfer') return 'TOTAL MUTASI TRANSFER';
      if (activeFilter === 'offline') return 'TOTAL PERLU SINKRON';
      return 'TOTAL KEUANGAN';
    }

    if (cycleStartDay === 1 && isCurrentCycle) {
      if (activeFilter === 'pengeluaran') return 'PENGELUARAN BULAN INI';
      if (activeFilter === 'pemasukan') return 'PEMASUKAN BULAN INI';
      if (activeFilter === 'transfer') return 'MUTASI TRANSFER BULAN INI';
      if (activeFilter === 'offline') return 'PERLU SINKRON BULAN INI';
      return 'KEUANGAN BULAN INI';
    }

    if (activeFilter === 'pengeluaran') return `PENGELUARAN • ${periodUpper}`;
    if (activeFilter === 'pemasukan') return `PEMASUKAN • ${periodUpper}`;
    if (activeFilter === 'transfer') return `TRANSFER • ${periodUpper}`;
    if (activeFilter === 'offline') return `PERLU SINKRON • ${periodUpper}`;

    // Periode spesifik (siklus custom atau bulan lain)
    return `KEUANGAN • ${periodUpper}`;
  }, [
    searchQuery,
    selectedWalletId,
    selectedCategoryId,
    sortBy,
    selectedPeriodYM,
    selectedPeriod,
    cycleStartDay,
    wallets,
    categories,
    activeFilter,
  ]);

  // 6. Pengelompokan transaksi berdasarkan tanggal secara dinamis (format SectionList)
  const dateSections = useMemo(() => {
    const groups = {};
    filteredTransactions.forEach((tx) => {
      const txDate = tx.date ? new Date(tx.date) : new Date();
      const isToday =
        txDate.toDateString() === new Date().toDateString();

      const groupKey = isToday ? 'today' : txDate.toDateString();
      const groupLabel = isToday
        ? 'HARI INI'
        : txDate
            .toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })
            .toUpperCase();
      const groupSub = isToday
        ? txDate.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })
        : txDate.toLocaleDateString('id-ID', { weekday: 'long' });

      if (!groups[groupKey]) {
        groups[groupKey] = {
          key: groupKey,
          label: groupLabel,
          sub: groupSub,
          data: [],
        };
      }
      groups[groupKey].data.push(tx);
    });
    return Object.values(groups);
  }, [filteredTransactions]);

  const periodSummary = useMemo(
    () => summarizeTransactionMonths(sourceTransactions, cycleStartDay),
    [sourceTransactions, cycleStartDay]
  );
  const prevPeriodYM = selectedPeriodYM
    ? shiftYearMonth(selectedPeriodYM, -1)
    : null;
  const nextPeriodYM = selectedPeriodYM
    ? shiftYearMonth(selectedPeriodYM, 1)
    : null;
  const canGoPrevPeriod = Boolean(
    prevPeriodYM && parseInt(prevPeriodYM.slice(0, 4), 10) >= periodSummary.minYear
  );
  const canGoNextPeriod = Boolean(
    nextPeriodYM && parseInt(nextPeriodYM.slice(0, 4), 10) <= periodSummary.maxYear
  );

  const handlePeriodPress = () => {
    setIsPeriodModalVisible(true);
  };

  const handleSearchPress = () => {
    setIsSearching(true);
  };

  const handleCloseSearch = () => {
    setIsSearching(false);
    setSearchQuery('');
  };

  const handleFilterPress = () => {
    setIsFilterModalVisible(true);
  };

  const handleApplyFilter = ({ walletId, categoryId, sortBy: newSortBy }) => {
    setSelectedWalletId(walletId);
    setSelectedCategoryId(categoryId);
    setSortBy(newSortBy);

    // Otomatis sinkronkan pill tab di layar utama agar tidak tabrakan dengan kategori yang dipilih
    if (categoryId) {
      const selectedCat = categories.find((c) => c.id === categoryId);
      if (selectedCat) {
        if (selectedCat.type === 'expense') {
          // Jika tab saat ini adalah pemasukan atau transfer, sesuaikan ke pengeluaran
          if (activeFilter === 'pemasukan' || activeFilter === 'transfer') {
            setActiveFilter('pengeluaran');
          }
        } else if (selectedCat.type === 'income') {
          // Jika tab saat ini adalah pengeluaran atau transfer, sesuaikan ke pemasukan
          if (activeFilter === 'pengeluaran' || activeFilter === 'transfer') {
            setActiveFilter('pemasukan');
          }
        }
      }
    }
  };

  const handleSelectTabFilter = (newTab) => {
    setActiveFilter(newTab);

    // Jika tab berpindah ke tipe yang bertentangan dengan kategori filter yang sedang aktif,
    // hapus filter kategori otomatis agar mutasi transaksi tidak kosong (0 transaksi)
    if (selectedCategoryId) {
      const activeCat = categories.find((c) => c.id === selectedCategoryId);
      if (activeCat) {
        if (newTab === 'pengeluaran' && activeCat.type !== 'expense') {
          setSelectedCategoryId(null);
        } else if (newTab === 'pemasukan' && activeCat.type !== 'income') {
          setSelectedCategoryId(null);
        } else if (newTab === 'transfer') {
          setSelectedCategoryId(null);
        }
      }
    }
  };

  const handleClearCategoryFilter = () => {
    setSelectedCategoryId(null);
    if (onClearFilterParams) onClearFilterParams();
  };

  const handleClearPeriodFilter = () => {
    setSelectedPeriodYM(defaultPeriodYM);
    if (onClearFilterParams) onClearFilterParams();
  };

  const handleClearTypeFilter = () => {
    setActiveFilter('semua');
    if (onClearFilterParams) onClearFilterParams();
  };

  const handleClearWalletFilter = () => {
    setSelectedWalletId(null);
    if (onClearFilterParams) onClearFilterParams();
  };

  const handleResetAllFilters = () => {
    setSelectedWalletId(null);
    setSelectedCategoryId(null);
    setActiveFilter('semua');
    setSelectedPeriodYM(defaultPeriodYM);
    setSortBy('newest');
    setSearchQuery('');
    if (onClearFilterParams) onClearFilterParams();
  };

  const handleResetFilter = () => {
    setSelectedWalletId(null);
    setSelectedCategoryId(null);
    setSortBy('newest');
  };

  const handleCloudSync = () => {
    setIsSyncModalOpen(true);
  };

  const router = useRouter();
  const handleNotification = () => {
    router.push('/notifications');
  };

  const listHeaderElement = (
    <>
      {/* 1. Header with Badge & Title (Optional) */}
      {showHeader && (
        <HistoryHeader
          onCloudPress={onCloudPress ?? handleCloudSync}
          onNotificationPress={onNotificationPress ?? handleNotification}
        />
      )}

      {/* 2. Active Period Selector Card (Morphing ke Search Bar saat isSearching aktif) */}
      <PeriodSelectorCard
        period={selectedPeriod}
          canStepPeriod={Boolean(selectedPeriodYM)}
          canGoPrev={canGoPrevPeriod}
          canGoNext={canGoNextPeriod}
          onPrevPeriod={() => canGoPrevPeriod && setSelectedPeriodYM(prevPeriodYM)}
          onNextPeriod={() => canGoNextPeriod && setSelectedPeriodYM(nextPeriodYM)}
          onSelectPeriod={handlePeriodPress}
          onSearchPress={handleSearchPress}
          onFilterPress={handleFilterPress}
          isSearching={isSearching}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onCloseSearch={handleCloseSearch}
          hasActiveFilters={hasActiveFilters}
        />

        {/* 2b. Bar Penanda Filter Aktif Interaktif (Chip kategori, periode, tipe, dan dompet) */}
        {hasActiveChips && (
          <View className="bg-emerald-50/70 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800 rounded-2xl px-3.5 py-2.5 mb-3 shadow-2xs">
            <View className="flex-row items-center justify-between mb-1.5">
              <View className="flex-row items-center">
                <Ionicons name="funnel" size={12} color={theme.brandAccent} style={{ marginRight: 5 }} />
                <Text className="text-[11px] font-outfit-bold font-bold text-brand dark:text-emerald-300 uppercase tracking-wider">
                  Filter Aktif
                </Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleResetAllFilters}
                accessibilityRole="button"
                accessibilityLabel="Reset semua filter"
                hitSlop={6}
                className="flex-row items-center"
              >
                <Text className="text-[11px] font-outfit-bold font-bold text-slate-500 dark:text-slate-400 mr-0.5">
                  Reset Semua
                </Text>
                <Ionicons name="close-circle" size={13} color={theme.iconMuted} />
              </TouchableOpacity>
            </View>

            <View className="flex-row flex-wrap items-center">
              {/* Chip Kategori (contoh: Makan ✕) */}
              {selectedCategoryId && (
                <View className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 rounded-full flex-row items-center mr-1.5 my-0.5 shadow-2xs">
                  <Text className="text-[12px] font-outfit-bold font-bold text-brand dark:text-emerald-300 mr-1.5">
                    {categories.find((c) => c.id === selectedCategoryId)?.name || 'Kategori'}
                  </Text>
                  <TouchableOpacity
                    onPress={handleClearCategoryFilter}
                    accessibilityRole="button"
                    accessibilityLabel="Hapus filter kategori"
                    hitSlop={6}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="close-circle" size={14} color={theme.brandAccent} />
                  </TouchableOpacity>
                </View>
              )}

              {/* Chip Periode (hanya tampil jika bukan periode default berjalan) */}
              {isCustomPeriodFilter && (
                <View className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 rounded-full flex-row items-center mr-1.5 my-0.5 shadow-2xs">
                  <Text className="text-[12px] font-outfit-bold font-bold text-brand dark:text-emerald-300 mr-1.5">
                    {!selectedPeriodYM
                      ? 'Semua Periode'
                      : cycleStartDay > 1
                      ? selectedPeriod
                      : formatShortPeriod(selectedPeriod)}
                  </Text>
                  <TouchableOpacity
                    onPress={handleClearPeriodFilter}
                    accessibilityRole="button"
                    accessibilityLabel="Hapus filter periode"
                    hitSlop={6}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="close-circle" size={14} color={theme.brandAccent} />
                  </TouchableOpacity>
                </View>
              )}

              {/* Chip Tipe Transaksi (contoh: Pengeluaran ✕) */}
              {activeFilter !== 'semua' && (
                <View className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 rounded-full flex-row items-center mr-1.5 my-0.5 shadow-2xs">
                  <Text className="text-[12px] font-outfit-bold font-bold text-brand dark:text-emerald-300 mr-1.5">
                    {activeFilter === 'pengeluaran'
                      ? 'Pengeluaran'
                      : activeFilter === 'pemasukan'
                      ? 'Pemasukan'
                      : activeFilter === 'transfer'
                      ? 'Transfer'
                      : 'Perlu Sinkron'}
                  </Text>
                  <TouchableOpacity
                    onPress={handleClearTypeFilter}
                    accessibilityRole="button"
                    accessibilityLabel="Hapus filter tipe transaksi"
                    hitSlop={6}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="close-circle" size={14} color={theme.brandAccent} />
                  </TouchableOpacity>
                </View>
              )}

              {/* Chip Dompet */}
              {selectedWalletId && (
                <View className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 rounded-full flex-row items-center mr-1.5 my-0.5 shadow-2xs">
                  <Text className="text-[12px] font-outfit-bold font-bold text-brand dark:text-emerald-300 mr-1.5">
                    {wallets.find((w) => w.id === selectedWalletId)?.name || 'Dompet'}
                  </Text>
                  <TouchableOpacity
                    onPress={handleClearWalletFilter}
                    accessibilityRole="button"
                    accessibilityLabel="Hapus filter dompet"
                    hitSlop={6}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="close-circle" size={14} color={theme.brandAccent} />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        )}

        {/* 3. Monthly Summary Banner (Dinamis & Menggunakan nama natural "Keuangan Bulan Ini") */}
        <MonthlySummaryBanner
          netCashFlow={dynamicNetCashFlow}
          totalExpenseVal={dynamicExpense}
          totalIncomeVal={dynamicIncome}
          period={selectedPeriod}
          label={bannerLabel}
          isBalanceHidden={isBalanceHidden}
        />

        {/* 4. Filter Tabs dengan badge counter */}
        <HistoryFilterTabs
          activeFilter={activeFilter}
          onSelectFilter={handleSelectTabFilter}
          counts={tabCounts}
        />
    </>
  );

  const keyExtractor = useCallback((item) => String(item.id), []);

  const renderSectionHeader = useCallback(
    ({ section }) => (
      <View className="flex-row items-center justify-between mb-2.5 mt-1">
        <Text className="font-outfit-bold text-[12px] font-bold text-slate-500 tracking-wider uppercase">
          {section.label}
        </Text>
        <Text className="font-outfit-medium text-[12px] text-slate-500">
          {section.sub}
        </Text>
      </View>
    ),
    []
  );

  const renderItem = useCallback(
    ({ item }) => (
      <TransactionHistoryCard
        title={item.title}
        category={item.category}
        amount={item.amount}
        isExpense={item.isExpense}
        isTransfer={item.isTransfer}
        isSynced={item.isSynced}
        showSyncStatus={isLoggedIn}
        item={item.rawTx || item}
        onPress={onTransactionPress}
      />
    ),
    [isLoggedIn, onTransactionPress]
  );

  return (
    <>
      <SectionList
        sections={dateSections}
        keyExtractor={keyExtractor}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
        keyboardShouldPersistTaps="handled"
        removeClippedSubviews={Platform.OS === 'android'}
        initialNumToRender={15}
        maxToRenderPerBatch={15}
        windowSize={7}
        contentContainerStyle={[
          {
            paddingHorizontal: 20,
            paddingTop: showHeader ? 8 : 12,
            paddingBottom: 96,
          },
          adaptiveContainerStyle,
        ]}
        ListHeaderComponent={listHeaderElement}
        renderSectionHeader={renderSectionHeader}
        renderItem={renderItem}
        ListEmptyComponent={
          <EmptyState
            className="my-6"
            icon={searchQuery || hasActiveFilters ? 'search-outline' : 'receipt-outline'}
            title="Belum Ada Transaksi"
            description={
              searchQuery || hasActiveFilters
                ? 'Tidak ada transaksi yang cocok dengan pencarian atau filter yang dipilih.'
                : 'Catatan transaksimu pada periode ini akan tampil di sini.'
            }
          />
        }
      />

      {/* 6b. Bottom Sheet Pemilih Periode */}
      <PeriodPickerBottomSheet
        visible={isPeriodModalVisible}
        title="Pilih Periode"
        subtitle={
          cycleStartDay > 1
            ? 'Tampilkan seluruh riwayat atau pilih siklus tertentu.'
            : 'Tampilkan seluruh riwayat atau pilih bulan tertentu.'
        }
        includeAllOption
        cycleStartDay={cycleStartDay}
        selectedYearMonth={selectedPeriodYM}
        monthCounts={periodSummary.monthCounts}
        totalCount={periodSummary.totalCount}
        minYear={periodSummary.minYear}
        maxYear={periodSummary.maxYear}
        onSelectPeriod={({ yearMonth }) => setSelectedPeriodYM(yearMonth)}
        onClose={() => setIsPeriodModalVisible(false)}
      />

      {/* 7. Bottom Sheet Filter Lanjutan */}
      <HistoryFilterModal
        visible={isFilterModalVisible}
        onClose={() => setIsFilterModalVisible(false)}
        wallets={wallets}
        categories={categories}
        activeTabType={activeFilter}
        selectedWalletId={selectedWalletId}
        selectedCategoryId={selectedCategoryId}
        sortBy={sortBy}
        onApply={handleApplyFilter}
        onReset={handleResetFilter}
      />
    </>
  );
};

export default HistoryView;
