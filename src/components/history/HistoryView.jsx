import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { HistoryHeader } from './HistoryHeader';
import { PeriodSelectorCard } from './PeriodSelectorCard';
import { MonthlySummaryBanner } from './MonthlySummaryBanner';
import { HistoryFilterTabs } from './HistoryFilterTabs';
import { TransactionHistoryCard } from './TransactionHistoryCard';
import { DataSafeBanner } from './DataSafeBanner';
import { HistoryFilterModal } from './HistoryFilterModal';
import { DEFAULT_TRANSACTIONS } from '../../constants';
import { formatRupiah } from '../../utils';
import { useAppStore } from '../../store';

export const HistoryView = ({
  showHeader = false,
  transactions: propTransactions,
  onCloudPress,
  onNotificationPress,
  onTransactionPress,
}) => {
  // Ambil data dan action dari Zustand store
  const {
    riwayatTransaksi,
    refreshHomeData,
    wallets = [],
    categories = [],
  } = useAppStore();

  const [selectedPeriod, setSelectedPeriod] = useState('Oktober 2026');
  const [activeFilter, setActiveFilter] = useState('semua');

  // Search & Filter state
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [selectedWalletId, setSelectedWalletId] = useState(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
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
          formattedAmount = `⇄Rp ${formatRupiah(numericAmount, false)}`;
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
    return propTransactions || DEFAULT_TRANSACTIONS;
  }, [riwayatTransaksi, propTransactions]);

  // Status apakah filter lanjutan modal aktif
  const hasActiveFilters = Boolean(
    selectedWalletId || selectedCategoryId || sortBy !== 'newest'
  );

  // 1. Saring transaksi berdasarkan Dompet, Kategori, dan Search Query (sebelum tab pill tipe)
  const baseFilteredTransactions = useMemo(() => {
    return sourceTransactions.filter((item) => {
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
  }, [sourceTransactions, selectedWalletId, selectedCategoryId, searchQuery]);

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
    const periodUpper = (selectedPeriod || 'Bulan Ini').toUpperCase();

    // Skenario 1: Pencarian Kata Kunci Aktif
    if (trimmedQuery) {
      const searchTitle = `"${trimmedQuery.toUpperCase()}" BULAN INI`;
      return searchTitle.length > 25
        ? `HASIL PENCARIAN • ${periodUpper}`
        : searchTitle;
    }

    // Skenario 2: Filter Dompet dan/atau Kategori / Urutan Aktif
    if (selectedWalletId || selectedCategoryId || sortBy !== 'newest') {
      // Jika memfilter dompet DAN kategori sekaligus, langsung ringkas agar tidak kepanjangan
      // (detail nama filter sudah tampil jelas di bar "Disaring" tepat di atas kartu)
      if (selectedWalletId && selectedCategoryId) {
        return `HASIL FILTER • ${periodUpper}`;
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
        const fullTitle = `KATEGORI ${catName.toUpperCase()} BULAN INI`;
        return fullTitle.length > 25
          ? `HASIL FILTER • ${periodUpper}`
          : fullTitle;
      }

      if (activeWallet) {
        const prefix = activeFilter === 'transfer' ? 'TRANSFER' : 'DOMPET';
        const fullTitle = `${prefix} ${activeWallet.name.toUpperCase()} BULAN INI`;
        return fullTitle.length > 25
          ? `HASIL FILTER • ${periodUpper}`
          : fullTitle;
      }

      return `HASIL FILTER • ${periodUpper}`;
    }

    // Skenario 3: Filter Tab Pill Aktif
    if (activeFilter === 'pengeluaran') {
      return 'PENGELUARAN BULAN INI';
    }
    if (activeFilter === 'pemasukan') {
      return 'PEMASUKAN BULAN INI';
    }
    if (activeFilter === 'transfer') {
      return 'MUTASI TRANSFER BULAN INI';
    }
    if (activeFilter === 'offline') {
      return 'PERLU SINKRON BULAN INI';
    }

    // Default: Kondisi Normal
    return 'KEUANGAN BULAN INI';
  }, [
    searchQuery,
    selectedWalletId,
    selectedCategoryId,
    sortBy,
    selectedPeriod,
    wallets,
    categories,
    activeFilter,
  ]);

  // 6. Pengelompokan transaksi berdasarkan tanggal secara dinamis
  const dateGroups = useMemo(() => {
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
          items: [],
        };
      }
      groups[groupKey].items.push(tx);
    });
    return groups;
  }, [filteredTransactions]);

  const handlePeriodPress = () => {
    Alert.alert('Pilih Periode', 'Pilih bulan transaksi:', [
      { text: 'Agustus 2026', onPress: () => setSelectedPeriod('Agustus 2026') },
      { text: 'September 2026', onPress: () => setSelectedPeriod('September 2026') },
      { text: 'Oktober 2026', onPress: () => setSelectedPeriod('Oktober 2026') },
      { text: 'Batal', style: 'cancel' },
    ]);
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

  // Label daftar filter aktif untuk bar penanda di bawah Periode/Search Card
  const activeFilterLabels = useMemo(() => {
    const parts = [];
    if (selectedWalletId) {
      const w = wallets.find((item) => item.id === selectedWalletId);
      parts.push(w ? w.name : 'Dompet');
    }
    if (selectedCategoryId) {
      const c = categories.find((item) => item.id === selectedCategoryId);
      if (c) {
        if (c.name.toLowerCase().includes('penyesuaian saldo')) {
          parts.push(
            c.type === 'income'
              ? 'Penyesuaian Saldo (+ Masuk)'
              : 'Penyesuaian Saldo (- Keluar)'
          );
        } else {
          parts.push(c.name);
        }
      } else {
        parts.push('Kategori');
      }
    }
    if (sortBy === 'oldest') parts.push('Terlama');
    else if (sortBy === 'highest') parts.push('Nominal Terbesar');
    else if (sortBy === 'lowest') parts.push('Nominal Terkecil');

    return parts;
  }, [selectedWalletId, selectedCategoryId, sortBy, wallets, categories]);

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

  const handleResetFilter = () => {
    setSelectedWalletId(null);
    setSelectedCategoryId(null);
    setSortBy('newest');
  };

  const handleCloudSync = () => {
    Alert.alert(
      'Status Sinkronisasi Cloud',
      `${tabCounts.offline} transaksi offline tersimpan aman di SQLite lokal dan siap disinkronkan.`,
      [{ text: 'Sinkronkan Sekarang', onPress: () => {} }, { text: 'Tutup', style: 'cancel' }]
    );
  };

  const router = useRouter();
  const handleNotification = () => {
    router.push('/notifications');
  };

  return (
    <>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: showHeader ? 8 : 14,
          paddingBottom: 36,
        }}
      >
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
          onSelectPeriod={handlePeriodPress}
          onSearchPress={handleSearchPress}
          onFilterPress={handleFilterPress}
          isSearching={isSearching}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onCloseSearch={handleCloseSearch}
          hasActiveFilters={hasActiveFilters}
        />

        {/* 2b. Bar Penanda Filter Aktif (Tetap tampak di mode normal maupun mode Search) */}
        {hasActiveFilters && (
          <View className="flex-row items-center justify-between bg-emerald-50/90 border border-emerald-200/80 rounded-2xl px-3.5 py-2.5 mb-3 shadow-2xs">
            <View className="flex-row items-center flex-1 mr-2">
              <View className="w-6 h-6 rounded-full bg-[#006A4E]/10 items-center justify-center mr-2">
                <Ionicons name="funnel" size={12} color="#006A4E" />
              </View>
              <Text className="text-[12px] font-outfit text-slate-700 flex-1" numberOfLines={1}>
                <Text className="font-outfit-bold font-bold text-[#006A4E]">Disaring: </Text>
                {activeFilterLabels.join(' • ')}
              </Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleResetFilter}
              className="flex-row items-center bg-white px-2.5 py-1 rounded-lg border border-emerald-200 shadow-2xs active:bg-slate-50"
            >
              <Text className="text-[11px] font-outfit-bold font-bold text-slate-700 mr-1">
                Reset
              </Text>
              <Ionicons name="close-circle" size={13} color="#64748B" />
            </TouchableOpacity>
          </View>
        )}

        {/* 3. Monthly Summary Banner (Dinamis & Menggunakan nama natural "Keuangan Bulan Ini") */}
        <MonthlySummaryBanner
          netCashFlow={dynamicNetCashFlow}
          totalExpenseVal={dynamicExpense}
          totalIncomeVal={dynamicIncome}
          period={selectedPeriod}
          label={bannerLabel}
        />

        {/* 4. Filter Tabs dengan badge counter */}
        <HistoryFilterTabs
          activeFilter={activeFilter}
          onSelectFilter={handleSelectTabFilter}
          counts={tabCounts}
        />

        {/* 5. Daftar Transaksi Dikelompokkan Tanggal (Live SQLite via Zustand) */}
        {Object.values(dateGroups).map((group) => (
          <View key={group.key} className="mb-3">
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="font-outfit-bold text-[12px] font-bold text-slate-500 tracking-wider uppercase">
                {group.label}
              </Text>
              <Text className="font-outfit-medium text-[12px] text-slate-500">
                {group.sub}
              </Text>
            </View>
            {group.items.map((item) => (
              <TransactionHistoryCard
                key={item.id}
                title={item.title}
                category={item.category}
                amount={item.amount}
                isExpense={item.isExpense}
                isTransfer={item.isTransfer}
                isSynced={item.isSynced}
                onPress={() => onTransactionPress && onTransactionPress(item.rawTx || item)}
              />
            ))}
          </View>
        ))}

        {/* Empty State when filter or search yields 0 items */}
        {filteredTransactions.length === 0 && (
          <View className="bg-white rounded-2xl p-8 items-center justify-center my-6 border border-slate-100">
            <Text className="text-3xl mb-2">🔍</Text>
            <Text className="font-outfit-bold text-base text-slate-800">
              Tidak Ada Transaksi
            </Text>
            <Text className="text-xs text-slate-400 text-center mt-1">
              {searchQuery || hasActiveFilters
                ? 'Tidak ada transaksi yang cocok dengan kriteria pencarian atau filter yang dipilih.'
                : 'Belum ada transaksi untuk kategori filter yang dipilih.'}
            </Text>
          </View>
        )}

        {/* 6. Data Safe / Offline Security Banner */}
        <DataSafeBanner />
      </ScrollView>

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
