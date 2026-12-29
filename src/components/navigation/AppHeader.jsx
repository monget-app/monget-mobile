import React from 'react';
import { View } from 'react-native';
import { HomeHeader } from '../home/HomeHeader';
import { HistoryHeader } from '../history/HistoryHeader';
import { AnalyticsHeader } from '../analytics/AnalyticsHeader';
import { ProfileHeader } from '../profile/ProfileHeader';
import { useAdaptiveLayout } from '../../hooks';

/**
 * AppHeader - Fixed/Sticky container at the top of the app.
 * Delegates tab-specific header rendering to individual header components
 * (HomeHeader, HistoryHeader, AnalyticsHeader, ProfileHeader) so any modification
 * in those components is immediately reflected.
 */
export const AppHeader = ({
  currentTab = 'beranda',
  isBalanceHidden = false,
  onToggleBalance,
  onCloudPress,
  onNotificationPress,
}) => {
  const { contentContainerStyle } = useAdaptiveLayout();
  const renderHeaderContent = () => {
    switch (currentTab) {
      case 'riwayat':
        return (
          <HistoryHeader
            onCloudPress={onCloudPress}
            onNotificationPress={onNotificationPress}
          />
        );

      case 'analitik':
        return (
          <AnalyticsHeader
            onCloudPress={onCloudPress}
            onNotificationPress={onNotificationPress}
          />
        );

      case 'profil':
        return (
          <ProfileHeader
            onCloudPress={onCloudPress}
            onNotificationPress={onNotificationPress}
          />
        );

      case 'beranda':
      default:
        return (
          <HomeHeader
            isBalanceHidden={isBalanceHidden}
            onToggleBalance={onToggleBalance}
            onCloudPress={onCloudPress}
            onNotificationPress={onNotificationPress}
          />
        );
    }
  };

  return (
    <View className="bg-canvas dark:bg-slate-950 border-b border-slate-100/80 dark:border-slate-800 px-5 py-2.5 z-20">
      <View style={contentContainerStyle}>
        {renderHeaderContent()}
      </View>
    </View>
  );
};
