import React from 'react';
import { View, Text } from 'react-native';

export const TargetGoalCard = ({
  icon = '🏠',
  title = 'DP Rumah Tangerang',
  percentage = 15,
  collectedAmount = 'Rp 15.000.000',
  targetAmount = 'Rp 100.000.000',
  className = '',
}) => {
  const normalizedProgress = Math.min(100, Math.max(0, percentage));

  return (
    <View
      className={`bg-white rounded-[20px] p-4 border border-slate-200/90 shadow-sm mb-3 ${className}`}
    >
      {/* Top Header Row */}
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center flex-1 mr-2">
          <Text className="text-[20px] mr-2.5">{icon}</Text>
          <Text
            numberOfLines={1}
            className="font-outfit-bold text-[16px] font-bold text-slate-900 flex-1"
          >
            {title}
          </Text>
        </View>

        {/* Percentage Badge */}
        <View className="bg-emerald-50 px-2.5 py-0.5 rounded-lg items-center justify-center">
          <Text className="font-outfit-semibold text-emerald-600 font-semibold text-[12px]">
            {percentage}%
          </Text>
        </View>
      </View>

      {/* Progress Bar Track */}
      <View className="w-full h-2 rounded-full bg-slate-100 overflow-hidden my-1">
        <View
          className="h-full rounded-full bg-emerald-600"
          style={{ width: `${normalizedProgress}%` }}
        />
      </View>

      {/* Sub-stats Row */}
      <View className="flex-row items-center justify-between mt-1">
        <Text className="font-outfit text-[12px] text-slate-500">
          Terkumpul {collectedAmount}
        </Text>
        <Text className="font-outfit text-[12px] text-slate-500">
          Target {targetAmount}
        </Text>
      </View>
    </View>
  );
};
