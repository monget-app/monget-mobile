import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AnalyticsHeader } from './AnalyticsHeader';
import { AnalyticsDonutChart } from './AnalyticsDonutChart';
import { CategoryExpenseItem } from './CategoryExpenseItem';
import { useAppStore } from '../../store';

const MONTH_OPTIONS = [
  { label: 'Oktober 2026', value: '2026-10' },
  { label: 'September 2026', value: '2026-09' },
  { label: 'Agustus 2026', value: '2026-08' },
  { label: 'Juli 2026', value: '2026-07' },
];

export const AnalyticsView = ({
  showHeader = false,
  onCloudPress,
  onNotificationPress,
  isBalanceHidden = false,
}) => {
  const [selectedYearMonth, setSelectedYearMonth] = useState('2026-10');

  // Ambil state agregasi analitik dan action loadAnalytics dari Zustand
  const { analyticsData, loadAnalytics } = useAppStore();

  // Sinkronisasi data analitik setiap kali bulan dipilih
  useEffect(() => {
    loadAnalytics(selectedYearMonth);
  }, [selectedYearMonth, loadAnalytics]);

  const selectedOption =
    MONTH_OPTIONS.find((opt) => opt.value === selectedYearMonth) ||
    MONTH_OPTIONS[0];

  const handlePeriodPress = () => {
    Alert.alert(
      'Pilih Periode Analitik',
      'Pilih bulan transaksi yang ingin dianalisis:',
      [
        ...MONTH_OPTIONS.map((opt) => ({
          text: opt.label,
          onPress: () => setSelectedYearMonth(opt.value),
        })),
        { text: 'Batal', style: 'cancel' },
      ]
    );
  };

  const isRatioSafe = analyticsData.expenseRatio <= 70;

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: showHeader ? 8 : 12,
        paddingBottom: 36,
      }}
    >
      {/* 1. Header with Pie Chart Icon & Cloud Status (Optional) */}
      {showHeader && (
        <AnalyticsHeader
          onCloudPress={onCloudPress}
          onNotificationPress={onNotificationPress}
        />
      )}

      {/* 2. Floating Centered Period Pill */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={handlePeriodPress}
        className="bg-white rounded-full px-4 py-1.5 border border-slate-200/80 shadow-xs flex-row items-center self-center my-3 active:bg-slate-50"
      >
        <Text className="text-sm mr-1.5">📅</Text>
        <Text className="font-outfit-bold text-[14px] font-bold text-slate-800 mr-1.5">
          {selectedOption.label}
        </Text>
        <Ionicons name="chevron-down" size={14} color="#64748B" />
      </TouchableOpacity>

      {/* 3. Donut Chart Card (Maksimal 4 item di chart & legend: Top 3 + Lainnya) */}
      <AnalyticsDonutChart
        chartData={analyticsData.chartData}
        totalExpense={analyticsData.totalExpense}
        categoryCount={analyticsData.categoryList.length}
        percentageChange={null}
        isBalanceHidden={isBalanceHidden}
      />

      {/* 4. Insight Banner: Arus Kas Realtime dari SQLite */}
      {analyticsData.totalIncome > 0 && (
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() =>
            Alert.alert(
              isRatioSafe ? 'Arus Kas Aman!' : 'Peringatan Pengeluaran',
              isRatioSafe
                ? `Pengeluaranmu hanya ${analyticsData.expenseRatio}% dari total pemasukan ${selectedOption.label}. Pertahankan!`
                : `Pengeluaranmu sudah mencapai ${analyticsData.expenseRatio}% dari total pemasukan. Perhatikan arus kasmu!`
            )
          }
          className={`border rounded-2xl p-3.5 flex-row items-center justify-between mb-4 shadow-2xs ${
            isRatioSafe
              ? 'bg-emerald-50/60 border-emerald-100/60'
              : 'bg-amber-50/60 border-amber-100/60'
          }`}
        >
          {/* Left Icon and Texts */}
          <View className="flex-row items-center flex-1 mr-2">
            <View
              className={`w-10 h-10 rounded-xl items-center justify-center mr-3 shadow-xs border ${
                isRatioSafe
                  ? 'bg-white border-emerald-100/40'
                  : 'bg-white border-amber-100/40'
              }`}
            >
              <Ionicons
                name={isRatioSafe ? 'shield-checkmark-outline' : 'alert-circle-outline'}
                size={20}
                color={isRatioSafe ? '#059669' : '#D97706'}
              />
            </View>

            <View className="flex-1">
              <Text className="font-outfit-bold text-[14px] font-bold text-slate-900">
                {isRatioSafe ? 'Arus Kas Aman!' : 'Waspada Pengeluaran'}
              </Text>
              <Text className="text-[12px] font-outfit text-slate-600 mt-0.5">
                {isRatioSafe
                  ? `Pengeluaranmu hanya ${analyticsData.expenseRatio}% dari pemasukan.`
                  : `${analyticsData.expenseRatio}% pemasukan sudah terpakai.`}
              </Text>
            </View>
          </View>

          {/* Right Chevron */}
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </TouchableOpacity>
      )}

      {/* 5. Section: Rincian Kategori (Seluruh Kategori yang Memiliki Pengeluaran) */}
      <View className="mt-2 mb-2">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="font-outfit-bold text-[18px] font-bold text-slate-900">
            Rincian Kategori
          </Text>
          <Text className="font-outfit text-[12px] text-slate-400">
            {analyticsData.categoryList.length} Kategori
          </Text>
        </View>

        {/* Empty State jika belum ada pengeluaran */}
        {analyticsData.categoryList.length === 0 ? (
          <View className="bg-white rounded-2xl p-6 items-center justify-center border border-slate-100 mb-4 shadow-2xs">
            <Ionicons name="receipt-outline" size={32} color="#94A3B8" />
            <Text className="font-outfit text-slate-400 text-sm mt-2 text-center">
              Belum ada transaksi pengeluaran pada {selectedOption.label}.
            </Text>
          </View>
        ) : (
          /* List Rincian Kategori: Single row layout tanpa progress bar */
          analyticsData.categoryList.map((cat) => (
            <CategoryExpenseItem
              key={cat.id}
              name={cat.name}
              transactionCount={cat.transactionCount}
              totalAmount={cat.totalAmount}
              percentage={cat.percentage}
              color={cat.color}
              isBalanceHidden={isBalanceHidden}
            />
          ))
        )}
      </View>
    </ScrollView>
  );
};
