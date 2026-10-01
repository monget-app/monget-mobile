import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const InsightBanner = ({
  title = 'Hemat Luar Biasa!',
  subtitle = 'Kamu memakai 58% dari limit bulanan.',
  onPress,
}) => {
  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      className="bg-[#EEF4FF] border border-blue-100/60 rounded-2xl p-3.5 flex-row items-center justify-between mb-4 shadow-2xs"
    >
      {/* Left Icon and Texts */}
      <View className="flex-row items-center flex-1 mr-2">
        <View className="w-10 h-10 rounded-xl bg-white items-center justify-center mr-3 shadow-xs border border-blue-100/40">
          <Ionicons name="bulb-outline" size={20} color="#059669" />
        </View>

        <View className="flex-1">
          <Text className="font-outfit-bold text-[14px] font-bold text-slate-900">
            {title}
          </Text>
          <Text className="text-[12px] font-outfit text-slate-600 mt-0.5">
            {subtitle}
          </Text>
        </View>
      </View>

      {/* Right Chevron */}
      <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
    </TouchableOpacity>
  );
};
