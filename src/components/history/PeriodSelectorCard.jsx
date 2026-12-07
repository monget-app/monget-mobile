import React from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const PeriodSelectorCard = ({
  period = 'Oktober 2026',
  canStepPeriod = false,
  canGoPrev = true,
  canGoNext = true,
  onPrevPeriod,
  onNextPeriod,
  onSelectPeriod,
  onSearchPress,
  onFilterPress,
  isSearching = false,
  searchQuery = '',
  onSearchChange,
  onCloseSearch,
  hasActiveFilters = false,
}) => {
  if (isSearching) {
    return (
      <View className="bg-white rounded-2xl px-4 py-2.5 min-h-[64px] border border-[#006A4E]/30 shadow-sm flex-row items-center mb-3">
        <Ionicons
          name="search-outline"
          size={18}
          color="#006A4E"
          style={{ marginRight: 8 }}
        />
        <TextInput
          className="flex-1 text-[14px] font-outfit text-slate-800 py-1"
          placeholder="Cari catatan, nominal, atau kategori..."
          placeholderTextColor="#94A3B8"
          value={searchQuery}
          onChangeText={onSearchChange}
          autoFocus
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        {Boolean(searchQuery) && (
          <TouchableOpacity
            onPress={() => onSearchChange && onSearchChange('')}
            hitSlop={8}
            className="mr-2"
          >
            <Ionicons name="close-circle" size={18} color="#94A3B8" />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={onCloseSearch}
          activeOpacity={0.7}
          className="px-2.5 py-1.5 rounded-lg bg-slate-100 active:bg-slate-200"
        >
          <Text className="text-[12px] font-outfit-medium text-slate-600">
            Batal
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="bg-white rounded-2xl px-4 py-3 min-h-[64px] border border-slate-100 shadow-sm flex-row items-center justify-between mb-3">
      {/* Left: Active Period Dropdown + Quick Stepper (< Desember 2026 > / < 27 Nov – 26 Des >) */}
      <View className="flex-col justify-center flex-1 mr-2">
        <Text className="text-[11px] font-outfit-medium text-slate-400 mb-0.5">
          Periode Aktif
        </Text>
        <View className="flex-row items-center">
          {canStepPeriod && (
            <TouchableOpacity
              activeOpacity={0.7}
              disabled={!canGoPrev}
              onPress={onPrevPeriod}
              hitSlop={6}
              className={`w-6 h-6 rounded-full bg-slate-50 border border-slate-200/80 items-center justify-center mr-1.5 ${
                !canGoPrev ? 'opacity-35' : 'active:bg-slate-100'
              }`}
            >
              <Ionicons name="chevron-back" size={13} color="#006A4E" />
            </TouchableOpacity>
          )}

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onSelectPeriod}
            className="flex-row items-center flex-shrink"
          >
            <Text
              className="font-outfit-bold text-[16px] font-bold text-[#006A4E] mr-1"
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {period}
            </Text>
            <Ionicons name="chevron-down" size={15} color="#006A4E" />
          </TouchableOpacity>

          {canStepPeriod && (
            <TouchableOpacity
              activeOpacity={0.7}
              disabled={!canGoNext}
              onPress={onNextPeriod}
              hitSlop={6}
              className={`w-6 h-6 rounded-full bg-slate-50 border border-slate-200/80 items-center justify-center ml-1.5 ${
                !canGoNext ? 'opacity-35' : 'active:bg-slate-100'
              }`}
            >
              <Ionicons name="chevron-forward" size={13} color="#006A4E" />
            </TouchableOpacity>
          )}
        </View>
      </View>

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

        {/* Filter Sliders Button with Active Badge */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onFilterPress}
          className={`w-10 h-10 rounded-full border items-center justify-center ml-2.5 relative ${
            hasActiveFilters
              ? 'bg-[#E8F5E9] border-[#006A4E]/40'
              : 'bg-slate-50 border-slate-100 active:bg-slate-100'
          }`}
        >
          <Ionicons
            name="options-outline"
            size={18}
            color={hasActiveFilters ? '#006A4E' : '#1E293B'}
          />
          {hasActiveFilters && (
            <View className="w-3 h-3 rounded-full bg-[#006A4E] absolute -top-0.5 -right-0.5 border-2 border-white" />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default PeriodSelectorCard;
