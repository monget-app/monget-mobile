import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { CloudSyncButton, NotificationBellButton } from '../common';
import { getThemeColors } from '../../theme/colors';

export const AnalyticsHeader = ({
  onCloudPress,
  onNotificationPress,
}) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = getThemeColors(isDark);

  return (
    <View className="flex-row items-center justify-between w-full">
      {/* Title with Quiet Tonal Badge */}
      <View className="flex-row items-center">
        <View className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-100/80 dark:border-emerald-900/60 items-center justify-center">
          <Ionicons name="pie-chart-outline" size={20} color={theme.brandAccent} />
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
