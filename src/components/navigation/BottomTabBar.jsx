import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';

export const BottomTabBar = ({
  activeTab = 'beranda',
  onTabChange,
  onFabPress,
}) => {
  const insets = useSafeAreaInsets();

  const leftTabs = [
    { id: 'beranda', label: 'Beranda', icon: 'home-outline', iconActive: 'home' },
    { id: 'riwayat', label: 'Riwayat', icon: 'receipt-outline', iconActive: 'receipt' },
  ];

  const rightTabs = [
    { id: 'analitik', label: 'Analitik', icon: 'pie-chart-outline', iconActive: 'pie-chart' },
    { id: 'profil', label: 'Profil', icon: 'person-outline', iconActive: 'person' },
  ];

  const renderTab = (tab) => {
    const isActive = activeTab === tab.id;
    return (
      <TouchableOpacity
        key={tab.id}
        activeOpacity={0.7}
        onPress={() => onTabChange && onTabChange(tab.id)}
        accessibilityRole="tab"
        accessibilityLabel={tab.label}
        accessibilityState={{ selected: isActive }}
        className="flex-1 items-center justify-center py-1 min-h-[48px]"
      >
        <Ionicons
          name={isActive ? tab.iconActive : tab.icon}
          size={22}
          color={isActive ? colors.brand : '#94A3B8'}
        />
        <Text
          className={`text-[11px] font-outfit mt-1 ${
            isActive ? 'font-semibold text-emerald-800 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'
          }`}
        >
          {tab.label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View
      style={{ paddingBottom: Math.max(insets.bottom, 10) }}
      className="bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 px-2 pt-2 flex-row items-center justify-between"
    >
      {/* 2 Tab Sisi Kiri */}
      <View className="flex-1 flex-row items-center justify-around">
        {leftTabs.map(renderTab)}
      </View>

      {/* Tombol (+) Center Docked Elevated FAB */}
      <View className="items-center justify-center px-2">
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onFabPress}
          accessibilityRole="button"
          accessibilityLabel="Tambah transaksi baru"
          className="items-center justify-center -mt-7 shadow-lg active:scale-95 border-[3px] border-white"
          style={{
            width: 52,
            height: 52,
            borderRadius: 26,
            backgroundColor: colors.brand,
            elevation: 8,
            shadowColor: colors.brand,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.35,
            shadowRadius: 8,
          }}
        >
          <Ionicons name="add" size={30} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* 2 Tab Sisi Kanan */}
      <View className="flex-1 flex-row items-center justify-around">
        {rightTabs.map(renderTab)}
      </View>
    </View>
  );
};