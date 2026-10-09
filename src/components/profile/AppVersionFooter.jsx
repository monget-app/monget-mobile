import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const AppVersionFooter = ({
  version = 'MonGet v1.0.0',
  tagline = 'Aman Sampai Akhir Bulan, Tenang Buat Masa Depan',
}) => {
  return (
    <View className="items-center justify-center mb-6 py-2">
      {/* App Version Badge Row */}
      <View className="flex-row items-center justify-center">
        <View className="w-5 h-5 rounded-full bg-[#006A4E] items-center justify-center mr-1.5">
          <Ionicons name="flash" size={11} color="#FFFFFF" />
        </View>
        <Text className="font-outfit-bold text-[13px] font-bold text-slate-700">
          {version}
        </Text>
      </View>

      {/* Slogan Subtitle */}
      <Text className="text-[11px] font-outfit text-slate-400 mt-1 text-center">
        {tagline}
      </Text>
    </View>
  );
};
