import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { formatRupiah } from '../../utils';
import { colors, getThemeColors } from '../../theme/colors';

export const AnalyticsDonutChart = ({
  chartData = [],
  totalExpense = 0,
  categoryCount = 0,
  percentageChange = null,
  isBalanceHidden = false,
}) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = getThemeColors(isDark);
  // Donut chart math for SVG
  const radius = 56;
  const strokeWidth = 24;
  const circumference = 2 * Math.PI * radius; // ~351.858

  const numericExpense =
    typeof totalExpense === 'number'
      ? totalExpense
      : parseInt(String(totalExpense).replace(/[^0-9]/g, ''), 10) || 0;

  // Hitung offset kumulatif secara terstruktur sebelum JSX di-render
  const segmentsWithOffsets = [];
  let runningOffset = 0;

  if (numericExpense > 0 && chartData.length > 0) {
    for (let i = 0; i < chartData.length; i++) {
      const item = chartData[i];
      // Proporsi berbasis nominal aktual terhadap total pengeluaran
      const proportion =
        numericExpense > 0 ? (item.totalAmount || 0) / numericExpense : 0;
      const segLen = proportion * circumference;

      segmentsWithOffsets.push({
        id: item.id,
        color: item.color,
        segLen,
        offset: -runningOffset,
      });
      runningOffset += segLen;
    }
  }

  // Cek apakah percentageChange valid untuk ditampilkan
  const numericChange = parseFloat(percentageChange);
  const showBadge =
    percentageChange !== null &&
    percentageChange !== undefined &&
    !isNaN(numericChange) &&
    isFinite(numericChange);
  const isPositiveChange = numericChange > 0;

  return (
    <View className="bg-white dark:bg-slate-900 rounded-[28px] p-5 border border-slate-100 dark:border-slate-800 shadow-sm mb-4">
      {/* 1. Card Top Bar: Label & Trend Badge (hanya muncul jika data valid) */}
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-[11px] font-outfit-bold font-bold text-slate-400 tracking-wider uppercase">
          Statistik Pengeluaran
        </Text>
        {showBadge && (
          <View
            className={`border px-2.5 py-1 rounded-full flex-row items-center ${
              isPositiveChange
                ? 'bg-rose-50/80 border-rose-100'
                : 'bg-emerald-50/80 border-emerald-100'
            }`}
          >
            <Ionicons
              name={isPositiveChange ? 'trending-up' : 'trending-down'}
              size={13}
              color={isPositiveChange ? colors.dangerDark : colors.primary}
            />
            <Text
              className={`text-[11px] font-numeric-semibold font-semibold tabular-nums ml-1 ${
                isPositiveChange ? 'text-rose-600' : 'text-primary'
              }`}
            >
              {percentageChange}
            </Text>
          </View>
        )}
      </View>

      {/* 2. Donut Chart in Center */}
      <View className="items-center justify-center py-2">
        <Svg width={180} height={180} viewBox="0 0 180 180">
          <G transform="rotate(-90 90 90)">
            {/* Background empty track */}
            <Circle
              cx="90"
              cy="90"
              r={radius}
              stroke={theme.chartTrack}
              strokeWidth={strokeWidth}
              fill="none"
            />

            {/* Colored Segments */}
            {segmentsWithOffsets.map((seg) => (
              <Circle
                key={seg.id}
                cx="90"
                cy="90"
                r={radius}
                stroke={seg.color}
                strokeWidth={strokeWidth}
                fill="none"
                strokeDasharray={`${seg.segLen} ${circumference - seg.segLen}`}
                strokeDashoffset={seg.offset}
                strokeLinecap="butt"
              />
            ))}
          </G>
        </Svg>
      </View>

      {/* 3. Total Expense & Subtext */}
      <View className="items-center mt-3">
        <Text className="text-xs font-outfit text-slate-400 mb-0.5">
          Total Pengeluaran
        </Text>
        <Text className="font-numeric-bold text-[30px] font-bold tabular-nums text-slate-900 dark:text-slate-50 tracking-tight">
          {isBalanceHidden ? 'Rp ••••••' : formatRupiah(numericExpense)}
        </Text>
        <Text className="text-[12px] font-outfit-semibold font-semibold text-primary dark:text-emerald-400 mt-0.5">
          Tersebar di {categoryCount} Kategori
        </Text>
      </View>

      {/* 4. Legend Pills at Bottom (Maksimal 4 item: Top 3 + Lainnya) */}
      {chartData.length > 0 && (
        <View className="bg-slate-50/80 dark:bg-slate-800 rounded-2xl py-2.5 px-3 flex-row items-center justify-around mt-4">
          {chartData.map((item) => (
            <View key={item.id} className="flex-row items-center px-1 flex-1 justify-center max-w-[25%]">
              <View
                style={{ backgroundColor: item.color }}
                className="w-2.5 h-2.5 rounded-full mr-1.5 flex-shrink-0"
              />
              <Text
                className="text-[11.5px] font-outfit-medium text-slate-700 dark:text-slate-200"
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {item.name}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};
