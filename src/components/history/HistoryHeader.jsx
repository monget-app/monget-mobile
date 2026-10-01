import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const HistoryHeader = ({
  onCloudPress,
  onNotificationPress,
}) => {
  return (
    <View className="flex-row items-center justify-between w-full">
      {/* Title with Receipt Icon */}
      <View className="flex-row items-center">
        <View className="w-10 h-10 rounded-2xl bg-[#006A4E] items-center justify-center shadow-sm">
          <Ionicons name="receipt" size={20} color="#FFFFFF" />
        </View>
        <Text className="font-outfit-bold text-2xl font-bold text-slate-900 ml-3 tracking-tight">
          Riwayat
        </Text>
      </View>

      {/* Action Buttons (Cloud Sync Status & Notifications) */}
      <View className="flex-row items-center gap-x-4">
        {/* Cloud Sync Status Icon */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onCloudPress}
          className="w-9 h-9 items-center justify-center rounded-full active:bg-slate-100"
        >
          <Ionicons name="cloud-done-outline" size={24} color="#059669" />
        </TouchableOpacity>

        {/* Notification Bell */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onNotificationPress}
          className="w-9 h-9 items-center justify-center rounded-full active:bg-slate-100"
        >
          <Ionicons name="notifications-outline" size={22} color="#0F172A" />
        </TouchableOpacity>
      </View>
    </View>
  );
};
