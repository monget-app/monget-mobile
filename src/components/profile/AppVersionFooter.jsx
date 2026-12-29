import React from 'react';
import { View, Text, TouchableOpacity, Linking } from 'react-native';
import { useAppStore } from '../../store';

const SUPPORT_EMAIL = 'support@monget.app';

export const AppVersionFooter = ({
  version = 'MonGet • v1.0.0',
  tagline = 'Aman Sampai Akhir Bulan, Tenang Buat Masa Depan',
  supportEmail = SUPPORT_EMAIL,
}) => {
  const handleContactPress = () => {
    const subject = encodeURIComponent('Masukan MonGet v1.0.0');
    const url = `mailto:${supportEmail}?subject=${subject}`;
    Linking.openURL(url).catch(() => {
      useAppStore.getState().showToast(`Hubungi kami di ${supportEmail}`, 'info');
    });
  };

  return (
    <View className="items-center justify-center pt-1 pb-4">
      <Text className="font-outfit-bold text-[12.5px] font-bold text-slate-600 dark:text-slate-300 tracking-wide">
        {version}
      </Text>
      <Text className="text-[11px] font-outfit text-slate-400 dark:text-slate-500 mt-1 text-center">
        {tagline}
      </Text>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={handleContactPress}
        hitSlop={8}
        accessibilityRole="link"
        accessibilityLabel={`Hubungi kami melalui email ${supportEmail}`}
        className="mt-2 py-0.5 px-2"
      >
        <Text className="text-[12px] font-outfit-semibold text-brand dark:text-emerald-400">
          Hubungi Kami
        </Text>
      </TouchableOpacity>
    </View>
  );
};
