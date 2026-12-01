import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  RefreshControl,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store';
import { formatRupiah } from '../utils';
import { BackButton } from '../components/ui';
import {
  GoalFormBottomSheet,
  GoalFundBottomSheet,
} from '../components/goals';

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
  const { goals = [], fetchGoals, isBalanceHidden, refreshHomeData } =
    useAppStore();

  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'completed'
  const [isRefreshing, setIsRefreshing] = useState(false);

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
      className="flex-1 bg-slate-50"
    >
      {/* 1. Header Bar (← Goals | (i)) */}
      <View className="flex-row items-center justify-between px-5 py-3.5 bg-white border-b border-slate-100">
        <View className="flex-row items-center flex-1 mr-2">
          <BackButton onPress={handleGoBack} />
          <Text
            numberOfLines={1}
            className="text-[18px] font-outfit-bold font-bold text-slate-900 ml-3"
          >
            Goals
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleInfoPress}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          className="w-9 h-9 items-center justify-center rounded-full bg-slate-50 active:bg-slate-100"
        >
          <Ionicons
            name="information-circle-outline"
            size={22}
            color="#475569"
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 36 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={['#059669']}
            tintColor="#059669"
          />
        }
      >
        {/* 2. Summary Card: Total Dana Terkumpul */}
        <View className="bg-white rounded-[22px] p-4 border border-slate-100 shadow-sm mb-4">
          <View className="flex-row items-center justify-between">
            <Text className="font-outfit text-[13px] text-slate-500">
              Total Dana Terkumpul
            </Text>
            <View className="bg-emerald-50 border border-emerald-100/80 px-2.5 py-0.5 rounded-full">
              <Text className="font-outfit-bold text-[12px] font-bold text-[#059669]">
                {overallPercentage}%
              </Text>
            </View>
          </View>

          <Text className="font-inter-bold text-[28px] font-bold text-slate-900 mt-1 mb-2.5 tracking-tight">
            {isBalanceHidden ? 'Rp ••••••' : formatRupiah(totalCollected)}
          </Text>

          <View className="w-full h-2 rounded-full bg-slate-100 overflow-hidden mb-2.5">
            <View
              className="h-full rounded-full bg-[#059669]"
              style={{ width: `${Math.min(100, overallPercentage)}%` }}
            />
          </View>

          <Text className="font-outfit text-[12px] text-slate-500">
            dari total target{' '}
            {isBalanceHidden ? '••••••' : formatRupiah(totalTarget)} •{' '}
            <Text className="font-outfit-semibold font-semibold text-slate-700">
              {activeGoals.length} goal aktif
            </Text>
          </Text>
        </View>

        {/* 3. Tombol Aksi Utama (Full-Width): Tambah Goal Baru (Global di atas Tab Status) */}
        <TouchableOpacity
          onPress={openCreateForm}
          activeOpacity={0.85}
          className="bg-[#006A4E] active:bg-[#059669] rounded-[14px] py-3 px-4 mb-4 flex-row items-center justify-center shadow-sm"
        >
          <Ionicons name="add-circle" size={19} color="#FFFFFF" />
          <Text className="font-outfit-bold text-[14px] font-bold text-white ml-2">
            Tambah Goal Baru
          </Text>
        </TouchableOpacity>

        {/* 4. Segmented Tabs: Aktif & Tercapai (Menyaring langsung daftar kartu di bawahnya) */}
        <View className="bg-[#E2E8F0] p-1 rounded-[14px] flex-row mb-4">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setActiveTab('active')}
            className={`flex-1 flex-row items-center justify-center py-[9px] rounded-[11px] ${
              activeTab === 'active' ? 'bg-white shadow-2xs' : ''
            }`}
          >
            <Text
              className={`text-[13px] font-outfit-bold font-bold mr-1.5 ${
                activeTab === 'active' ? 'text-[#0F172A]' : 'text-[#64748B]'
              }`}
            >
              Aktif
            </Text>
            <View
              className={`px-1.5 py-[1.5px] rounded-[10px] ${
                activeTab === 'active' ? 'bg-[#D1FAE5]' : 'bg-[#CBD5E1]'
              }`}
            >
              <Text
                className={`text-[11px] font-outfit-bold font-bold ${
                  activeTab === 'active' ? 'text-[#059669]' : 'text-[#475569]'
                }`}
              >
                {activeGoals.length}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setActiveTab('completed')}
            className={`flex-1 flex-row items-center justify-center py-[9px] rounded-[11px] ${
              activeTab === 'completed' ? 'bg-white shadow-2xs' : ''
            }`}
          >
            <Text
              className={`text-[13px] font-outfit-bold font-bold mr-1.5 ${
                activeTab === 'completed' ? 'text-[#0F172A]' : 'text-[#64748B]'
              }`}
            >
              Tercapai
            </Text>
            <View
              className={`px-1.5 py-[1.5px] rounded-[10px] ${
                activeTab === 'completed' ? 'bg-[#D1FAE5]' : 'bg-[#CBD5E1]'
              }`}
            >
              <Text
                className={`text-[11px] font-outfit-bold font-bold ${
                  activeTab === 'completed' ? 'text-[#059669]' : 'text-[#475569]'
                }`}
              >
                {completedGoals.length}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* 5. Daftar Kartu Goals (Langsung tampil tanpa sub-judul tambahan) */}
        {displayedGoals.length === 0 ? (
          <View className="bg-white rounded-[22px] p-7 border border-slate-100 shadow-sm items-center justify-center mb-4">
            <View className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 items-center justify-center mb-3">
              <Ionicons name="flag-outline" size={24} color="#94A3B8" />
            </View>
            <Text className="font-outfit-bold text-[15px] font-bold text-slate-800 text-center">
              {activeTab === 'active'
                ? 'Belum Ada Goal Aktif'
                : 'Belum Ada Goal Tercapai'}
            </Text>
            <Text className="font-outfit text-[12.5px] text-slate-500 text-center mt-1">
              {activeTab === 'active'
                ? 'Mulai wujudkan rencanamu dengan menekan tombol Tambah Goal Baru di atas.'
                : 'Goal yang sudah terpenuhi 100% akan tampil di sini sebagai pencapaianmu.'}
            </Text>
          </View>
        ) : (
          displayedGoals.map((goal) => {
            const estimateStr = formatMonthlyEstimate(
              goal.remainingAmount,
              goal.targetYear
            );

            return (
              <View
                key={goal.id}
                className="bg-white rounded-[22px] p-4 border border-slate-100 shadow-sm mb-3.5"
              >
                {/* Header Kartu: Nama, Tanggal Dibuat, Badge %, & Tombol Edit */}
                <View className="flex-row items-start justify-between">
                  <View className="flex-1 mr-2">
                    <Text
                      numberOfLines={1}
                      ellipsizeMode="tail"
                      className="font-outfit-bold text-[16px] font-bold text-slate-900"
                    >
                      {goal.name}
                    </Text>
                    <Text className="font-outfit text-[12px] text-slate-400 mt-0.5">
                      Dibuat {formatMonthYearShort(goal.createdAt)}
                    </Text>
                  </View>

                  <View className="flex-row items-center">
                    <View className="bg-emerald-50 border border-emerald-100/80 px-2.5 py-0.5 rounded-full mr-2">
                      <Text className="font-outfit-bold text-[12px] font-bold text-[#059669]">
                        {goal.percentage}%
                      </Text>
                    </View>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => openEditForm(goal)}
                      hitSlop={8}
                      className="w-8 h-8 rounded-full bg-slate-50 border border-slate-100 items-center justify-center active:bg-slate-100"
                    >
                      <Ionicons name="pencil" size={14} color="#64748B" />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Progress Bar */}
                <View className="w-full h-2 rounded-full bg-slate-100 overflow-hidden my-3">
                  <View
                    className="h-full rounded-full bg-[#059669]"
                    style={{ width: `${Math.min(100, goal.percentage)}%` }}
                  />
                </View>

                {/* Nominal Terkumpul vs Target */}
                <View className="flex-row items-center justify-between">
                  <Text className="font-outfit text-[12.5px] text-slate-500">
                    Terkumpul{' '}
                    <Text className="font-inter-bold font-bold text-slate-900">
                      {isBalanceHidden
                        ? '••••'
                        : formatRupiah(goal.collectedAmount)}
                    </Text>
                  </Text>
                  <Text className="font-outfit text-[12.5px] text-slate-500">
                    Target{' '}
                    {isBalanceHidden ? '••••' : formatRupiah(goal.targetAmount)}
                  </Text>
                </View>

                {/* Kurang / Target Tahun & Estimasi Bulanan */}
                {goal.isCompleted ? (
                  <Text className="text-[12px] font-outfit-semibold text-[#059669] mt-1.5">
                    Goal telah tercapai penuh!
                  </Text>
                ) : goal.targetYear && estimateStr ? (
                  <Text className="text-[12px] font-outfit text-slate-400 mt-1.5">
                    Target {goal.targetYear} •{' '}
                    <Text className="font-outfit-semibold text-[#059669]">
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

                {/* Tombol Aksi Tunggal (Penuh): Catat Dana (Pintu tunggal Tambah / Kurangi Dana) */}
                <View className="mt-3.5">
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => openFundSheet(goal)}
                    className="w-full bg-emerald-50/90 border border-emerald-200/70 rounded-xl py-2.5 items-center justify-center active:bg-emerald-100"
                  >
                    <Text className="font-outfit-bold text-[13.5px] font-bold text-[#059669]">
                      Catat Dana
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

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
      <Modal
        visible={isInfoModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsInfoModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsInfoModalVisible(false)}>
          <View className="flex-1 bg-slate-900/50 items-center justify-center px-6">
            <TouchableWithoutFeedback>
              <View className="bg-white w-full rounded-[24px] p-5 border border-slate-100 shadow-2xl max-w-[360px]">
                <View className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-100 items-center justify-center mb-3.5">
                  <Ionicons
                    name="information-circle-outline"
                    size={24}
                    color="#059669"
                  />
                </View>

                <Text className="font-outfit-bold text-[17px] font-bold text-slate-900 mb-1.5">
                  Tentang Goals
                </Text>
                <Text className="font-outfit text-[13px] text-slate-500 leading-relaxed mb-3.5">
                  Catat dan pantau berbagai goal tabunganmu seperti dana darurat,
                  DP rumah, liburan, atau rencana finansial lainnya.
                </Text>

                {/* Tips Alokasi Rutin (dipindahkan dari kotak hijau bawah) */}
                <View className="bg-emerald-50/80 border border-emerald-100 rounded-2xl p-3.5 flex-row items-start mb-5">
                  <Ionicons
                    name="bulb-outline"
                    size={17}
                    color="#059669"
                    style={{ marginRight: 8, marginTop: 1 }}
                  />
                  <Text className="flex-1 text-[12.5px] font-outfit text-slate-700 leading-relaxed">
                    Alokasikan tabungan secara rutin ke setiap goal agar
                    rencanamu tercapai tepat waktu.
                  </Text>
                </View>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => setIsInfoModalVisible(false)}
                  className="bg-[#006A4E] active:bg-[#059669] rounded-xl py-3 items-center justify-center"
                >
                  <Text className="font-outfit-bold text-[14px] font-bold text-white">
                    Mengerti
                  </Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
}
