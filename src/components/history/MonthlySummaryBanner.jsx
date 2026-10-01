import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const MonthlySummaryBanner = ({
  totalExpense = 'Rp 415.000',
  totalCount = 4,
  offlineCount = 1,
}) => {
  return (
    <View className="bg-[#EDFBF5] border border-emerald-100/70 rounded-2xl p-3.5 flex-row items-center justify-between mb-3.5">
      {/* Left: Pulse Icon & Expense Amount */}
      <View className="flex-row items-center flex-1 mr-2">
        {/* Mint Rounded Icon Box */}
        <View className="w-11 h-11 rounded-xl bg-[#6EE7B7] items-center justify-center mr-3">
          <Ionicons name="trending-up" size={22} color="#006A4E" />
        </View>

        <View>
          <Text className="text-[12px] font-outfit text-slate-600 mb-0.5">
            Total Pengeluaran Bulan Ini
          </Text>
          <Text className="font-inter-bold text-[19px] font-bold text-slate-900 tracking-tight">
            {totalExpense}
          </Text>
        </View>
      </View>

      {/* Right: Transactions Count & Offline Badge */}
      <View className="items-end">
        <Text className="text-[12px] font-outfit-bold font-bold text-[#006A4E]">
          {totalCount} Transaksi
        </Text>
        <Text className="text-[11px] font-outfit text-slate-400 mt-0.5">
          {offlineCount} Offline
        </Text>
      </View>
    </View>
  );
};
