import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

export const TargetGoalCard = ({
  title = 'DP Rumah Tangerang',
  percentage = 15,
  collectedAmount = 'Rp 15.000.000',
  targetAmount = 'Rp 100.000.000',
  onPress,
  className = '',
}) => {
  const normalizedProgress = Math.min(100, Math.max(0, percentage));

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Goal ${title}, terkumpul ${collectedAmount} dari ${targetAmount}, ${percentage} persen`}
      className={`bg-white dark:bg-slate-900 rounded-[20px] p-4 border border-slate-200/90 dark:border-slate-800 shadow-sm mb-3 active:bg-slate-50 dark:active:bg-slate-800 ${className}`}
    >
      {/* Top Header Row */}
      <View className="flex-row items-center justify-between mb-2">
        <Text
          numberOfLines={1}
          className="font-outfit-bold text-[16px] font-bold text-slate-900 dark:text-slate-50 flex-1 mr-2"
        >
          {title}
        </Text>

        {/* Percentage Badge */}
        <View className="bg-emerald-50 px-2.5 py-0.5 rounded-lg items-center justify-center">
          <Text className="font-outfit-semibold text-brand font-semibold text-[12px]">
            {percentage}%
          </Text>
        </View>
      </View>

      {/* Progress Bar Track */}
      <View className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden my-1">
        <View
          className="h-full rounded-full bg-brand"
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
    </TouchableOpacity>
  );
};
