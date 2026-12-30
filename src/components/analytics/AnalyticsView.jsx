import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { AnalyticsHeader } from './AnalyticsHeader';
import { AnalyticsDonutChart } from './AnalyticsDonutChart';
import { CategoryExpenseItem } from './CategoryExpenseItem';
import { EmptyState, PeriodPickerBottomSheet } from '../common';
import {
  formatPeriodLabel,
  getLatestYearMonth,
  getPeriodRangeByYearMonth,
  normalizeCycleStartDay,
  shiftYearMonth,
  summarizeTransactionMonths,
} from '../../utils';
import { useAppStore } from '../../store';
import { useShallow } from 'zustand/react/shallow';
import { useAdaptiveLayout } from '../../hooks';
import { getThemeColors } from '../../theme/colors';

export const AnalyticsView = ({
  showHeader = false,
  onCloudPress,
  onNotificationPress,
  isBalanceHidden = false,
  onAddTransaction,
}) => {
  // Ambil state agregasi analitik, preferensi siklus, transaksi, dan action loadAnalytics
  const {
    analyticsData,
    riwayatTransaksi = [],
    preferences,
    loadAnalytics,
  } = useAppStore(
    useShallow((state) => ({
      analyticsData: state.analyticsData,
      riwayatTransaksi: state.riwayatTransaksi,
      preferences: state.preferences,
      loadAnalytics: state.loadAnalytics,
    }))
  );

  const { contentContainerStyle: adaptiveContainerStyle } = useAdaptiveLayout();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = getThemeColors(isDark);
  const stepperIconColor = theme.iconSecondary;
  const cycleStartDay = normalizeCycleStartDay(preferences?.cycleStartDay);

  const [selectedYearMonth, setSelectedYearMonth] = useState(() =>
    getLatestYearMonth(riwayatTransaksi, cycleStartDay)
  );
  const [isPeriodModalVisible, setIsPeriodModalVisible] = useState(false);

  const periodSummary = useMemo(
    () => summarizeTransactionMonths(riwayatTransaksi, cycleStartDay),
    [riwayatTransaksi, cycleStartDay]
  );

  // Sinkronisasi data analitik setiap kali bulan atau tanggal siklus berubah
  useEffect(() => {
    loadAnalytics(selectedYearMonth);
  }, [selectedYearMonth, cycleStartDay, loadAnalytics]);

  const activeRange = getPeriodRangeByYearMonth(selectedYearMonth, cycleStartDay);
  const selectedLabel = formatPeriodLabel(activeRange);

  const prevYM = shiftYearMonth(selectedYearMonth, -1);
  const nextYM = shiftYearMonth(selectedYearMonth, 1);
  const canGoPrev =
    parseInt(prevYM.slice(0, 4), 10) >= periodSummary.minYear;
  const canGoNext =
    parseInt(nextYM.slice(0, 4), 10) <= periodSummary.maxYear;

  const handlePeriodPress = () => {
    setIsPeriodModalVisible(true);
  };

  return (
    <>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          {
            paddingHorizontal: 20,
            paddingTop: showHeader ? 8 : 12,
            paddingBottom: 96,
          },
          adaptiveContainerStyle,
        ]}
      >
        {/* 1. Header with Pie Chart Icon & Cloud Status (Optional) */}
        {showHeader && (
          <AnalyticsHeader
            onCloudPress={onCloudPress}
            onNotificationPress={onNotificationPress}
          />
        )}

        {/* 2. Floating Centered Period Stepper & Picker (< Desember 2026 > / < 27 Nov – 26 Des >) */}
        <View className="flex-row items-center justify-center self-center my-3 gap-x-2">
          <TouchableOpacity
            activeOpacity={0.7}
            disabled={!canGoPrev}
            onPress={() => canGoPrev && setSelectedYearMonth(prevYM)}
            accessibilityRole="button"
            accessibilityLabel="Periode sebelumnya"
            hitSlop={8}
            className={`w-8 h-8 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 shadow-xs items-center justify-center ${
              !canGoPrev ? 'opacity-35' : 'active:bg-slate-50 dark:active:bg-slate-800'
            }`}
          >
            <Ionicons name="chevron-back" size={15} color={stepperIconColor} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handlePeriodPress}
            className="bg-white dark:bg-slate-900 rounded-full px-4 py-1.5 border border-slate-200/80 dark:border-slate-700 shadow-xs flex-row items-center active:bg-slate-50 dark:active:bg-slate-800"
          >
            <Ionicons
              name="calendar-outline"
              size={14}
              color={theme.primaryAccent}
              style={{ marginRight: 6 }}
            />
            <Text className="font-outfit-bold text-[14px] font-bold text-slate-800 dark:text-slate-100 mr-1.5">
              {selectedLabel}
            </Text>
            <Ionicons name="chevron-down" size={14} color={theme.iconMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            disabled={!canGoNext}
            onPress={() => canGoNext && setSelectedYearMonth(nextYM)}
            accessibilityRole="button"
            accessibilityLabel="Periode berikutnya"
            hitSlop={8}
            className={`w-8 h-8 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 shadow-xs items-center justify-center ${
              !canGoNext ? 'opacity-35' : 'active:bg-slate-50 dark:active:bg-slate-800'
            }`}
          >
            <Ionicons name="chevron-forward" size={15} color={stepperIconColor} />
          </TouchableOpacity>
        </View>

        {/* 3. Konten Analitik atau Empty State bila belum ada pengeluaran pada periode terpilih */}
        {analyticsData.totalExpense === 0 &&
        analyticsData.categoryList.length === 0 ? (
          <EmptyState
            variant="card"
            className="mt-1 mb-4 py-10"
            icon="pie-chart-outline"
            title="Belum Ada Pengeluaran"
            description={`Belum ada catatan pengeluaran pada ${selectedLabel}.`}
            actionLabel={onAddTransaction ? 'Catat Pengeluaran' : undefined}
            actionIcon="add-circle"
            onActionPress={onAddTransaction}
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
                <Text className="font-outfit-bold text-[18px] font-bold text-slate-900 dark:text-slate-50">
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
        subtitle={
          cycleStartDay > 1
            ? 'Pilih siklus transaksi yang ingin dianalisis.'
            : 'Pilih bulan transaksi yang ingin dianalisis.'
        }
        includeAllOption={false}
        cycleStartDay={cycleStartDay}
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
