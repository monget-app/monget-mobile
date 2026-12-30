import React from 'react';
import { View, Text, TouchableOpacity, TextInput, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { getThemeColors } from '../../theme/colors';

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
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = getThemeColors(isDark);
  const brandIconColor = theme.brandAccent;
  const controlIconColor = theme.iconPrimary;

  if (isSearching) {
    return (
      <View className="bg-white dark:bg-slate-900 rounded-2xl px-4 py-2.5 min-h-[64px] border border-brand/30 dark:border-emerald-500/40 shadow-sm flex-row items-center mb-3">
        <Ionicons
          name="search-outline"
          size={18}
          color={brandIconColor}
          style={{ marginRight: 8 }}
        />
        <TextInput
          className="flex-1 text-[14px] font-outfit text-slate-800 dark:text-slate-100 py-1"
          placeholder="Cari catatan, nominal, atau kategori..."
          placeholderTextColor="#94A3B8"
          value={searchQuery}
          onChangeText={onSearchChange}
          autoFocus
          returnKeyType="search"
          clearButtonMode="while-editing"
          style={Platform.OS === 'web' ? { outlineStyle: 'none' } : undefined}
        />
        {Boolean(searchQuery) && (
          <TouchableOpacity
            onPress={() => onSearchChange && onSearchChange('')}
            accessibilityRole="button"
            accessibilityLabel="Hapus pencarian"
            hitSlop={8}
            className="mr-2"
          >
            <Ionicons name="close-circle" size={18} color="#94A3B8" />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={onCloseSearch}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Batal pencarian"
          className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700"
        >
          <Text className="text-[12px] font-outfit-medium text-slate-600 dark:text-slate-300">
            Batal
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="bg-white dark:bg-slate-900 rounded-2xl px-4 py-3 min-h-[64px] border border-slate-100 dark:border-slate-800 shadow-sm flex-row items-center justify-between mb-3">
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
              accessibilityRole="button"
              accessibilityLabel="Periode sebelumnya"
              hitSlop={10}
              className={`w-7 h-7 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 items-center justify-center mr-1.5 ${
                !canGoPrev ? 'opacity-35' : 'active:bg-slate-100 dark:active:bg-slate-700'
              }`}
            >
              <Ionicons name="chevron-back" size={13} color={brandIconColor} />
            </TouchableOpacity>
          )}

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onSelectPeriod}
            accessibilityRole="button"
            accessibilityLabel={`Pilih periode, saat ini ${period}`}
            className="flex-row items-center flex-shrink"
          >
            <Text
              className="font-outfit-bold text-[16px] font-bold text-brand dark:text-emerald-400 mr-1"
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {period}
            </Text>
            <Ionicons name="chevron-down" size={15} color={brandIconColor} />
          </TouchableOpacity>

          {canStepPeriod && (
            <TouchableOpacity
              activeOpacity={0.7}
              disabled={!canGoNext}
              onPress={onNextPeriod}
              accessibilityRole="button"
              accessibilityLabel="Periode berikutnya"
              hitSlop={10}
              className={`w-7 h-7 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 items-center justify-center ml-1.5 ${
                !canGoNext ? 'opacity-35' : 'active:bg-slate-100 dark:active:bg-slate-700'
              }`}
            >
              <Ionicons name="chevron-forward" size={13} color={brandIconColor} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Right: Search & Filter Round Buttons */}
      <View className="flex-row items-center">
        {/* Search Button */}
        <TouchableOpacity
          onPress={onSearchPress}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Cari transaksi"
          className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 items-center justify-center active:bg-slate-100 dark:active:bg-slate-700"
        >
          <Ionicons name="search-outline" size={18} color={controlIconColor} />
        </TouchableOpacity>

        {/* Filter Sliders Button with Active Badge */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onFilterPress}
          accessibilityRole="button"
          accessibilityLabel={hasActiveFilters ? 'Filter transaksi, filter aktif' : 'Filter transaksi'}
          className={`w-10 h-10 rounded-full border items-center justify-center ml-2.5 relative ${
            hasActiveFilters
              ? 'bg-emerald-50 dark:bg-emerald-950/70 border-brand/40 dark:border-emerald-600/50'
              : 'bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 active:bg-slate-100 dark:active:bg-slate-700'
          }`}
        >
          <Ionicons
            name="options-outline"
            size={18}
            color={hasActiveFilters ? brandIconColor : controlIconColor}
          />
          {hasActiveFilters && (
            <View className="w-3 h-3 rounded-full bg-brand absolute -top-0.5 -right-0.5 border-2 border-white dark:border-slate-900" />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default PeriodSelectorCard;
