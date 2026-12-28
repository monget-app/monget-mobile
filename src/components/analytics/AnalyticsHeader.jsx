import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CloudSyncButton, NotificationBellButton } from '../common';

export const AnalyticsHeader = ({
  onCloudPress,
  onNotificationPress,
}) => {
  return (
    <View className="flex-row items-center justify-between w-full">
      {/* Title with Uniform Forest Green Badge */}
      <View className="flex-row items-center">
        <View className="w-10 h-10 rounded-2xl bg-brand items-center justify-center shadow-xs">
          <Ionicons name="pie-chart" size={20} color="#FFFFFF" />
        </View>
        <Text className="font-outfit-bold text-[22px] font-bold text-slate-900 dark:text-slate-50 ml-3 tracking-tight">
          Analitik
        </Text>
      </View>

      {/* Action Buttons (Consistent with all headers) */}
      <View className="flex-row items-center gap-x-3">
        {/* Dynamic Cloud Sync Status */}
        <CloudSyncButton onPress={onCloudPress} />

        {/* Notification Bell */}
        <NotificationBellButton onPress={onNotificationPress} />
      </View>
    </View>
  );
};

export default AnalyticsHeader;
