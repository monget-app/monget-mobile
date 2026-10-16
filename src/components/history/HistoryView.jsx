import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { HistoryHeader } from './HistoryHeader';
import { PeriodSelectorCard } from './PeriodSelectorCard';
import { MonthlySummaryBanner } from './MonthlySummaryBanner';
import { HistoryFilterTabs } from './HistoryFilterTabs';
import { TransactionHistoryCard } from './TransactionHistoryCard';
import { DataSafeBanner } from './DataSafeBanner';
import { DEFAULT_TRANSACTIONS } from '../../constants';
import { formatRupiah } from '../../utils';
import { useAppStore } from '../../store';

export const HistoryView = ({
  showHeader = false,
  transactions: propTransactions,
  onCloudPress,
  onNotificationPress,
}) => {
  // Ambil state riwayatTransaksi dan action refreshHomeData dari Zustand store
  const { riwayatTransaksi, refreshHomeData } = useAppStore();

  const [selectedPeriod, setSelectedPeriod] = useState('Oktober 2026');
  const [activeFilter, setActiveFilter] = useState('semua');

  // Pemicu via useEffect saat layar Riwayat pertama kali terbuka
  useEffect(() => {
    refreshHomeData();
  }, [refreshHomeData]);

  // Format transaksi dari SQLite jika tersedia, fallback ke props/mock
  const sourceTransactions =
    riwayatTransaksi && riwayatTransaksi.length > 0
      ? riwayatTransaksi.map((tx) => {
          const isExpense = tx.type === 'expense';
          const numericAmount = Math.abs(Number(tx.amount)) || 0;
          return {
            id: tx.id,
            title:
              tx.note ||
              tx.category_name ||
              (isExpense ? 'Pengeluaran' : 'Pemasukan'),
            category: tx.wallet_name
              ? `${tx.wallet_name}${tx.category_name ? ` • ${tx.category_name}` : ''}`
              : tx.category_name || 'Umum',
            amount: `${isExpense ? '-' : '+'}Rp ${formatRupiah(numericAmount, false)}`,
            numericAmount,
            isExpense,
            isSynced: tx.sync_status === 1,
            date: tx.date,
          };
        })
      : propTransactions || DEFAULT_TRANSACTIONS;

  // Filtering transactions berdasarkan filter aktif
  const filteredTransactions = sourceTransactions.filter((item) => {
    if (activeFilter === 'pengeluaran') return item.isExpense;
    if (activeFilter === 'pemasukan') return !item.isExpense;
    if (activeFilter === 'offline') return !item.isSynced;
    return true; // 'semua'
  });

  // Kalkulasi ringkasan dari seluruh transaksi periode ini (stabil, tidak terpengaruh tab filter)
  const totalExpenseAll = sourceTransactions
    .filter((tx) => tx.isExpense)
    .reduce((acc, curr) => acc + (curr.numericAmount || 0), 0);

  const totalIncomeAll = sourceTransactions
    .filter((tx) => !tx.isExpense)
    .reduce((acc, curr) => acc + (curr.numericAmount || 0), 0);

  const netCashFlowAll = totalIncomeAll - totalExpenseAll;

  const incomeCountVal = sourceTransactions.filter((tx) => !tx.isExpense).length;
  const expenseCountVal = sourceTransactions.filter((tx) => tx.isExpense).length;
  const offlineCountVal = sourceTransactions.filter((tx) => !tx.isSynced).length;

  // Pengelompokan transaksi berdasarkan tanggal secara dinamis
  const dateGroups = {};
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
      ? txDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
      : txDate.toLocaleDateString('id-ID', { weekday: 'long' });

    if (!dateGroups[groupKey]) {
      dateGroups[groupKey] = {
        key: groupKey,
        label: groupLabel,
        sub: groupSub,
        items: [],
      };
    }
    dateGroups[groupKey].items.push(tx);
  });

  const handlePeriodPress = () => {
    Alert.alert('Pilih Periode', 'Pilih bulan transaksi:', [
      { text: 'Agustus 2026', onPress: () => setSelectedPeriod('Agustus 2026') },
      { text: 'September 2026', onPress: () => setSelectedPeriod('September 2026') },
      { text: 'Oktober 2026', onPress: () => setSelectedPeriod('Oktober 2026') },
      { text: 'Batal', style: 'cancel' },
    ]);
  };

  const handleSearchPress = () => {
    Alert.alert('Cari Transaksi', 'Fitur pencarian transaksi aktif!');
  };

  const handleFilterPress = () => {
    Alert.alert('Filter Lanjutan', 'Urutkan berdasarkan: Nominal terbesar, Kategori, atau Tanggal.');
  };

  const handleCloudSync = () => {
    Alert.alert(
      'Status Sinkronisasi Cloud',
      `${offlineCountVal} transaksi offline tersimpan aman di SQLite lokal dan siap disinkronkan.`,
      [{ text: 'Sinkronkan Sekarang', onPress: () => {} }, { text: 'Tutup', style: 'cancel' }]
    );
  };

  const handleNotification = () => {
    Alert.alert('Notifikasi', 'Tidak ada peringatan baru pada riwayat transaksi.');
  };

  return (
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

      {/* 2. Active Period Selector Card */}
      <PeriodSelectorCard
        period={selectedPeriod}
        onSelectPeriod={handlePeriodPress}
        onSearchPress={handleSearchPress}
        onFilterPress={handleFilterPress}
      />

      {/* 3. Monthly Summary Banner (Stabil & Murni Angka Finansial Periode) */}
      <MonthlySummaryBanner
        netCashFlow={netCashFlowAll}
        totalExpenseVal={totalExpenseAll}
        totalIncomeVal={totalIncomeAll}
        period={selectedPeriod}
      />

      {/* 4. Filter Tabs dengan badge counter */}
      <HistoryFilterTabs
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
        counts={{
          all: sourceTransactions.length,
          expense: expenseCountVal,
          income: incomeCountVal,
          offline: offlineCountVal,
        }}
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
              isSynced={item.isSynced}
            />
          ))}
        </View>
      ))}

      {/* Empty State when filter yields 0 items */}
      {filteredTransactions.length === 0 && (
        <View className="bg-white rounded-2xl p-8 items-center justify-center my-6 border border-slate-100">
          <Text className="text-3xl mb-2">🔍</Text>
          <Text className="font-outfit-bold text-base text-slate-800">
            Tidak Ada Transaksi
          </Text>
          <Text className="text-xs text-slate-400 text-center mt-1">
            Belum ada transaksi untuk kategori filter yang dipilih.
          </Text>
        </View>
      )}

      {/* 6. Data Safe / Offline Security Banner */}
      <DataSafeBanner />
    </ScrollView>
  );
};

export default HistoryView;
