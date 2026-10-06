import React, { useState, useEffect } from 'react';
import { View, ScrollView, Text, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Component Barrel Imports
import {
  BalanceCard,
  WalletFilterTabs,
  BudgetItemCard,
  TargetGoalCard,
  CompactRecentTransactions,
} from '../components/home';
import { BottomTabBar, AppHeader } from '../components/navigation';
import { AddTransactionModal } from '../components/transaction';
import { HistoryView } from '../components/history';
import { AnalyticsView } from '../components/analytics';
import { ProfileView } from '../components/profile';

// Constants & Utilities
import {
  DEFAULT_BUDGET_ITEMS,
  DEFAULT_GOAL_ITEMS,
} from '../constants';
import { formatRupiah } from '../utils';
import { useAppStore } from '../store';

export default function HomeScreen() {
  // Ambil state dan action dari Zustand Store
  const { totalBalance, recentTransactions, refreshHomeData } = useAppStore();

  const [isBalanceHidden, setIsBalanceHidden] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState('semua');
  const [currentTab, setCurrentTab] = useState('beranda');
  const [isTransactionModalVisible, setIsTransactionModalVisible] = useState(false);

  // Memanggil refreshHomeData satu kali saat komponen Beranda pertama kali di-mount
  useEffect(() => {
    refreshHomeData();
  }, []);

  // Handlers
  const handleToggleBalance = () => {
    setIsBalanceHidden((prev) => !prev);
  };

  const handleNotificationPress = () => {
    Alert.alert(
      'Notifikasi MonGet',
      'Tidak ada peringatan kritis baru saat ini. Keuanganmu terpantau aman!',
      [{ text: 'Oke' }]
    );
  };

  const handleCloudSync = () => {
    Alert.alert(
      'Status Sinkronisasi Cloud',
      'Data offline MonGet aman tersimpan di perangkat dan siap disinkronkan ke Cloud.',
      [{ text: 'Sinkronkan Sekarang', onPress: () => {} }, { text: 'Tutup', style: 'cancel' }]
    );
  };

  const handleFabPress = () => {
    setIsTransactionModalVisible(true);
  };

  const handleTransactionSubmit = () => {
    // Refresh data dari SQLite melalui Zustand action
    refreshHomeData();
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-slate-50">
      {/* 1. Fixed Sticky AppHeader (Consistent & Pinned at the top across all tabs) */}
      <AppHeader
        currentTab={currentTab}
        isBalanceHidden={isBalanceHidden}
        onToggleBalance={handleToggleBalance}
        onCloudPress={handleCloudSync}
        onNotificationPress={handleNotificationPress}
      />

      {/* 2. Dynamic Scrollable Screen Content */}
      {currentTab === 'beranda' && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 12,
            paddingBottom: 36,
          }}
        >
          {/* Main Balance Card (State totalBalance dari Zustand) */}
          <BalanceCard
            amount={formatRupiah(totalBalance)}
            isBalanceHidden={isBalanceHidden}
            onToggleBalance={handleToggleBalance}
            className="mt-1 mb-3"
          />

          {/* Wallet Filter Tabs */}
          <WalletFilterTabs
            selectedId={selectedWallet}
            onSelectWallet={setSelectedWallet}
          />

          {/* Section: Transaksi Terakhir (Compact 2-3 Data dengan navigasi instan ke Riwayat) */}
          <CompactRecentTransactions
            transactions={recentTransactions}
            maxItems={3}
            onViewAll={() => setCurrentTab('riwayat')}
          />

          {/* Section: Jatah Bulan Ini */}
          <View className="mt-4">
            <Text className="font-outfit-bold text-[18px] font-bold text-slate-900 mb-3">
              Jatah Bulan Ini
            </Text>

            {DEFAULT_BUDGET_ITEMS.map((item) => (
              <BudgetItemCard
                key={item.id}
                title={item.title}
                amount={formatRupiah(item.amount)}
                progress={item.progress}
              />
            ))}
          </View>

          {/* Section: Target Masa Depan */}
          <View className="mt-4">
            <Text className="font-outfit-bold text-[18px] font-bold text-slate-900 mb-3">
              Target Masa Depan
            </Text>

            {DEFAULT_GOAL_ITEMS.map((goal) => (
              <TargetGoalCard
                key={goal.id}
                title={goal.title}
                percentage={goal.percentage}
                collectedAmount={formatRupiah(goal.collectedAmount)}
                targetAmount={formatRupiah(goal.targetAmount)}
              />
            ))}
          </View>
        </ScrollView>
      )}

      {/* 3. Riwayat Screen Content */}
      {currentTab === 'riwayat' && (
        <HistoryView
          showHeader={false}
          transactions={
            recentTransactions.length > 0
              ? recentTransactions.map((tx) => ({
                  id: tx.id,
                  dateGroup: 'today',
                  dateGroupLabel: 'TERBARU',
                  dateGroupSub: new Date(tx.date).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                  }),
                  title:
                    tx.note ||
                    tx.category_name ||
                    (tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran'),
                  category: tx.wallet_name
                    ? `${tx.wallet_name}${tx.category_name ? ` • ${tx.category_name}` : ''}`
                    : tx.category_name || 'Umum',
                  amount: tx.type === 'expense' ? `-Rp ${formatRupiah(tx.amount, false)}` : `+Rp ${formatRupiah(tx.amount, false)}`,
                  isExpense: tx.type === 'expense',
                  isSynced: tx.sync_status === 1,
                }))
              : undefined
          }
        />
      )}

      {/* 4. Analitik Screen Content */}
      {currentTab === 'analitik' && <AnalyticsView showHeader={false} />}

      {/* 5. Profil Screen Content */}
      {currentTab === 'profil' && <ProfileView showHeader={false} />}

      {/* 6. Fixed Bottom Navigation Bar with Elevated FAB */}
      <BottomTabBar
        activeTab={currentTab}
        onTabChange={setCurrentTab}
        onFabPress={handleFabPress}
      />

      {/* 7. Bottom Sheet Numpad: Add Transaction */}
      <AddTransactionModal
        visible={isTransactionModalVisible}
        onClose={() => setIsTransactionModalVisible(false)}
        onSubmit={handleTransactionSubmit}
      />
    </SafeAreaView>
  );
}
