import React from 'react';
import { useRouter } from 'expo-router';
import { ManageCategoriesModal } from '../components/category';
import { useAppStore } from '../store';

/**
 * Route native Expo Router untuk layar Kategori & Budget (mendukung swipe back iOS & predictive back Android).
 */
export default function CategoriesScreen() {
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

  return <ManageCategoriesModal asScreen visible onClose={handleClose} />;
}
