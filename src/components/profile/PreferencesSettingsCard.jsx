import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const PreferencesSettingsCard = ({ onCurrencyPress }) => {
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(true);
  const [isReminderEnabled, setIsReminderEnabled] = useState(true);

  return (
    <View className="mb-5">
      {/* Section Header */}
      <Text className="text-[11px] font-outfit-bold font-bold text-slate-400 tracking-wider uppercase mb-2 px-1">
        Preferensi & Privasi
      </Text>

      {/* Card Wrapper */}
      <View className="bg-white rounded-[24px] px-4 py-1.5 border border-slate-100 shadow-sm">
        {/* Item 1: Kunci Biometrik & PIN */}
        <View className="flex-row items-center justify-between py-3.5 border-b border-slate-100">
          <View className="flex-row items-center flex-1 mr-2">
            <View className="w-11 h-11 rounded-2xl bg-blue-50/80 items-center justify-center mr-3">
              <Ionicons name="finger-print-outline" size={21} color="#475569" />
            </View>
            <View className="flex-1">
              <Text className="font-outfit-bold text-[14px] font-bold text-slate-900">
                Kunci Biometrik & PIN
              </Text>
              <Text className="text-xs font-outfit text-slate-400 mt-0.5">
                Buka catatan tanpa intipan
              </Text>
            </View>
          </View>

          {/* Toggle Switch */}
          <Switch
            value={isBiometricEnabled}
            onValueChange={setIsBiometricEnabled}
            trackColor={{ false: '#E2E8F0', true: '#006A4E' }}
            thumbColor="#FFFFFF"
          />
        </View>

        {/* Item 2: Pengingat Malam Hari */}
        <View className="flex-row items-center justify-between py-3.5 border-b border-slate-100">
          <View className="flex-row items-center flex-1 mr-2">
            <View className="w-11 h-11 rounded-2xl bg-blue-50/80 items-center justify-center mr-3">
              <Ionicons name="alarm-outline" size={21} color="#475569" />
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

          {/* Toggle Switch */}
          <Switch
            value={isReminderEnabled}
            onValueChange={setIsReminderEnabled}
            trackColor={{ false: '#E2E8F0', true: '#006A4E' }}
            thumbColor="#FFFFFF"
          />
        </View>

        {/* Item 3: Mata Uang Utama */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onCurrencyPress}
          className="flex-row items-center justify-between py-3.5"
        >
          <View className="flex-row items-center flex-1 mr-2">
            <View className="w-11 h-11 rounded-2xl bg-blue-50/80 items-center justify-center mr-3">
              <Ionicons name="repeat-outline" size={21} color="#475569" />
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

          {/* Currency Indicator */}
          <View className="flex-row items-center">
            <Text className="font-outfit-bold text-[13px] font-bold text-[#006A4E] mr-1">
              Rp
            </Text>
            <Ionicons name="chevron-forward" size={14} color="#006A4E" />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};
