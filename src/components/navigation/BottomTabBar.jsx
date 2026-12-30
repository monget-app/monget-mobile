import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Animated, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'nativewind';
import { useReduceMotion, useAdaptiveLayout } from '../../hooks';
import { colors, getThemeColors } from '../../theme/colors';

const NAV_TABS = [
  { id: 'beranda', label: 'Beranda', icon: 'home-outline', iconActive: 'home' },
  { id: 'riwayat', label: 'Riwayat', icon: 'receipt-outline', iconActive: 'receipt' },
  { id: 'analitik', label: 'Analitik', icon: 'pie-chart-outline', iconActive: 'pie-chart' },
  { id: 'profil', label: 'Profil', icon: 'person-outline', iconActive: 'person' },
];

export const BottomTabBar = ({
  activeTab = 'beranda',
  onTabChange,
  onFabPress,
}) => {
  const insets = useSafeAreaInsets();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = getThemeColors(isDark);
  const reduceMotion = useReduceMotion();
  const { contentContainerStyle } = useAdaptiveLayout();
  const [fabScale] = useState(() => new Animated.Value(1));

  const handleFabPressIn = () => {
    if (reduceMotion) return;
    Animated.timing(fabScale, {
      toValue: 0.92,
      duration: 100,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  const handleFabPressOut = () => {
    if (reduceMotion) {
      fabScale.setValue(1);
      return;
    }
    Animated.spring(fabScale, {
      toValue: 1,
      friction: 6,
      tension: 180,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  const leftTabs = NAV_TABS.slice(0, 2);
  const rightTabs = NAV_TABS.slice(2, 4);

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
          color={isActive ? theme.brandAccent : colors.textTertiary}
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
      className="bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 px-2 pt-2"
    >
      <View
        style={contentContainerStyle}
        className="w-full flex-row items-center justify-between"
      >
        {/* 2 Tab Sisi Kiri */}
        <View className="flex-1 flex-row items-center justify-around">
          {leftTabs.map(renderTab)}
        </View>

        {/* Tombol (+) Center Docked Elevated FAB */}
        <View className="items-center justify-center px-2">
          <Animated.View style={{ transform: [{ scale: fabScale }] }}>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={onFabPress}
              onPressIn={handleFabPressIn}
              onPressOut={handleFabPressOut}
              accessibilityRole="button"
              accessibilityLabel="Tambah transaksi baru"
              className="items-center justify-center -mt-7 shadow-lg border-[3px] border-white dark:border-slate-900"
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
          </Animated.View>
        </View>

        {/* 2 Tab Sisi Kanan */}
        <View className="flex-1 flex-row items-center justify-around">
          {rightTabs.map(renderTab)}
        </View>
      </View>
    </View>
  );
};

/**
 * Material 3 Navigation Rail for expanded (tablet / wide desktop) screens (>= 840dp).
 */
export const NavigationRail = ({
  activeTab = 'beranda',
  onTabChange,
  onFabPress,
}) => {
  const insets = useSafeAreaInsets();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = getThemeColors(isDark);
  const reduceMotion = useReduceMotion();
  const [fabScale] = useState(() => new Animated.Value(1));

  const handleFabPressIn = () => {
    if (reduceMotion) return;
    Animated.timing(fabScale, {
      toValue: 0.92,
      duration: 100,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  const handleFabPressOut = () => {
    if (reduceMotion) {
      fabScale.setValue(1);
      return;
    }
    Animated.spring(fabScale, {
      toValue: 1,
      friction: 6,
      tension: 180,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  return (
    <View
      style={{
        paddingTop: Math.max(insets.top, 16),
        paddingBottom: Math.max(insets.bottom, 16),
      }}
      className="w-[88px] bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 items-center"
    >
      <Animated.View style={{ transform: [{ scale: fabScale }] }} className="mb-6">
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={onFabPress}
          onPressIn={handleFabPressIn}
          onPressOut={handleFabPressOut}
          accessibilityRole="button"
          accessibilityLabel="Tambah transaksi baru"
          className="w-14 h-14 rounded-2xl items-center justify-center shadow-md"
          style={{
            backgroundColor: colors.brand,
            elevation: 6,
            shadowColor: colors.brand,
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.28,
            shadowRadius: 6,
          }}
        >
          <Ionicons name="add" size={28} color="#FFFFFF" />
        </TouchableOpacity>
      </Animated.View>

      <View className="w-full gap-y-2">
        {NAV_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              activeOpacity={0.7}
              onPress={() => onTabChange && onTabChange(tab.id)}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: isActive }}
              className="w-full min-h-[56px] items-center justify-center py-1"
            >
              <View
                className={`w-14 h-8 rounded-full items-center justify-center ${
                  isActive ? 'bg-emerald-50 dark:bg-emerald-950/70' : ''
                }`}
              >
                <Ionicons
                  name={isActive ? tab.iconActive : tab.icon}
                  size={22}
                  color={isActive ? theme.brandAccent : colors.textTertiary}
                />
              </View>
              <Text
                className={`text-[11px] font-outfit mt-1 ${
                  isActive
                    ? 'font-semibold text-emerald-800 dark:text-emerald-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};