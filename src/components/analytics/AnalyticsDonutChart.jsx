import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';

export const AnalyticsDonutChart = ({
  totalExpense = 'Rp 415.000',
  percentageChange = '-8.4%',
  categoryCount = 3,
}) => {
  // Donut chart math for SVG
  const radius = 56;
  const strokeWidth = 24;
  const circumference = 2 * Math.PI * radius; // ~351.858

  // Proportions: 60% Purple, 29% Blue, 11% Orange
  const pTransport = 0.60;
  const pHiburan = 0.29;
  const pKuliner = 0.11;

  const lenTransport = pTransport * circumference;
  const lenHiburan = pHiburan * circumference;
  const lenKuliner = pKuliner * circumference;

  const offsetTransport = 0;
  const offsetHiburan = -lenTransport;
  const offsetKuliner = -(lenTransport + lenHiburan);

  return (
    <View className="bg-white rounded-[28px] p-5 border border-slate-100 shadow-sm mb-4">
      {/* 1. Card Top Bar: Label & -8.4% Trend Badge */}
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-[11px] font-outfit-bold font-bold text-slate-400 tracking-wider uppercase">
          Statistik Pengeluaran
        </Text>
        <View className="bg-emerald-50/80 border border-emerald-100 px-2.5 py-1 rounded-full flex-row items-center">
          <Ionicons name="trending-down" size={13} color="#059669" />
          <Text className="text-[11px] font-inter-semibold font-semibold text-[#059669] ml-1">
            {percentageChange}
          </Text>
        </View>
      </View>

      {/* 2. Donut Chart in Center */}
      <View className="items-center justify-center py-2">
        <Svg width={180} height={180} viewBox="0 0 180 180">
          <G transform="rotate(-90 90 90)">
            {/* Segment 1: Transport (Purple - 60%) */}
            <Circle
              cx="90"
              cy="90"
              r={radius}
              stroke="#A855F7"
              strokeWidth={strokeWidth}
              fill="none"
              strokeDasharray={`${lenTransport} ${circumference - lenTransport}`}
              strokeDashoffset={offsetTransport}
              strokeLinecap="butt"
            />
            {/* Segment 2: Hiburan (Blue - 29%) */}
            <Circle
              cx="90"
              cy="90"
              r={radius}
              stroke="#3B82F6"
              strokeWidth={strokeWidth}
              fill="none"
              strokeDasharray={`${lenHiburan} ${circumference - lenHiburan}`}
              strokeDashoffset={offsetHiburan}
              strokeLinecap="butt"
            />
            {/* Segment 3: Kuliner (Orange - 11%) */}
            <Circle
              cx="90"
              cy="90"
              r={radius}
              stroke="#F97316"
              strokeWidth={strokeWidth}
              fill="none"
              strokeDasharray={`${lenKuliner} ${circumference - lenKuliner}`}
              strokeDashoffset={offsetKuliner}
              strokeLinecap="butt"
            />
          </G>
        </Svg>
      </View>

      {/* 3. Total Expense & Subtext */}
      <View className="items-center mt-3">
        <Text className="text-xs font-outfit text-slate-400 mb-0.5">
          Total Pengeluaran Bulan Ini
        </Text>
        <Text className="font-inter-bold text-[30px] font-bold text-slate-900 tracking-tight">
          {totalExpense}
        </Text>
        <Text className="text-[12px] font-outfit-semibold font-semibold text-[#00A854] mt-0.5">
          Tersebar di {categoryCount} Kategori
        </Text>
      </View>

      {/* 4. Legend Pills at Bottom */}
      <View className="bg-slate-50/80 rounded-full py-2.5 px-4 flex-row items-center justify-around mt-4">
        {/* Purple: Transport */}
        <View className="flex-row items-center">
          <View className="w-2.5 h-2.5 rounded-full bg-[#A855F7] mr-1.5" />
          <Text className="text-[11px] font-outfit-medium text-slate-600">
            Transp.
          </Text>
        </View>

        {/* Blue: Hiburan */}
        <View className="flex-row items-center">
          <View className="w-2.5 h-2.5 rounded-full bg-[#3B82F6] mr-1.5" />
          <Text className="text-[11px] font-outfit-medium text-slate-600">
            Hiburan
          </Text>
        </View>

        {/* Orange: Kuliner */}
        <View className="flex-row items-center">
          <View className="w-2.5 h-2.5 rounded-full bg-[#F97316] mr-1.5" />
          <Text className="text-[11px] font-outfit-medium text-slate-600">
            Kuliner
          </Text>
        </View>
      </View>
    </View>
  );
};
