import React from 'react';
import { useRouter } from 'expo-router';
import { ManageWalletsModal } from '../components/wallet';
import { useAppStore } from '../store';

/**
 * Route native Expo Router untuk layar Kelola Dompet (mendukung swipe back iOS & predictive back Android).
 */
export default function WalletsScreen() {
  const router = useRouter();
  const refreshHomeData = useAppStore((state) => state.refreshHomeData);

  const handleClose = () => {
    refreshHomeData();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return <ManageWalletsModal asScreen visible onClose={handleClose} />;
}
