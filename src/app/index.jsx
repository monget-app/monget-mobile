import React, { useState, useEffect } from 'react';
import { View, ScrollView, Text, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Component Barrel Imports
import {
  BalanceCard,
  WalletCardsSection,
  BudgetItemCard,
  TargetGoalCard,
  CompactRecentTransactions,
} from '../components/home';
import { BottomTabBar, AppHeader } from '../components/navigation';
import { AddTransactionModal } from '../components/transaction';
import { ManageWalletsModal, AddWalletBottomSheet } from '../components/wallet';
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
  // Ambil state (saldoUtama, riwayatTransaksi, wallets) dan action (refreshHomeData) dari Zustand Store
  const { saldoUtama, riwayatTransaksi, wallets, refreshHomeData } = useAppStore();

  const [isBalanceHidden, setIsBalanceHidden] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState('semua');
  const [currentTab, setCurrentTab] = useState('beranda');
  const [isTransactionModalVisible, setIsTransactionModalVisible] = useState(false);
  const [isManageWalletsVisible, setIsManageWalletsVisible] = useState(false);
  const [isAddWalletVisible, setIsAddWalletVisible] = useState(false);

  // Saldo dinamis: Total seluruh dompet jika 'semua', atau saldo dompet spesifik
  const activeWalletObj = wallets.find((w) => w.id === selectedWallet);
  const displayedBalance =
    selectedWallet === 'semua'
      ? saldoUtama
      : activeWalletObj
      ? activeWalletObj.balance
      : 0;

  // Transaksi dinamis berdasarkan dompet yang difilter
  const displayedTransactions =
    selectedWallet === 'semua'
      ? riwayatTransaksi
      : riwayatTransaksi.filter((t) => t.wallet_id === selectedWallet);

  // Memanggil refreshHomeData satu kali saat komponen Beranda pertama kali di-mount
  useEffect(() => {
    refreshHomeData();
  }, [refreshHomeData]);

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
          {/* Main Balance Card (State saldoUtama / saldo dompet dari Zustand) */}
          <BalanceCard
            amount={formatRupiah(displayedBalance)}
            isBalanceHidden={isBalanceHidden}
            onToggleBalance={handleToggleBalance}
            className="mt-1 mb-3"
          />

          {/* Rincian Dompet: Gaya Horizontal Scroll (Kartu) & Tombol Kelola */}
          <WalletCardsSection
            wallets={wallets}
            selectedId={selectedWallet}
            onSelectWallet={setSelectedWallet}
            onManagePress={() => setIsManageWalletsVisible(true)}
            onAddWalletPress={() => setIsAddWalletVisible(true)}
            isBalanceHidden={isBalanceHidden}
          />

          {/* Section: Transaksi Terakhir (Compact 2-3 Data dari riwayatTransaksi Zustand) */}
          <CompactRecentTransactions
            transactions={displayedTransactions}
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

      {/* 3. Riwayat Screen Content (Terkoneksi langsung ke riwayatTransaksi via Zustand) */}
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

      {/* 8. Modal Kelola Dompet */}
      <ManageWalletsModal
        visible={isManageWalletsVisible}
        onClose={() => setIsManageWalletsVisible(false)}
      />

      {/* 9. Bottom Sheet Shortcut Tambah Dompet Langsung dari Beranda */}
      <AddWalletBottomSheet
        visible={isAddWalletVisible}
        onClose={() => setIsAddWalletVisible(false)}
      />
    </SafeAreaView>
  );
}
