import React, { useState } from 'react';
import { View, Text, Switch, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../store';
import { normalizeCycleStartDay } from '../../utils';
import { CycleStartBottomSheet } from './CycleStartBottomSheet';

export const PreferencesSettingsCard = () => {
  const { preferences, togglePreference } = useAppStore();
  const [isCycleSheetVisible, setIsCycleSheetVisible] = useState(false);

  const cycleStartDay = normalizeCycleStartDay(preferences?.cycleStartDay);

  return (
    <View className="mb-5">
      {/* Section Header */}
      <Text className="text-[11px] font-outfit-bold font-bold text-slate-400 tracking-wider uppercase mb-2 px-1">
        Preferensi & Privasi
      </Text>

      {/* Card Wrapper: 2 Toggle di atas, 2 Pil Pengaturan di bawah */}
      <View className="bg-white rounded-[24px] px-4 py-1.5 border border-slate-100 shadow-sm">
        {/* Item 1: Sembunyikan Saldo Saat Dibuka */}
        <View className="flex-row items-center justify-between py-3.5 border-b border-slate-100">
          <View className="flex-row items-center flex-1 mr-2">
            <View className="w-11 h-11 rounded-2xl bg-emerald-50/80 items-center justify-center mr-3">
              <Ionicons name="eye-off-outline" size={21} color="#006A4E" />
            </View>
            <View className="flex-1">
              <Text className="font-outfit-bold text-[14px] font-bold text-slate-900">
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
            trackColor={{ false: '#E2E8F0', true: '#006A4E' }}
            thumbColor="#FFFFFF"
          />
        </View>

        {/* Item 2: Pengingat Malam Hari */}
        <View className="flex-row items-center justify-between py-3.5 border-b border-slate-100">
          <View className="flex-row items-center flex-1 mr-2">
            <View className="w-11 h-11 rounded-2xl bg-emerald-50/80 items-center justify-center mr-3">
              <Ionicons name="moon-outline" size={21} color="#006A4E" />
            </View>
            <View className="flex-1">
              <Text className="font-outfit-bold text-[14px] font-bold text-slate-900">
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
            trackColor={{ false: '#E2E8F0', true: '#006A4E' }}
            thumbColor="#FFFFFF"
          />
        </View>

        {/* Item 3: Mata Uang Utama */}
        <View className="flex-row items-center justify-between py-3.5 border-b border-slate-100">
          <View className="flex-row items-center flex-1 mr-2">
            <View className="w-11 h-11 rounded-2xl bg-emerald-50/80 items-center justify-center mr-3">
              <Ionicons name="cash-outline" size={21} color="#006A4E" />
            </View>
            <View className="flex-1">
              <Text className="font-outfit-bold text-[14px] font-bold text-slate-900">
                Mata Uang Utama
              </Text>
              <Text className="text-xs font-outfit text-slate-400 mt-0.5">
                Indonesian Rupiah (IDR - Rp)
              </Text>
            </View>
          </View>

          <View className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-100">
            <Text className="font-outfit-bold text-[13px] font-bold text-[#006A4E]">
              Rp
            </Text>
          </View>
        </View>

        {/* Item 4: Siklus Bulanan (Interaktif buka Bottom Sheet pilih tanggal 1..31) */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setIsCycleSheetVisible(true)}
          className="flex-row items-center justify-between py-3.5"
        >
          <View className="flex-row items-center flex-1 mr-2">
            <View className="w-11 h-11 rounded-2xl bg-emerald-50/80 items-center justify-center mr-3">
              <Ionicons name="calendar-outline" size={21} color="#006A4E" />
            </View>
            <View className="flex-1">
              <Text className="font-outfit-bold text-[14px] font-bold text-slate-900">
                Siklus Bulanan
              </Text>
              <Text className="text-xs font-outfit text-slate-400 mt-0.5" numberOfLines={1}>
                Awal periode pencatatan
              </Text>
            </View>
          </View>

          <View className="flex-row items-center">
            <View className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-100">
              <Text className="font-inter-bold text-[13px] font-bold text-[#006A4E]">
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
