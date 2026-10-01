import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AnalyticsHeader } from './AnalyticsHeader';
import { AnalyticsDonutChart } from './AnalyticsDonutChart';
import { InsightBanner } from './InsightBanner';
import { CategoryExpenseItem } from './CategoryExpenseItem';
import { SavingsTargetBanner } from './SavingsTargetBanner';
import { ANALYTICS_CATEGORIES } from '../../constants';
import { formatRupiah } from '../../utils';

export const AnalyticsView = ({
  showHeader = false,
  categories = ANALYTICS_CATEGORIES,
  onCloudPress,
  onNotificationPress,
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState('September 2026');

  const handlePeriodPress = () => {
    Alert.alert('Pilih Periode Analitik', 'Pilih bulan untuk dianalisis:', [
      { text: 'Juli 2026', onPress: () => setSelectedPeriod('Juli 2026') },
      { text: 'Agustus 2026', onPress: () => setSelectedPeriod('Agustus 2026') },
      { text: 'September 2026', onPress: () => setSelectedPeriod('September 2026') },
      { text: 'Batal', style: 'cancel' },
    ]);
  };

  const handleInsightPress = () => {
    Alert.alert(
      'Analisis Hemat Luar Biasa!',
      'Pengeluaranmu bulan ini baru mencapai 58% dari batas anggaran bulanan (Rp 1.000.000). Sisa kuota aman sampai akhir bulan!',
      [{ text: 'Keren!' }]
    );
  };

  const handleSavingsTargetPress = () => {
    Alert.alert(
      'Target Tabungan Sisa',
      'Sisa anggaran sebesar Rp 1.585.000 secara otomatis dialokasikan ke pos target DP Rumah & Dana Darurat.',
      [{ text: 'Lihat Portofolio' }]
    );
  };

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
          {selectedPeriod}
        </Text>
        <Ionicons name="chevron-down" size={14} color="#64748B" />
      </TouchableOpacity>

      {/* 3. Main Donut Chart Card */}
      <AnalyticsDonutChart
        totalExpense="Rp 415.000"
        percentageChange="-8.4%"
        categoryCount={3}
      />

      {/* 4. Insight / Roasting Banner ("Hemat Luar Biasa!") */}
      <InsightBanner
        title="Hemat Luar Biasa!"
        subtitle="Kamu memakai 58% dari limit bulanan."
        onPress={handleInsightPress}
      />

      {/* 5. Section: Rincian Kategori */}
      <View className="mt-2 mb-2">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="font-outfit-bold text-[18px] font-bold text-slate-900">
            Rincian Kategori
          </Text>
          <Text className="font-outfit text-[12px] text-slate-400">
            3 Transaksi Terbesar
          </Text>
        </View>

        {/* Category Breakdown Cards */}
        {categories.map((cat) => (
          <CategoryExpenseItem
            key={cat.id}
            iconName={cat.iconName}
            iconColor={cat.iconColor}
            iconBg={cat.iconBg}
            title={cat.title}
            portion={cat.portion}
            percentage={cat.percentage}
            amount={typeof cat.amount === 'number' ? formatRupiah(cat.amount) : cat.amount}
            barColor={cat.barColor}
          />
        ))}
      </View>

      {/* 6. Savings Target Summary Banner */}
      <SavingsTargetBanner
        title="Target Tabungan Sisa"
        subtitle="Rp 1.585.000 dialihkan ke tabungan..."
        onPress={handleSavingsTargetPress}
      />
    </ScrollView>
  );
};
