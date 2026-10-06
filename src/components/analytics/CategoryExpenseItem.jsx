import React from 'react';
import { View, Text } from 'react-native';

export const CategoryExpenseItem = ({
  title = 'Transportasi',
  portion = '60%',
  amount = 'Rp 250.000',
  barColor = '#A855F7',
  percentage = 60,
}) => {
  return (
    <View className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm mb-3">
      {/* Top Details Row */}
      <View className="flex-row items-center justify-between">
        <View className="flex-1 mr-2">
          <Text className="font-outfit-bold text-[15px] font-bold text-slate-900">
            {title}
          </Text>
          <Text
            style={{ color: barColor }}
            className="text-xs font-outfit-semibold font-semibold mt-0.5"
          >
            {portion} porsi
          </Text>
        </View>

        {/* Amount */}
        <Text className="font-inter-bold text-[15px] font-bold text-slate-900">
          {amount}
        </Text>
      </View>

      {/* Progress Bar Track & Fill */}
      <View className="h-1.5 bg-slate-100 rounded-full mt-3 overflow-hidden">
        <View
          style={{ width: `${Math.min(100, Math.max(0, percentage))}%`, backgroundColor: barColor }}
          className="h-full rounded-full"
        />
      </View>
    </View>
  );
};
