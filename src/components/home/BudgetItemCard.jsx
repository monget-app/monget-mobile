import React from 'react';
import { View, Text } from 'react-native';

export const BudgetItemCard = ({
  icon = '🍔',
  title = 'Makan',
  amount = 'Rp 1.150.000',
  progress = 70, // 0 - 100
  className = '',
}) => {
  const normalizedProgress = Math.min(100, Math.max(0, progress));

  return (
    <View
      className={`bg-white rounded-[20px] p-4 border border-slate-200/90 shadow-sm mb-3 ${className}`}
    >
      {/* Top Header Row */}
      <View className="flex-row items-center justify-between mb-2.5">
        <View className="flex-row items-center">
          <Text className="text-[20px] mr-2.5">{icon}</Text>
          <Text className="font-outfit-bold text-[16px] font-bold text-slate-900">
            {title}
          </Text>
        </View>
        <Text className="font-inter-bold text-[16px] font-bold text-slate-900">
          {amount}
        </Text>
      </View>

      {/* Progress Bar Track */}
      <View className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
        <View
          className="h-full rounded-full bg-emerald-600"
          style={{ width: `${normalizedProgress}%` }}
        />
      </View>
    </View>
  );
};
