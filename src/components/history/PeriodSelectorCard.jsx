import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const PeriodSelectorCard = ({
  period = 'September 2026',
  onSelectPeriod,
  onSearchPress,
  onFilterPress,
}) => {
  return (
    <View className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex-row items-center justify-between mb-3">
      {/* Left: Active Period Dropdown */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onSelectPeriod}
        className="flex-col justify-center"
      >
        <Text className="text-[11px] font-outfit-medium text-slate-400 mb-0.5">
          Periode Aktif
        </Text>
        <View className="flex-row items-center">
          <Text className="font-outfit-bold text-[17px] font-bold text-[#006A4E] mr-1.5">
            {period}
          </Text>
          <Ionicons name="chevron-down" size={16} color="#006A4E" />
        </View>
      </TouchableOpacity>

      {/* Right: Search & Filter Round Buttons */}
      <View className="flex-row items-center">
        {/* Search Button */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onSearchPress}
          className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100 items-center justify-center active:bg-slate-100"
        >
          <Ionicons name="search-outline" size={18} color="#1E293B" />
        </TouchableOpacity>

        {/* Filter Sliders Button */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onFilterPress}
          className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100 items-center justify-center ml-2.5 active:bg-slate-100"
        >
          <Ionicons name="options-outline" size={18} color="#1E293B" />
        </TouchableOpacity>
      </View>
    </View>
  );
};
