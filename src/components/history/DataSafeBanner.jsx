import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const DataSafeBanner = () => {
  return (
    <View className="bg-[#F0F4FF] border border-indigo-100/60 rounded-2xl p-3.5 flex-row items-center mt-2 mb-4">
      {/* Dark Green Shield Checkmark Icon */}
      <View className="w-10 h-10 rounded-full bg-[#006A4E] items-center justify-center mr-3 flex-shrink-0">
        <Ionicons name="shield-checkmark" size={20} color="#FFFFFF" />
      </View>

      {/* Description Content */}
      <View className="flex-1">
        <Text className="font-outfit-bold text-[14px] font-bold text-slate-900 mb-0.5">
          Data Tersimpan Aman
        </Text>
        <Text className="text-[12px] font-outfit text-slate-600 leading-snug">
          Catatan offline otomatis disinkronkan saat koneksi kembali stabil.
        </Text>
      </View>
    </View>
  );
};
