import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MonGetLogoFull } from '../common/branding';

export const HomeHeader = ({
  isBalanceHidden = false,
  onToggleBalance,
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
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onCloudPress || onToggleBalance}
          className="w-10 h-10 rounded-full bg-slate-50 items-center justify-center border border-slate-100"
        >
          <Ionicons name="cloud-done-outline" size={24} color="#059669" />
        </TouchableOpacity>

        {/* Notification Bell Button */}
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
