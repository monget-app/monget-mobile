import React, { useState } from 'react';
import { View, ScrollView, Text, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Component Barrel Imports
import {
  BalanceCard,
  WalletFilterTabs,
  BudgetItemCard,
  TargetGoalCard,
} from '../components/home';
import { BottomTabBar, AppHeader } from '../components/navigation';
import { AddTransactionModal } from '../components/transaction';
import { HistoryView } from '../components/history';
import { AnalyticsView } from '../components/analytics';
import { ProfileView } from '../components/profile';

// Constants & Utilities
import {
  INITIAL_BALANCE,
  DEFAULT_BUDGET_ITEMS,
  DEFAULT_GOAL_ITEMS,
} from '../constants';
import { formatRupiah } from '../utils';

export default function HomeScreen() {
  const [balance, setBalance] = useState(INITIAL_BALANCE);
  const [isBalanceHidden, setIsBalanceHidden] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState('semua');
  const [currentTab, setCurrentTab] = useState('beranda');
  const [isTransactionModalVisible, setIsTransactionModalVisible] = useState(false);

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

  const handleTransactionSubmit = (transaction) => {
    if (transaction.type === 'expense') {
      setBalance((prev) => Math.max(0, prev - transaction.amount));
      Alert.alert(
        'Pengeluaran Berhasil Dicatat!',
        `Pengeluaran ${transaction.category?.icon || '💸'} ${transaction.category?.label || 'Kategori'} sebesar ${formatRupiah(transaction.amount)} berhasil dikurangkan dari saldo dompet.`,
        [{ text: 'Mantap!' }]
      );
    } else if (transaction.type === 'income') {
      setBalance((prev) => prev + transaction.amount);
      Alert.alert(
        'Pemasukan Berhasil Dicatat!',
        `Pemasukan ${transaction.category?.icon || '💰'} ${transaction.category?.label || 'Kategori'} sebesar ${formatRupiah(transaction.amount)} berhasil ditambahkan ke saldo dompet.`,
        [{ text: 'Mantap!' }]
      );
    } else if (transaction.type === 'transfer') {
      Alert.alert(
        'Transfer Saldo Berhasil!',
        `Pemindahan dana sebesar ${formatRupiah(transaction.amount)} dari ${transaction.fromWallet?.icon} ${transaction.fromWallet?.label} ke ${transaction.toWallet?.icon} ${transaction.toWallet?.label} berhasil dicatat.`,
        [{ text: 'Selesai' }]
      );
    }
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
          {/* Main Balance Card */}
          <BalanceCard
            amount={formatRupiah(balance)}
            isBalanceHidden={isBalanceHidden}
            onToggleBalance={handleToggleBalance}
            className="mt-1 mb-3"
          />

          {/* Wallet Filter Tabs */}
          <WalletFilterTabs
            selectedId={selectedWallet}
            onSelectWallet={setSelectedWallet}
          />

          {/* Section: Jatah Bulan Ini */}
          <View className="mt-4">
            <Text className="font-outfit-bold text-[18px] font-bold text-slate-900 mb-3">
              Jatah Bulan Ini
            </Text>

            {DEFAULT_BUDGET_ITEMS.map((item) => (
              <BudgetItemCard
                key={item.id}
                icon={item.icon}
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
                icon={goal.icon}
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
      {currentTab === 'riwayat' && <HistoryView showHeader={false} />}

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
