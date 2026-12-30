import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useShallow } from 'zustand/react/shallow';
import { useAppStore } from '../store';
import { useAdaptiveLayout, useReduceMotion } from '../hooks';
import { formatRupiah, configureReorderAnimation } from '../utils';
import { SubScreenHeader } from '../components/ui';
import { EmptyState, InfoModal, ReorderToggleButton, ReorderControls } from '../components/common';
import {
  GoalFormBottomSheet,
  GoalFundBottomSheet,
} from '../components/goals';
import { colors, getThemeColors } from '../theme/colors';

/**
 * Helper format tanggal pembuatan singkat (contoh: "Jan 2026", "Feb 2026")
 */
const formatMonthYearShort = (dateStr) => {
  if (!dateStr) return 'Baru saja';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return 'Baru saja';
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
  ];
  return `${months[d.getMonth()]} ${d.getFullYear()}`;
};

/**
 * Helper menghitung estimasi nabung per bulan hingga tahun target
 */
const formatMonthlyEstimate = (remaining, targetYearStr) => {
  if (!targetYearStr || remaining <= 0) return null;
  const targetYear = parseInt(targetYearStr, 10);
  if (isNaN(targetYear)) return null;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  let monthsLeft = (targetYear - currentYear) * 12 + (12 - currentMonth);
  if (targetYear > currentYear && currentMonth === 11) {
    monthsLeft = (targetYear - currentYear) * 12;
  }
  monthsLeft = Math.max(1, monthsLeft);

  const rawPerMonth = Math.ceil(remaining / monthsLeft);
  if (rawPerMonth >= 1000000) {
    const jt = Math.round((rawPerMonth / 1000000) * 10) / 10;
    return `Rp ${String(jt).replace('.', ',')} jt/bln`;
  }
  if (rawPerMonth >= 10000) {
    const rb = Math.floor(rawPerMonth / 10000) * 10;
    return `Rp ${rb} rb/bln`;
  }
  if (rawPerMonth >= 1000) {
    const rb = Math.floor(rawPerMonth / 1000);
    return `Rp ${rb} rb/bln`;
  }
  return `${formatRupiah(rawPerMonth)}/bln`;
};

export default function GoalsScreen() {
  const router = useRouter();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = getThemeColors(isDark);
  const { contentContainerStyle: adaptiveContainerStyle } = useAdaptiveLayout();
  const reduceMotion = useReduceMotion();
  const { goals = [], fetchGoals, reorderGoals, isBalanceHidden, refreshHomeData, showToast } =
    useAppStore(
      useShallow((state) => ({
        goals: state.goals,
        fetchGoals: state.fetchGoals,
        reorderGoals: state.reorderGoals,
        isBalanceHidden: state.isBalanceHidden,
        refreshHomeData: state.refreshHomeData,
        showToast: state.showToast,
      }))
    );

  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'completed'
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isReorderMode, setIsReorderMode] = useState(false);
  const [hasReordered, setHasReordered] = useState(false);
  const [isReordering, setIsReordering] = useState(false);

  const handleToggleReorder = () => {
    if (isReorderMode) {
      setIsReorderMode(false);
      if (hasReordered) {
        showToast('Urutan goal tersimpan', 'success');
        setHasReordered(false);
      }
    } else {
      setHasReordered(false);
      setIsReorderMode(true);
    }
  };

  const handleMoveGoal = async (index, direction) => {
    if (isReordering) return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= displayedGoals.length) return;
    const ids = displayedGoals.map((g) => g.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(targetIndex, 0, moved);
    configureReorderAnimation(reduceMotion);
    setIsReordering(true);
    try {
      const ok = await reorderGoals(ids);
      if (ok) {
        setHasReordered(true);
      } else {
        showToast('Gagal menyimpan urutan. Coba lagi.', 'error');
      }
    } finally {
      setIsReordering(false);
    }
  };

  // Modal Form (Tambah / Edit Target)
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [isInfoModalVisible, setIsInfoModalVisible] = useState(false);

  // Bottom Sheet Catat Dana (+ Tambah & - Kurangi)
  const [fundTargetGoal, setFundTargetGoal] = useState(null);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshHomeData();
    setIsRefreshing(false);
  };

  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  // Pisahkan target aktif dan tercapai
  const { activeGoals, completedGoals, totalCollected, totalTarget, overallPercentage } =
    useMemo(() => {
      const list = Array.isArray(goals) ? goals : [];
      const active = list.filter((g) => !g.isCompleted);
      const completed = list.filter((g) => g.isCompleted);

      // Total ringkasan seluruh target (atau target aktif jika hanya menampilkan progres target)
      const collectedSum = list.reduce(
        (acc, g) => acc + (Number(g.collectedAmount) || 0),
        0
      );
      const targetSum = list.reduce(
        (acc, g) => acc + (Number(g.targetAmount) || 0),
        0
      );
      const pct =
        targetSum > 0 ? Math.min(100, Math.round((collectedSum / targetSum) * 100)) : 0;

      return {
        activeGoals: active,
        completedGoals: completed,
        totalCollected: collectedSum,
        totalTarget: targetSum,
        overallPercentage: pct,
      };
    }, [goals]);

  const displayedGoals = activeTab === 'active' ? activeGoals : completedGoals;

  const openCreateForm = () => {
    setEditingGoal(null);
    setIsFormVisible(true);
  };

  const openEditForm = (goal) => {
    setEditingGoal(goal);
    setIsFormVisible(true);
  };

  const openFundSheet = (goal) => {
    setFundTargetGoal(goal);
  };

  const handleInfoPress = () => {
    setIsInfoModalVisible(true);
  };

  return (
    <SafeAreaView
      edges={['top', 'bottom', 'left', 'right']}
      className="flex-1 bg-canvas dark:bg-slate-950"
    >
      {/* 1. Header Bar (← Goals | (i)) */}
      <SubScreenHeader
        title="Goals"
        onBackPress={handleGoBack}
        onInfoPress={handleInfoPress}
      />

      <FlatList
        data={displayedGoals}
        keyExtractor={(item) => String(item.id)}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={Platform.OS === 'android'}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        contentContainerStyle={[
          { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 },
          adaptiveContainerStyle,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <>
            {/* 2. Summary Card: Total Dana Terkumpul */}
            <View className="bg-white dark:bg-slate-900 rounded-[22px] p-4 border border-slate-100 dark:border-slate-800 shadow-sm mb-3">
              <View className="flex-row items-center justify-between">
                <Text className="font-outfit text-[13px] text-slate-500 dark:text-slate-400">
                  Total Dana Terkumpul
                </Text>
                <View className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100/80 dark:border-emerald-800 px-2.5 py-0.5 rounded-full">
                  <Text className="font-numeric-bold text-[12px] font-bold tabular-nums text-primary dark:text-emerald-300">
                    {overallPercentage}%
                  </Text>
                </View>
              </View>

              <Text className="font-numeric-bold text-[28px] font-bold tabular-nums text-slate-900 dark:text-slate-50 mt-1 mb-2.5 tracking-tight">
                {isBalanceHidden ? 'Rp ••••••' : formatRupiah(totalCollected)}
              </Text>

              <View className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-2.5">
                <View
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${Math.min(100, overallPercentage)}%` }}
                />
              </View>

              <Text className="font-outfit text-[12px] text-slate-500 dark:text-slate-400">
                dari total target{' '}
                {isBalanceHidden ? '••••••' : formatRupiah(totalTarget)} •{' '}
                <Text className="font-outfit-semibold font-semibold text-slate-700 dark:text-slate-200">
                  {activeGoals.length} goal aktif
                </Text>
              </Text>
            </View>

            {/* 3. Tombol Aksi Utama (Full-Width): Tambah Goal Baru (Global di atas Tab Status) */}
            <TouchableOpacity
              onPress={openCreateForm}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Tambah goal baru"
              className="bg-brand active:bg-primary rounded-[14px] py-3 px-4 mb-5 flex-row items-center justify-center shadow-sm"
            >
              <Ionicons name="add" size={19} color="#FFFFFF" />
              <Text className="font-outfit-bold text-[14px] font-bold text-white ml-2">
                Tambah Goal Baru
              </Text>
            </TouchableOpacity>

            {/* 4. Segmented Tabs: Aktif & Tercapai (Menyaring langsung daftar kartu di bawahnya) */}
            <View className="bg-slate-200 dark:bg-slate-800 p-1 rounded-[14px] flex-row mb-4">
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  setActiveTab('active');
                  setIsReorderMode(false);
                  setHasReordered(false);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Goal aktif, ${activeGoals.length}`}
                accessibilityState={{ selected: activeTab === 'active' }}
                className={`flex-1 flex-row items-center justify-center py-[9px] rounded-[11px] ${
                  activeTab === 'active' ? 'bg-white dark:bg-slate-900 shadow-2xs' : ''
                }`}
              >
                <Text
                  className={`text-[13px] font-outfit-bold font-bold mr-1.5 ${
                    activeTab === 'active' ? 'text-slate-900 dark:text-slate-50' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Aktif
                </Text>
                <View
                  className={`px-1.5 py-[1.5px] rounded-[10px] ${
                    activeTab === 'active' ? 'bg-emerald-100 dark:bg-emerald-950/70' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <Text
                    className={`text-[11px] font-numeric-bold font-bold tabular-nums ${
                      activeTab === 'active' ? 'text-primary dark:text-emerald-300' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {activeGoals.length}
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  setActiveTab('completed');
                  setIsReorderMode(false);
                  setHasReordered(false);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Goal tercapai, ${completedGoals.length}`}
                accessibilityState={{ selected: activeTab === 'completed' }}
                className={`flex-1 flex-row items-center justify-center py-[9px] rounded-[11px] ${
                  activeTab === 'completed' ? 'bg-white dark:bg-slate-900 shadow-2xs' : ''
                }`}
              >
                <Text
                  className={`text-[13px] font-outfit-bold font-bold mr-1.5 ${
                    activeTab === 'completed' ? 'text-slate-900 dark:text-slate-50' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Tercapai
                </Text>
                <View
                  className={`px-1.5 py-[1.5px] rounded-[10px] ${
                    activeTab === 'completed' ? 'bg-emerald-100 dark:bg-emerald-950/70' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <Text
                    className={`text-[11px] font-numeric-bold font-bold tabular-nums ${
                      activeTab === 'completed' ? 'text-primary dark:text-emerald-300' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {completedGoals.length}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            {displayedGoals.length > 1 && (
              <View className="flex-row items-center justify-between mb-3">
                <Text className="font-outfit-bold text-[15px] font-bold text-slate-900 dark:text-slate-50">
                  Daftar Goal
                </Text>
                <ReorderToggleButton
                  isReorderMode={isReorderMode}
                  onPress={handleToggleReorder}
                  entityLabel="goal"
                />
              </View>
            )}
          </>
        }
        ListEmptyComponent={
          <EmptyState
            className="mb-4"
            icon="flag-outline"
            title={
              activeTab === 'active'
                ? 'Belum Ada Goal Aktif'
                : 'Belum Ada Goal Tercapai'
            }
            description={
              activeTab === 'active'
                ? 'Mulai wujudkan rencanamu dengan menekan tombol Tambah Goal Baru di atas.'
                : 'Goal yang sudah terpenuhi 100% akan tampil di sini sebagai pencapaianmu.'
            }
          />
        }
        renderItem={({ item: goal, index }) => {
          const estimateStr = formatMonthlyEstimate(
            goal.remainingAmount,
            goal.targetYear
          );
          const isFirst = index === 0;
          const isLast = index === displayedGoals.length - 1;

          return (
            <View className="bg-white dark:bg-slate-900 rounded-[22px] p-4 border border-slate-100 dark:border-slate-800 shadow-sm mb-3.5">
              {/* Header Kartu: Nama, Tanggal Dibuat, Badge %, & Tombol Edit */}
              <View className="flex-row items-start justify-between">
                <View className="flex-1 mr-2">
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    className="font-outfit-bold text-[16px] font-bold text-slate-900 dark:text-slate-50"
                  >
                    {goal.name}
                  </Text>
                  <Text className="font-outfit text-[12px] text-slate-400 mt-0.5">
                    Dibuat {formatMonthYearShort(goal.createdAt)}
                  </Text>
                </View>

                <View className="flex-row items-center">
                  {isReorderMode ? (
                    <ReorderControls
                      isFirst={isFirst}
                      isLast={isLast}
                      disabled={isReordering}
                      onMoveUp={() => handleMoveGoal(index, -1)}
                      onMoveDown={() => handleMoveGoal(index, 1)}
                      itemLabel={`goal ${goal.name}`}
                    />
                  ) : (
                    <>
                      <View className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100/80 dark:border-emerald-800 px-2.5 py-0.5 rounded-full mr-2">
                        <Text className="font-numeric-bold text-[12px] font-bold tabular-nums text-primary dark:text-emerald-300">
                          {goal.percentage}%
                        </Text>
                      </View>
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => openEditForm(goal)}
                        accessibilityRole="button"
                        accessibilityLabel={`Ubah goal ${goal.name}`}
                        hitSlop={8}
                        className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 items-center justify-center active:bg-slate-100 dark:active:bg-slate-700"
                      >
                        <Ionicons name="pencil" size={14} color={theme.iconSecondary} />
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              </View>

              {/* Progress Bar */}
              <View className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden my-3">
                <View
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${Math.min(100, goal.percentage)}%` }}
                />
              </View>

              {/* Nominal Terkumpul vs Target */}
              <View className="flex-row items-center justify-between">
                <Text className="font-outfit text-[12.5px] text-slate-500 dark:text-slate-400">
                  Terkumpul{' '}
                  <Text className="font-numeric-bold font-bold tabular-nums text-slate-900 dark:text-slate-50">
                    {isBalanceHidden
                      ? '••••'
                      : formatRupiah(goal.collectedAmount)}
                  </Text>
                </Text>
                <Text className="font-outfit text-[12.5px] text-slate-500 dark:text-slate-400">
                  Target{' '}
                  <Text className="font-numeric-semibold font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                    {isBalanceHidden ? '••••' : formatRupiah(goal.targetAmount)}
                  </Text>
                </Text>
              </View>

              {/* Kurang / Target Tahun & Estimasi Bulanan */}
              {goal.isCompleted ? (
                <Text className="text-[12px] font-outfit-semibold text-primary dark:text-emerald-400 mt-1.5">
                  Goal telah tercapai penuh!
                </Text>
              ) : goal.targetYear && estimateStr ? (
                <Text className="text-[12px] font-outfit text-slate-400 mt-1.5">
                  Target {goal.targetYear} •{' '}
                  <Text className="font-outfit-semibold text-primary dark:text-emerald-400">
                    Estimasi {estimateStr}
                  </Text>
                </Text>
              ) : (
                <Text className="text-[12px] font-outfit text-slate-400 mt-1.5">
                  Kurang{' '}
                  {isBalanceHidden
                    ? '••••'
                    : formatRupiah(goal.remainingAmount)}
                </Text>
              )}

              {/* Tombol Aksi Tunggal (Penuh): Catat Dana (sembunyikan saat mode Urutkan) */}
              {!isReorderMode && (
                <View className="mt-3.5">
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => openFundSheet(goal)}
                    accessibilityRole="button"
                    accessibilityLabel={`Catat dana untuk ${goal.name}`}
                    className="w-full bg-emerald-50/90 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-800 rounded-xl py-2.5 items-center justify-center active:bg-emerald-100 dark:active:bg-emerald-950"
                  >
                    <Text className="font-outfit-bold text-[13.5px] font-bold text-primary dark:text-emerald-300">
                      Catat Dana
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        }}
      />

      {/* Bottom Sheet Form Tambah / Edit Target */}
      <GoalFormBottomSheet
        visible={isFormVisible}
        goal={editingGoal}
        onClose={() => {
          setIsFormVisible(false);
          setEditingGoal(null);
        }}
        onSuccess={() => {
          refreshHomeData();
        }}
      />

      {/* Bottom Sheet Unified "Catat Dana" (+ Tambah & - Kurangi) */}
      <GoalFundBottomSheet
        visible={!!fundTargetGoal}
        goal={fundTargetGoal}
        onClose={() => setFundTargetGoal(null)}
        onEdit={(g) => {
          setFundTargetGoal(null);
          openEditForm(g);
        }}
        onSuccess={() => {
          refreshHomeData();
        }}
      />

      {/* Modal Info (i): Tentang Target Masa Depan & Tips Alokasi Rutin */}
      <InfoModal
        visible={isInfoModalVisible}
        onClose={() => setIsInfoModalVisible(false)}
        title="Tentang Goals"
        paragraphs={[
          'Catat dan pantau berbagai goal tabunganmu seperti dana darurat, DP rumah, liburan, atau rencana finansial lainnya.',
          'Alokasi tabungan ini dicatat secara manual—kamu bebas memilih untuk memotong saldo dompet atau mencatatnya secara terpisah agar rencanamu tercapai tepat waktu.',
        ]}
      />
    </SafeAreaView>
  );
}
