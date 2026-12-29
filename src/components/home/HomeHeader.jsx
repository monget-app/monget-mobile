import React from 'react';
import { View } from 'react-native';
import { MonGetLogoFull } from '../common/branding';
import { CloudSyncButton, NotificationBellButton } from '../common';

export const HomeHeader = ({
  onCloudPress,
  onNotificationPress,
}) => {
  return (
    <View className="flex-row items-center justify-between w-full">
      {/* Brand Logo Horizontal */}
      <View className="flex-row items-center">
        <MonGetLogoFull width={138} />
      </View>

      {/* Action Buttons */}
      <View className="flex-row items-center gap-x-3">
        {/* Dynamic Cloud Sync Status Button */}
        <CloudSyncButton onPress={onCloudPress} />

        {/* Notification Bell Button */}
        <NotificationBellButton onPress={onNotificationPress} />
      </View>
    </View>
  );
};

export default HomeHeader;
