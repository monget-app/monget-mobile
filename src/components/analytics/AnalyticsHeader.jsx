import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const AnalyticsHeader = ({
  onCloudPress,
  onNotificationPress,
}) => {
  return (
    <View className="flex-row items-center justify-between w-full">
      {/* Title with Uniform Forest Green Badge */}
      <View className="flex-row items-center">
        <View className="w-10 h-10 rounded-2xl bg-[#006A4E] items-center justify-center shadow-xs">
          <Ionicons name="pie-chart" size={20} color="#FFFFFF" />
        </View>
        <Text className="font-outfit-bold text-[22px] font-bold text-slate-900 ml-3 tracking-tight">
          Analitik
        </Text>
      </View>

      {/* Action Buttons (Consistent with all headers) */}
      <View className="flex-row items-center gap-x-3">
        {/* Cloud Sync Status */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onCloudPress}
          className="w-10 h-10 rounded-full bg-slate-50 items-center justify-center border border-slate-100"
        >
          <Ionicons name="cloud-done-outline" size={24} color="#059669" />
        </TouchableOpacity>

        {/* Notification Bell */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onNotificationPress}
          className="w-10 h-10 rounded-full bg-slate-50 items-center justify-center border border-slate-100 relative"
        >
          <Ionicons name="notifications-outline" size={21} color="#0F172A" />
        </TouchableOpacity>
      </View>
    </View>
  );
};
