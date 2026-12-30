import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, ScrollView, Text, TouchableOpacity, BackHandler, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useShallow } from 'zustand/react/shallow';

// Component Barrel Imports
import {
  BalanceCard,
  WalletCardsSection,
  BudgetItemCard,
  BudgetDetailBottomSheet,
  TargetGoalCard,
  CompactRecentTransactions,
} from '../components/home';
import { BottomTabBar, NavigationRail, AppHeader } from '../components/navigation';
import { AddTransactionModal, TransactionDetailModal } from '../components/transaction';
import { AddWalletBottomSheet } from '../components/wallet';
import { EditCategoryBottomSheet } from '../components/category';
import { GoalFundBottomSheet, GoalFormBottomSheet } from '../components/goals';
import { HistoryView } from '../components/history';
import { AnalyticsView } from '../components/analytics';
import { ProfileView, CycleStartBottomSheet } from '../components/profile';
import { SyncSettingsModal } from '../components/sync';
import { EmptyState } from '../components/common';

// Constants & Utilities
import {
  formatRupiah,
  getPeriodRange,
  normalizeCycleStartDay,
} from '../utils';
import { useAppStore } from '../store';
import { insertTransaction } from '../database';
import { useAdaptiveLayout } from '../hooks';
import { colors } from '../theme/colors';

export default function HomeScreen() {
  const router = useRouter();
  // Ambil state (saldoUtama, riwayatTransaksi, wallets, daftarBudget, goals) dan action dari Zustand Store
  const {
    saldoUtama,
    riwayatTransaksi,
    wallets,
    categories,
    daftarBudget,
    goals,
    activeCycleSummary,
    refreshHomeData,
    setEditingTransaction,
    deleteTransaction,
    isBalanceHidden,
    toggleBalanceVisibility,
    preferences,
    activeTab: globalActiveTab,
    setActiveTab: setGlobalActiveTab,
    isSyncModalOpen,
    setIsSyncModalOpen,
    showToast,
  } = useAppStore(
    useShallow((state) => ({
      saldoUtama: state.saldoUtama,
      riwayatTransaksi: state.riwayatTransaksi,
      wallets: state.wallets,
      categories: state.categories,
      daftarBudget: state.daftarBudget,
      goals: state.goals,
      activeCycleSummary: state.activeCycleSummary,
      refreshHomeData: state.refreshHomeData,
      setEditingTransaction: state.setEditingTransaction,
      deleteTransaction: state.deleteTransaction,
      isBalanceHidden: state.isBalanceHidden,
      toggleBalanceVisibility: state.toggleBalanceVisibility,
      preferences: state.preferences,
      activeTab: state.activeTab,
      setActiveTab: state.setActiveTab,
      isSyncModalOpen: state.isSyncModalOpen,
      setIsSyncModalOpen: state.setIsSyncModalOpen,
      showToast: state.showToast,
    }))
  );

  const { contentContainerStyle: adaptiveContainerStyle, sizeClass } = useAdaptiveLayout();
  const isExpanded = sizeClass === 'expanded';
  const [selectedWallet, setSelectedWallet] = useState('semua');
  const currentTab = globalActiveTab || 'beranda';
  const setCurrentTab = (tab) => setGlobalActiveTab(tab);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android') return undefined;

      const onBackPress = () => {
        if (currentTab !== 'beranda') {
          setGlobalActiveTab('beranda');
          return true;
        }
        return false;
      };

      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress
      );

      return () => subscription.remove();
    }, [currentTab, setGlobalActiveTab])
  );

  const [isTransactionModalVisible, setIsTransactionModalVisible] = useState(false);
  const setIsManageWalletsVisible = (open) => {
    if (open) router.push('/wallets');
  };
  const setIsManageCategoriesVisible = (open) => {
    if (open) router.push('/categories');
  };

  const [isAddWalletVisible, setIsAddWalletVisible] = useState(false);
  const isSyncSettingsVisible = isSyncModalOpen;
  const setIsSyncSettingsVisible = (open) => setIsSyncModalOpen(open);

  const [selectedDetailTx, setSelectedDetailTx] = useState(null);
  const [selectedBudgetDetailId, setSelectedBudgetDetailId] = useState(null);
  const [returnToBudgetDetailId, setReturnToBudgetDetailId] = useState(null);
  const [editingCategoryForBudget, setEditingCategoryForBudget] = useState(null);
  const [preselectedCategoryId, setPreselectedCategoryId] = useState(null);
  const [historyFilterParams, setHistoryFilterParams] = useState(null);
  const [selectedGoalForFund, setSelectedGoalForFund] = useState(null);
  const [editingGoalFromHome, setEditingGoalFromHome] = useState(null);
  const [isCycleSheetVisible, setIsCycleSheetVisible] = useState(false);

  const selectedBudgetDetail = useMemo(
    () =>
      (daftarBudget || []).find((b) => b.id === selectedBudgetDetailId) || null,
    [daftarBudget, selectedBudgetDetailId]
  );

  const cycleStartDay = normalizeCycleStartDay(preferences?.cycleStartDay);
  const activeCycleRange = getPeriodRange(cycleStartDay, 0);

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
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-canvas dark:bg-slate-950">
      <View className={isExpanded ? 'flex-1 flex-row' : 'flex-1'}>
        {isExpanded && (
          <NavigationRail
            activeTab={currentTab}
            onTabChange={setCurrentTab}
            onFabPress={handleFabPress}
          />
        )}

        <View className="flex-1">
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
          contentContainerStyle={[
            {
              paddingHorizontal: 20,
              paddingTop: 12,
              paddingBottom: 96,
            },
            adaptiveContainerStyle,
          ]}
        >
          {/* Main Balance Card + Strip Arus Kas Periode Berjalan */}
          <BalanceCard
            amount={formatRupiah(displayedBalance)}
            isBalanceHidden={isBalanceHidden}
            onToggleBalance={handleToggleBalance}
            periodLabel={activeCycleRange.compactRangeLabel}
            isCustomCycle={cycleStartDay > 1}
            periodIncome={activeCycleSummary?.totalIncome || 0}
            periodExpense={activeCycleSummary?.totalExpense || 0}
            onPeriodPress={() => {
              setReturnToBudgetDetailId(null);
              setIsCycleSheetVisible(true);
            }}
            className="mt-0.5 mb-3"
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
            onAddTransaction={handleFabPress}
          />

          {/* Section: Budgetmu */}
          <View className="mt-5">
            <View className="flex-row items-center justify-between mb-3">
              <View>
                <Text className="font-outfit-bold text-[18px] font-bold text-slate-900 dark:text-slate-50">
                  Budgetmu
                </Text>
                <Text className="font-numeric text-[11.5px] text-slate-400 mt-0.5">
                  {activeCycleRange.compactRangeLabel}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setIsManageCategoriesVisible(true)}
                activeOpacity={0.7}
                className="flex-row items-center py-1 px-2 -mr-2"
              >
                <Text className="text-[13px] font-outfit-semibold font-semibold text-primary mr-0.5">
                  Atur
                </Text>
                <Ionicons name="chevron-forward" size={13} color={colors.primary} style={{ marginTop: 1.5 }} />
              </TouchableOpacity>
            </View>

            {daftarBudget && daftarBudget.length > 0 ? (
              daftarBudget.map((budget) => (
                <BudgetItemCard
                  key={budget.id}
                  budget={budget}
                  isBalanceHidden={isBalanceHidden}
                  onPress={(b) => setSelectedBudgetDetailId(b.id)}
                />
              ))
            ) : (
              <EmptyState
                icon="pie-chart-outline"
                title="Belum Ada Budget Kategori"
                description="Tentukan limit budget pengeluaran bulananmu agar pengeluaran tetap terkontrol."
                actionLabel="Atur Budget Kategori"
                actionIcon="add-circle"
                onActionPress={() => setIsManageCategoriesVisible(true)}
              />
            )}
          </View>

          {/* Section: Goals */}
          <View className="mt-5">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="font-outfit-bold text-[18px] font-bold text-slate-900 dark:text-slate-50">
                Goals
              </Text>
              <TouchableOpacity
                onPress={() => router.push('/goals')}
                activeOpacity={0.7}
                className="flex-row items-center py-1 px-2 -mr-2"
              >
                <Text className="text-[13px] font-outfit-semibold font-semibold text-primary mr-0.5">
                  Atur
                </Text>
                <Ionicons name="chevron-forward" size={13} color={colors.primary} style={{ marginTop: 1.5 }} />
              </TouchableOpacity>
            </View>

            {goals && goals.length > 0 ? (
              goals.slice(0, 3).map((goal) => (
                <TargetGoalCard
                  key={goal.id}
                  title={goal.name}
                  percentage={goal.percentage}
                  collectedAmount={
                    isBalanceHidden ? 'Rp ••••••' : formatRupiah(goal.collectedAmount)
                  }
                  targetAmount={
                    isBalanceHidden ? 'Rp ••••••' : formatRupiah(goal.targetAmount)
                  }
                  onPress={() => setSelectedGoalForFund(goal)}
                />
              ))
            ) : (
              <EmptyState
                icon="flag-outline"
                title="Belum Ada Goals"
                description="Mulai catat goal tabunganmu agar lebih terarah."
                actionLabel="Tambah Goal Baru"
                actionIcon="add-circle"
                onActionPress={() => router.push('/goals')}
              />
            )}
          </View>
        </ScrollView>
      )}

      {/* 3. Riwayat Screen Content (Terkoneksi langsung ke riwayatTransaksi via Zustand) */}
      {currentTab === 'riwayat' && (
        <HistoryView
          key={
            historyFilterParams
              ? `filter-${historyFilterParams.categoryId}-${historyFilterParams.periodOffset ?? historyFilterParams.period}-${historyFilterParams.filter}-${cycleStartDay}`
              : `all-history-${cycleStartDay}`
          }
          showHeader={false}
          onTransactionPress={(tx) => setSelectedDetailTx(tx)}
          filterParams={historyFilterParams}
          onClearFilterParams={() => setHistoryFilterParams(null)}
        />
      )}

      {/* 4. Analitik Screen Content */}
      {currentTab === 'analitik' && (
        <AnalyticsView
          key={`analytics-${cycleStartDay}`}
          showHeader={false}
          isBalanceHidden={isBalanceHidden}
          onAddTransaction={handleFabPress}
        />
      )}

      {/* 5. Profil Screen Content */}
      {currentTab === 'profil' && (
        <ProfileView
          showHeader={false}
          onCloudPress={handleCloudSync}
        />
      )}

      {/* 6. Fixed Bottom Navigation Bar with Elevated FAB (compact/medium only) */}
      {!isExpanded && (
        <BottomTabBar
          activeTab={currentTab}
          onTabChange={setCurrentTab}
          onFabPress={handleFabPress}
        />
      )}
        </View>
      </View>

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

      {/* 8. Bottom Sheet Shortcut Tambah Dompet Langsung dari Beranda */}
      <AddWalletBottomSheet
        visible={isAddWalletVisible}
        onClose={() => setIsAddWalletVisible(false)}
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
            const isClosure =
              tx.category_name === 'Penutupan Dompet' ||
              tx.category_name === 'Transfer Penutupan' ||
              (tx.note &&
                (tx.note.toLowerCase().includes('penutupan dompet') ||
                  tx.note.toLowerCase().includes('transfer penutupan')));

            await deleteTransaction(tx.id);
            setSelectedDetailTx(null);

            if (isClosure) {
              showToast('Riwayat penutupan dihapus', 'info');
              return;
            }

            showToast('Transaksi dihapus', {
              type: 'info',
              duration: 4500,
              action: {
                label: 'Urungkan',
                onPress: async () => {
                  try {
                    await insertTransaction({
                      type: tx.type,
                      amount: Math.abs(Number(tx.amount)) || 0,
                      wallet_id: tx.wallet_id,
                      category_id: tx.type === 'transfer' ? null : tx.category_id,
                      to_wallet_id: tx.type === 'transfer' ? tx.to_wallet_id : null,
                      note: tx.note || '',
                      date: tx.date,
                    });
                    await refreshHomeData();
                    showToast('Transaksi dipulihkan', 'success');
                  } catch (restoreErr) {
                    console.error('[Undo Delete Transaction Error]', restoreErr);
                    showToast('Gagal memulihkan transaksi.', 'error');
                  }
                },
              },
            });
          } catch (err) {
            console.error('[Delete Transaction Error]', err);
            showToast('Gagal menghapus transaksi.', 'error');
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
        onClose={() => setSelectedBudgetDetailId(null)}
        onEdit={(b) => {
          const cat = (categories || []).find((c) => c.id === b.id) || {
            id: b.id,
            name: b.name,
            type: 'expense',
            monthly_budget: b.budgetLimit,
          };
          setSelectedBudgetDetailId(null);
          setEditingCategoryForBudget(cat);
        }}
        onAddExpense={(b) => {
          setSelectedBudgetDetailId(null);
          setEditingTransaction(null);
          setPreselectedCategoryId(b.id);
          setIsTransactionModalVisible(true);
        }}
        onViewAll={(b) => {
          // 1. Tutup bottom sheet terlebih dahulu agar tidak nyangkut saat kembali ke Beranda
          setSelectedBudgetDetailId(null);

          // 2. Kirim parameter filter & periodOffset siklus aktif ke tab Riwayat
          setHistoryFilterParams({
            categoryId: b?.id || null,
            filter: 'pengeluaran',
            periodOffset: 0,
          });

          // 3. Buka tab Riwayat
          setCurrentTab('riwayat');
        }}
        onChangeCycle={() => {
          if (selectedBudgetDetail?.id) {
            setReturnToBudgetDetailId(selectedBudgetDetail.id);
          }
          setSelectedBudgetDetailId(null);
          setIsCycleSheetVisible(true);
        }}
        onSelectTransaction={(tx) => {
          setSelectedBudgetDetailId(null);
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

      {/* 15. Bottom Sheet Catat Dana Target langsung dari Kartu Beranda */}
      <GoalFundBottomSheet
        visible={!!selectedGoalForFund}
        goal={selectedGoalForFund}
        onClose={() => setSelectedGoalForFund(null)}
        onEdit={(g) => {
          setSelectedGoalForFund(null);
          setEditingGoalFromHome(g);
        }}
        onSuccess={() => {
          refreshHomeData();
        }}
      />

      {/* 16. Bottom Sheet Ubah Target langsung dari Header Catat Dana Beranda */}
      <GoalFormBottomSheet
        visible={!!editingGoalFromHome}
        goal={editingGoalFromHome}
        onClose={() => setEditingGoalFromHome(null)}
        onSuccess={() => {
          refreshHomeData();
        }}
      />

      {/* 17. Pintasan Bottom Sheet Siklus Bulanan langsung dari Beranda / Detail Budget */}
      <CycleStartBottomSheet
        visible={isCycleSheetVisible}
        onClose={() => {
          setIsCycleSheetVisible(false);
          if (returnToBudgetDetailId) {
            setSelectedBudgetDetailId(returnToBudgetDetailId);
            setReturnToBudgetDetailId(null);
          }
        }}
      />
    </SafeAreaView>
  );
}