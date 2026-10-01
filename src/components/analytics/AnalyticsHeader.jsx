import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const AnalyticsHeader = ({
  onCloudPress,
  onNotificationPress,
}) => {
  return (
    <View className="flex-row items-center justify-between w-full">
      {/* Title with Pie Chart Icon */}
      <View className="flex-row items-center">
        <View className="w-8 h-8 items-center justify-center mr-2">
          <Ionicons name="pie-chart-outline" size={26} color="#059669" />
        </View>
        <Text className="font-outfit-bold text-2xl font-bold text-slate-900 tracking-tight">
          Analitik
        </Text>
      </View>

      {/* Action Buttons (Cloud & Notification) */}
      <View className="flex-row items-center gap-x-4">
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onCloudPress}
          className="w-9 h-9 items-center justify-center rounded-full active:bg-slate-100"
        >
          <Ionicons name="cloud-done-outline" size={24} color="#059669" />
        </TouchableOpacity>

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
