import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const SavingsTargetBanner = ({
  title = 'Target Tabungan Sisa',
  subtitle = 'Rp 1.585.000 dialihkan ke tabungan...',
  onPress,
}) => {
  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      className="bg-white rounded-2xl p-3.5 border border-slate-100 shadow-sm flex-row items-center mb-6"
    >
      {/* Left Jar / Savings Thumbnail */}
      <View className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100/80 items-center justify-center mr-3">
        <Ionicons name="wallet" size={24} color="#D97706" />
      </View>

      {/* Right Content */}
      <View className="flex-1">
        <Text className="font-outfit-bold text-[14px] font-bold text-slate-900 mb-0.5">
          {title}
        </Text>
        <Text className="text-[12px] font-outfit text-slate-500 leading-snug" numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
    </TouchableOpacity>
  );
};
