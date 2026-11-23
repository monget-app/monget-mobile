import React, { useState, useEffect } from 'react';
import { View, ScrollView, Text, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

// Component Barrel Imports
import {
  BalanceCard,
  WalletCardsSection,
  BudgetItemCard,
  BudgetDetailBottomSheet,
  TargetGoalCard,
  CompactRecentTransactions,
} from '../components/home';
import { BottomTabBar, AppHeader } from '../components/navigation';
import { AddTransactionModal, TransactionDetailModal } from '../components/transaction';
import { ManageWalletsModal, AddWalletBottomSheet } from '../components/wallet';
import {
  ManageCategoriesModal,
  EditCategoryBottomSheet,
} from '../components/category';
import { HistoryView } from '../components/history';
import { AnalyticsView } from '../components/analytics';
import { ProfileView } from '../components/profile';
import { SyncSettingsModal } from '../components/sync';

// Constants & Utilities
import { DEFAULT_GOAL_ITEMS } from '../constants';
import { formatRupiah } from '../utils';
import { useAppStore } from '../store';

export default function HomeScreen() {
  const router = useRouter();
  // Ambil state (saldoUtama, riwayatTransaksi, wallets, daftarBudget) dan action (refreshHomeData) dari Zustand Store
  const {
    saldoUtama,
    riwayatTransaksi,
    wallets,
    categories,
    daftarBudget,
    refreshHomeData,
    setEditingTransaction,
    deleteTransaction,
    isBalanceHidden,
    toggleBalanceVisibility,
    activeTab: globalActiveTab,
    setActiveTab: setGlobalActiveTab,
    isManageCategoriesModalOpen,
    setIsManageCategoriesModalOpen,
    isSyncModalOpen,
    setIsSyncModalOpen,
  } = useAppStore();

  const [selectedWallet, setSelectedWallet] = useState('semua');
  const currentTab = globalActiveTab || 'beranda';
  const setCurrentTab = (tab) => setGlobalActiveTab(tab);

  const [isTransactionModalVisible, setIsTransactionModalVisible] = useState(false);
  const [isManageWalletsVisible, setIsManageWalletsVisible] = useState(false);
  const isManageCategoriesVisible = isManageCategoriesModalOpen;
  const setIsManageCategoriesVisible = (open) => setIsManageCategoriesModalOpen(open);

  const [isAddWalletVisible, setIsAddWalletVisible] = useState(false);
  const isSyncSettingsVisible = isSyncModalOpen;
  const setIsSyncSettingsVisible = (open) => setIsSyncModalOpen(open);

  const [selectedDetailTx, setSelectedDetailTx] = useState(null);
  const [selectedBudgetDetail, setSelectedBudgetDetail] = useState(null);
  const [editingCategoryForBudget, setEditingCategoryForBudget] = useState(null);
  const [preselectedCategoryId, setPreselectedCategoryId] = useState(null);

  // Pola A (Paling Aman): Kartu saldo utama selalu menampilkan total seluruh dompet
  const activeWalletObj = wallets.find((w) => w.id === selectedWallet);
  const displayedBalance = saldoUtama;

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
    toggleBalanceVisibility();
  };

  const handleNotificationPress = () => {
    router.push('/notifications');
  };

  const handleCloudSync = () => {
    setIsSyncSettingsVisible(true);
  };

  const handleFabPress = () => {
    setEditingTransaction(null);
    setPreselectedCategoryId(null);
    setIsTransactionModalVisible(true);
  };

  const handleTransactionSubmit = async () => {
    // Refresh data dari SQLite melalui Zustand action
    await refreshHomeData();

    // Jika user sudah login dan frekuensi sync adalah 'auto', cadangkan langsung ke cloud
    const state = useAppStore.getState();
    if (state.isLoggedIn && state.syncFrequency === 'auto') {
      state.triggerSync();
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
            paddingBottom: 96,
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
            onLongPressWallet={() => setIsManageWalletsVisible(true)}
            onManagePress={() => setIsManageWalletsVisible(true)}
            onAddWalletPress={() => setIsAddWalletVisible(true)}
            isBalanceHidden={isBalanceHidden}
          />

          {/* Section: Transaksi Terakhir (Compact 2-3 Data dari riwayatTransaksi Zustand) */}
          <CompactRecentTransactions
            transactions={displayedTransactions}
            maxItems={3}
            filterWalletName={selectedWallet !== 'semua' ? activeWalletObj?.name : null}
            onResetFilter={() => setSelectedWallet('semua')}
            onViewAll={() => setCurrentTab('riwayat')}
            onItemPress={(tx) => setSelectedDetailTx(tx)}
          />

          {/* Section: Budget Bulan Ini */}
          <View className="mt-4">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="font-outfit-bold text-[18px] font-bold text-slate-900">
                Budget Bulan Ini
              </Text>
              <TouchableOpacity
                onPress={() => setIsManageCategoriesVisible(true)}
                activeOpacity={0.7}
                className="flex-row items-center py-1 px-2 -mr-2"
              >
                <Text className="text-[13px] font-outfit-semibold font-semibold text-[#059669] mr-0.5">
                  Atur
                </Text>
                <Ionicons name="chevron-forward" size={13} color="#059669" style={{ marginTop: 1.5 }} />
              </TouchableOpacity>
            </View>

            {daftarBudget && daftarBudget.length > 0 ? (
              daftarBudget.map((budget) => (
                <BudgetItemCard
                  key={budget.id}
                  budget={budget}
                  isBalanceHidden={isBalanceHidden}
                  onPress={(b) => setSelectedBudgetDetail(b)}
                />
              ))
            ) : (
              <View className="bg-white rounded-[22px] p-5 border border-slate-100 shadow-sm items-center justify-center">
                <Ionicons name="pie-chart-outline" size={32} color="#94A3B8" />
                <Text className="text-[14px] font-outfit-semibold font-semibold text-slate-700 mt-2">
                  Belum Ada Budget Kategori
                </Text>
                <Text className="text-[12px] font-outfit text-slate-500 text-center mt-1 mb-3">
                  Tentukan limit budget pengeluaran bulananmu agar pengeluaran tetap terkontrol.
                </Text>
                <TouchableOpacity
                  onPress={() => setIsManageCategoriesVisible(true)}
                  activeOpacity={0.8}
                  className="bg-emerald-50 border border-emerald-200/80 px-4 py-2 rounded-xl flex-row items-center"
                >
                  <Ionicons name="add-circle" size={16} color="#059669" style={{ marginRight: 6 }} />
                  <Text className="text-[12px] font-outfit-bold font-bold text-emerald-700">
                    Atur Budget Kategori
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Section: Target Masa Depan */}
          <View className="mt-4">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="font-outfit-bold text-[18px] font-bold text-slate-900">
                Target Masa Depan
              </Text>
              <TouchableOpacity
                onPress={() =>
                  Alert.alert(
                    'Target Masa Depan',
                    'Fitur kelola target masa depan akan segera hadir untuk membantumu menabung lebih terarah!'
                  )
                }
                activeOpacity={0.7}
                className="flex-row items-center py-1 px-2 -mr-2"
              >
                <Text className="text-[13px] font-outfit-semibold font-semibold text-[#059669] mr-0.5">
                  Atur
                </Text>
                <Ionicons name="chevron-forward" size={13} color="#059669" style={{ marginTop: 1.5 }} />
              </TouchableOpacity>
            </View>

            {DEFAULT_GOAL_ITEMS.map((goal) => (
              <TargetGoalCard
                key={goal.id}
                title={goal.title}
                percentage={goal.percentage}
                collectedAmount={formatRupiah(goal.collectedAmount)}
                targetAmount={formatRupiah(goal.targetAmount)}
                onPress={() =>
                  Alert.alert(
                    goal.title,
                    `Terkumpul ${formatRupiah(goal.collectedAmount)} dari target ${formatRupiah(
                      goal.targetAmount
                    )} (${goal.percentage}%). Alokasikan tabungan dengan mudah segera!`
                  )
                }
              />
            ))}
          </View>
        </ScrollView>
      )}

      {/* 3. Riwayat Screen Content (Terkoneksi langsung ke riwayatTransaksi via Zustand) */}
      {currentTab === 'riwayat' && (
        <HistoryView
          showHeader={false}
          onTransactionPress={(tx) => setSelectedDetailTx(tx)}
        />
      )}

      {/* 4. Analitik Screen Content */}
      {currentTab === 'analitik' && <AnalyticsView showHeader={false} isBalanceHidden={isBalanceHidden} />}

      {/* 5. Profil Screen Content */}
      {currentTab === 'profil' && (
        <ProfileView
          showHeader={false}
          onCloudPress={handleCloudSync}
        />
      )}

      {/* 6. Fixed Bottom Navigation Bar with Elevated FAB */}
      <BottomTabBar
        activeTab={currentTab}
        onTabChange={setCurrentTab}
        onFabPress={handleFabPress}
      />

      {/* 7. Bottom Sheet Numpad: Add & Edit Transaction */}
      <AddTransactionModal
        visible={isTransactionModalVisible}
        onClose={() => {
          setIsTransactionModalVisible(false);
          setPreselectedCategoryId(null);
        }}
        onSubmit={handleTransactionSubmit}
        preselectedCategoryId={preselectedCategoryId}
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

      {/* 10. Modal Kelola Kategori (Atur Budget Bulan Ini) */}
      <ManageCategoriesModal
        visible={isManageCategoriesVisible}
        onClose={() => {
          setIsManageCategoriesVisible(false);
          refreshHomeData();
        }}
      />

      {/* 11. Modal Detail Ringkas Transaksi (Opsi Ubah & Hapus) */}
      <TransactionDetailModal
        visible={!!selectedDetailTx}
        transaction={selectedDetailTx}
        onClose={() => setSelectedDetailTx(null)}
        onEdit={(tx) => {
          setSelectedDetailTx(null);
          setEditingTransaction(tx);
          setIsTransactionModalVisible(true);
        }}
        onDelete={async (tx) => {
          try {
            await deleteTransaction(tx.id);
            setSelectedDetailTx(null);
          } catch (err) {
            console.error('[Delete Transaction Error]', err);
          }
        }}
      />

      {/* 12. Modal Pengaturan Sinkronisasi & Login Cloud */}
      <SyncSettingsModal
        visible={isSyncSettingsVisible}
        onClose={() => setIsSyncSettingsVisible(false)}
      />

      {/* 13. Bottom Sheet Detail Rincian Budget Kategori */}
      <BudgetDetailBottomSheet
        visible={!!selectedBudgetDetail}
        budget={selectedBudgetDetail}
        onClose={() => setSelectedBudgetDetail(null)}
        onEdit={(b) => {
          const cat = (categories || []).find((c) => c.id === b.id) || {
            id: b.id,
            name: b.name,
            type: 'expense',
            monthly_budget: b.budgetLimit,
          };
          setSelectedBudgetDetail(null);
          setEditingCategoryForBudget(cat);
        }}
        onAddExpense={(b) => {
          setSelectedBudgetDetail(null);
          setEditingTransaction(null);
          setPreselectedCategoryId(b.id);
          setIsTransactionModalVisible(true);
        }}
        onViewAll={() => {
          setSelectedBudgetDetail(null);
          setCurrentTab('riwayat');
        }}
        onSelectTransaction={(tx) => {
          setSelectedBudgetDetail(null);
          setSelectedDetailTx(tx);
        }}
      />

      {/* 14. Bottom Sheet Edit Kategori Langsung dari Budget Detail */}
      <EditCategoryBottomSheet
        visible={!!editingCategoryForBudget}
        category={editingCategoryForBudget}
        onClose={() => setEditingCategoryForBudget(null)}
        onSuccess={() => {
          setEditingCategoryForBudget(null);
          refreshHomeData();
        }}
      />
    </SafeAreaView>
  );
}