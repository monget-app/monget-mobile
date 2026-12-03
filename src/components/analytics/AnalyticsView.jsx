import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AnalyticsHeader } from './AnalyticsHeader';
import { AnalyticsDonutChart } from './AnalyticsDonutChart';
import { CategoryExpenseItem } from './CategoryExpenseItem';
import { EmptyState, PeriodPickerBottomSheet } from '../common';
import {
  formatYearMonthLabelID,
  getLatestYearMonth,
  summarizeTransactionMonths,
} from '../../utils';
import { useAppStore } from '../../store';

export const AnalyticsView = ({
  showHeader = false,
  onCloudPress,
  onNotificationPress,
  isBalanceHidden = false,
}) => {
  // Ambil state agregasi analitik, transaksi untuk ringkasan bulan dinamis, dan action loadAnalytics
  const { analyticsData, riwayatTransaksi = [], loadAnalytics } = useAppStore();

  const [selectedYearMonth, setSelectedYearMonth] = useState(() =>
    getLatestYearMonth(riwayatTransaksi)
  );
  const [isPeriodModalVisible, setIsPeriodModalVisible] = useState(false);

  const periodSummary = useMemo(
    () => summarizeTransactionMonths(riwayatTransaksi),
    [riwayatTransaksi]
  );

  // Sinkronisasi data analitik setiap kali bulan dipilih
  useEffect(() => {
    loadAnalytics(selectedYearMonth);
  }, [selectedYearMonth, loadAnalytics]);

  const selectedLabel = formatYearMonthLabelID(selectedYearMonth);

  const handlePeriodPress = () => {
    setIsPeriodModalVisible(true);
  };

  return (
    <>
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
          <Ionicons name="calendar-outline" size={14} color="#059669" style={{ marginRight: 6 }} />
          <Text className="font-outfit-bold text-[14px] font-bold text-slate-800 mr-1.5">
            {selectedLabel}
          </Text>
          <Ionicons name="chevron-down" size={14} color="#64748B" />
        </TouchableOpacity>

        {/* 3. Konten Analitik atau Empty State bila belum ada pengeluaran pada bulan terpilih */}
        {analyticsData.totalExpense === 0 &&
        analyticsData.categoryList.length === 0 ? (
          <EmptyState
            variant="card"
            className="mt-1 mb-4 py-10"
            icon="pie-chart-outline"
            title="Belum Ada Pengeluaran"
            description={`Belum ada catatan pengeluaran pada ${selectedLabel}.`}
          />
        ) : (
          <>
            {/* 3a. Donut Chart Card (Maksimal 4 item di chart & legend: Top 3 + Lainnya) */}
            <AnalyticsDonutChart
              chartData={analyticsData.chartData}
              totalExpense={analyticsData.totalExpense}
              categoryCount={analyticsData.categoryList.length}
              percentageChange={null}
              isBalanceHidden={isBalanceHidden}
            />

            {/* 4. Section: Rincian Kategori (Seluruh Kategori yang Memiliki Pengeluaran) */}
            <View className="mt-2 mb-2">
              <View className="flex-row items-center justify-between mb-3">
                <Text className="font-outfit-bold text-[18px] font-bold text-slate-900">
                  Rincian Kategori
                </Text>
                <Text className="font-outfit text-[12px] text-slate-400">
                  {analyticsData.categoryList.length} Kategori
                </Text>
              </View>

              {analyticsData.categoryList.map((cat) => (
                <CategoryExpenseItem
                  key={cat.id}
                  name={cat.name}
                  transactionCount={cat.transactionCount}
                  totalAmount={cat.totalAmount}
                  percentage={cat.percentage}
                  color={cat.color}
                  isBalanceHidden={isBalanceHidden}
                />
              ))}
            </View>
          </>
        )}
      </ScrollView>

      {/* Bottom Sheet Pemilih Periode Analitik */}
      <PeriodPickerBottomSheet
        visible={isPeriodModalVisible}
        title="Pilih Periode Analitik"
        subtitle="Pilih bulan transaksi yang ingin dianalisis."
        includeAllOption={false}
        selectedYearMonth={selectedYearMonth}
        monthCounts={periodSummary.monthCounts}
        totalCount={periodSummary.totalCount}
        minYear={periodSummary.minYear}
        maxYear={periodSummary.maxYear}
        onSelectPeriod={({ yearMonth }) => yearMonth && setSelectedYearMonth(yearMonth)}
        onClose={() => setIsPeriodModalVisible(false)}
      />
    </>
  );
};
