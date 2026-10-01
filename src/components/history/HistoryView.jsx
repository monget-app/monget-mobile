import React, { useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { HistoryHeader } from './HistoryHeader';
import { PeriodSelectorCard } from './PeriodSelectorCard';
import { MonthlySummaryBanner } from './MonthlySummaryBanner';
import { HistoryFilterTabs } from './HistoryFilterTabs';
import { TransactionHistoryCard } from './TransactionHistoryCard';
import { DataSafeBanner } from './DataSafeBanner';
import { DEFAULT_TRANSACTIONS } from '../../constants';
import { formatRupiah } from '../../utils';

export const HistoryView = ({
  showHeader = false,
  transactions = DEFAULT_TRANSACTIONS,
  onCloudPress,
  onNotificationPress,
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState('September 2026');
  const [activeFilter, setActiveFilter] = useState('semua');

  // Filtering transactions
  const filteredTransactions = transactions.filter((item) => {
    if (activeFilter === 'pengeluaran') return item.isExpense;
    if (activeFilter === 'pemasukan') return !item.isExpense;
    if (activeFilter === 'offline') return !item.isSynced;
    return true; // 'semua'
  });

  // Grouping
  const todayItems = filteredTransactions.filter((tx) => tx.dateGroup === 'today');
  const pastItems = filteredTransactions.filter((tx) => tx.dateGroup === '28-sep');

  const handlePeriodPress = () => {
    Alert.alert('Pilih Periode', 'Pilih bulan transaksi:', [
      { text: 'Juli 2026', onPress: () => setSelectedPeriod('Juli 2026') },
      { text: 'Agustus 2026', onPress: () => setSelectedPeriod('Agustus 2026') },
      { text: 'September 2026', onPress: () => setSelectedPeriod('September 2026') },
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
      'Terdapat 1 transaksi offline yang tersimpan aman di perangkat dan siap disinkronkan saat koneksi online.',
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

      {/* 3. Monthly Expense Summary Banner */}
      <MonthlySummaryBanner
        totalExpense="Rp 415.000"
        totalCount={4}
        offlineCount={1}
      />

      {/* 4. Filter Tabs */}
      <HistoryFilterTabs
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
      />

      {/* 5. Date Group 1: HARI INI */}
      {todayItems.length > 0 && (
        <View className="mb-3">
          <View className="flex-row items-center justify-between mb-2.5">
            <Text className="font-outfit-bold text-[12px] font-bold text-slate-500 tracking-wider uppercase">
              Hari Ini
            </Text>
            <Text className="font-outfit-medium text-[12px] text-slate-500">
              30 Sep 2026
            </Text>
          </View>
          {todayItems.map((item) => (
            <TransactionHistoryCard
              key={item.id}
              icon={item.icon}
              iconBg={item.iconBg}
              title={item.title}
              category={item.category}
              amount={item.amount}
              isExpense={item.isExpense}
              isSynced={item.isSynced}
            />
          ))}
        </View>
      )}

      {/* 6. Date Group 2: 28 SEPTEMBER 2026 */}
      {pastItems.length > 0 && (
        <View className="mb-2">
          <View className="flex-row items-center justify-between mb-2.5 mt-2">
            <Text className="font-outfit-bold text-[12px] font-bold text-slate-500 tracking-wider uppercase">
              28 September 2026
            </Text>
            <Text className="font-outfit-medium text-[12px] text-slate-500">
              Senin
            </Text>
          </View>
          {pastItems.map((item) => (
            <TransactionHistoryCard
              key={item.id}
              icon={item.icon}
              iconBg={item.iconBg}
              title={item.title}
              category={item.category}
              amount={item.amount}
              isExpense={item.isExpense}
              isSynced={item.isSynced}
            />
          ))}
        </View>
      )}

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

      {/* 7. Data Safe / Offline Security Banner */}
      <DataSafeBanner />
    </ScrollView>
  );
};
