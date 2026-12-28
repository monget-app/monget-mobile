import React, { useState } from 'react';
import { View, Text, Switch, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useAppStore } from '../../store';
import { normalizeCycleStartDay } from '../../utils';
import { colors } from '../../theme/colors';
import { CycleStartBottomSheet } from './CycleStartBottomSheet';

const THEME_OPTIONS = [
  { key: 'system', label: 'Sistem' },
  { key: 'light', label: 'Terang' },
  { key: 'dark', label: 'Gelap' },
];

export const PreferencesSettingsCard = () => {
  const { preferences, togglePreference, setThemeMode } = useAppStore();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [isCycleSheetVisible, setIsCycleSheetVisible] = useState(false);

  const cycleStartDay = normalizeCycleStartDay(preferences?.cycleStartDay);
  const themeMode = preferences?.themeMode || 'system';
  const iconColor = isDark ? '#34D399' : colors.brand;

  return (
    <View className="mb-5">
      {/* Section Header */}
      <Text className="text-[11px] font-outfit-bold font-bold text-slate-400 tracking-wider uppercase mb-2 px-1">
        Preferensi & Privasi
      </Text>

      {/* Card Wrapper: 2 Toggle di atas, 2 Pil Pengaturan di bawah */}
      <View className="bg-white dark:bg-slate-900 rounded-[24px] px-4 py-1.5 border border-slate-100 dark:border-slate-800 shadow-sm">
        {/* Item 1: Sembunyikan Saldo Saat Dibuka */}
        <View className="flex-row items-center justify-between py-3.5 border-b border-slate-100 dark:border-slate-800">
          <View className="flex-row items-center flex-1 mr-2">
            <View className="w-11 h-11 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/60 items-center justify-center mr-3">
              <Ionicons name="eye-off-outline" size={21} color={iconColor} />
            </View>
            <View className="flex-1">
              <Text className="font-outfit-bold text-[14px] font-bold text-slate-900 dark:text-slate-50">
                Sembunyikan Saldo Saat Dibuka
              </Text>
              <Text className="text-xs font-outfit text-slate-400 mt-0.5">
                Sensor nominal saldo utama dari intipan sekitar
              </Text>
            </View>
          </View>

          <Switch
            value={Boolean(preferences?.hideBalanceOnLaunch)}
            onValueChange={() => togglePreference('hideBalanceOnLaunch')}
            accessibilityLabel="Sembunyikan saldo saat aplikasi dibuka"
            trackColor={{ false: isDark ? '#334155' : '#E2E8F0', true: colors.brand }}
            thumbColor="#FFFFFF"
          />
        </View>

        {/* Item 2: Pengingat Malam Hari */}
        <View className="flex-row items-center justify-between py-3.5 border-b border-slate-100 dark:border-slate-800">
          <View className="flex-row items-center flex-1 mr-2">
            <View className="w-11 h-11 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/60 items-center justify-center mr-3">
              <Ionicons name="moon-outline" size={21} color={iconColor} />
            </View>
            <View className="flex-1">
              <Text className="font-outfit-bold text-[14px] font-bold text-slate-900 dark:text-slate-50">
                Pengingat Malam Hari
              </Text>
              <Text className="text-xs font-outfit text-slate-400 mt-0.5">
                Setiap pukul 20:00 WIB
              </Text>
            </View>
          </View>

          <Switch
            value={Boolean(preferences?.nightReminder)}
            onValueChange={() => togglePreference('nightReminder')}
            accessibilityLabel="Aktifkan pengingat malam hari pukul 20.00 WIB"
            trackColor={{ false: isDark ? '#334155' : '#E2E8F0', true: colors.brand }}
            thumbColor="#FFFFFF"
          />
        </View>

        {/* Item 3: Tema Tampilan (Sistem / Terang / Gelap) */}
        <View className="flex-row items-center justify-between py-3.5 border-b border-slate-100 dark:border-slate-800">
          <View className="flex-row items-center flex-1 mr-2">
            <View className="w-11 h-11 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/60 items-center justify-center mr-3">
              <Ionicons
                name={isDark ? 'contrast-outline' : 'sunny-outline'}
                size={21}
                color={iconColor}
              />
            </View>
            <View className="flex-1">
              <Text className="font-outfit-bold text-[14px] font-bold text-slate-900 dark:text-slate-50">
                Tema Tampilan
              </Text>
              <Text className="text-xs font-outfit text-slate-400 mt-0.5">
                {themeMode === 'system'
                  ? 'Mengikuti pengaturan perangkat'
                  : themeMode === 'dark'
                  ? 'Mode gelap aktif'
                  : 'Mode terang aktif'}
              </Text>
            </View>
          </View>
        </View>
        <View className="flex-row bg-slate-100 dark:bg-slate-800 rounded-xl p-1 mb-3.5">
          {THEME_OPTIONS.map((opt) => {
            const isSelected = themeMode === opt.key;
            return (
              <TouchableOpacity
                key={opt.key}
                activeOpacity={0.75}
                onPress={() => setThemeMode(opt.key)}
                accessibilityRole="button"
                accessibilityLabel={`Pilih tema ${opt.label}`}
                accessibilityState={{ selected: isSelected }}
                className={`flex-1 py-2 rounded-lg items-center justify-center ${
                  isSelected
                    ? 'bg-white dark:bg-slate-900 shadow-xs'
                    : 'bg-transparent'
                }`}
              >
                <Text
                  className={`font-outfit-bold text-[12px] font-bold ${
                    isSelected
                      ? 'text-brand dark:text-emerald-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Item 4: Mata Uang Utama */}
        <View className="flex-row items-center justify-between py-3.5 border-b border-slate-100 dark:border-slate-800">
          <View className="flex-row items-center flex-1 mr-2">
            <View className="w-11 h-11 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/60 items-center justify-center mr-3">
              <Ionicons name="cash-outline" size={21} color={iconColor} />
            </View>
            <View className="flex-1">
              <Text className="font-outfit-bold text-[14px] font-bold text-slate-900 dark:text-slate-50">
                Mata Uang Utama
              </Text>
              <Text className="text-xs font-outfit text-slate-400 mt-0.5">
                Indonesian Rupiah (IDR - Rp)
              </Text>
            </View>
          </View>

          <View className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-800">
            <Text className="font-outfit-bold text-[13px] font-bold text-brand dark:text-emerald-300">
              Rp
            </Text>
          </View>
        </View>

        {/* Item 4: Siklus Bulanan (Interaktif buka Bottom Sheet pilih tanggal 1..31) */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setIsCycleSheetVisible(true)}
          accessibilityRole="button"
          accessibilityLabel={`Siklus bulanan, saat ini mulai tanggal ${cycleStartDay}`}
          className="flex-row items-center justify-between py-3.5"
        >
          <View className="flex-row items-center flex-1 mr-2">
            <View className="w-11 h-11 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/60 items-center justify-center mr-3">
              <Ionicons name="calendar-outline" size={21} color={iconColor} />
            </View>
            <View className="flex-1">
              <Text className="font-outfit-bold text-[14px] font-bold text-slate-900 dark:text-slate-50">
                Siklus Bulanan
              </Text>
              <Text className="text-xs font-outfit text-slate-400 mt-0.5" numberOfLines={1}>
                Awal periode pencatatan
              </Text>
            </View>
          </View>

          <View className="flex-row items-center">
            <View className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-800">
              <Text className="font-inter-bold text-[13px] font-bold text-brand dark:text-emerald-300">
                Tgl {cycleStartDay}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={15}
              color="#94A3B8"
              style={{ marginLeft: 6 }}
            />
          </View>
        </TouchableOpacity>
      </View>

      {/* Bottom Sheet Pengaturan Tanggal Siklus Bulanan */}
      <CycleStartBottomSheet
        visible={isCycleSheetVisible}
        onClose={() => setIsCycleSheetVisible(false)}
      />
    </View>
  );
};

export default PreferencesSettingsCard;
