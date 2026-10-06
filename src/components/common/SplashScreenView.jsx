import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { MonGetLogoIcon, MonGetLogoText } from './branding';
import { colors } from '../../theme/colors';

/**
 * Komponen Splash Screen MonGet
 * - Menampilkan murni logo.svg (MonGetLogoIcon) di atas TANPA kontainer box/shadow aplikasi
 * - Menampilkan teks_logo.svg (MonGetLogoText) tepat di bawahnya
 * - Latar belakang slate-50 yang bersih sesuai palet tema
 * - Bebas dari font kustom teks biasa agar tidak memicu kedipan font (FOUT)
 */
export const SplashScreenView = () => {
  return (
    <View className="flex-1 bg-slate-50 items-center justify-center px-6">
      <View className="items-center justify-center">
        {/* logo.svg murni langsung tanpa kontainer box/border/shadow */}
        <MonGetLogoIcon size={108} />

        {/* teks_logo.svg langsung di bawahnya */}
        <View className="mt-5">
          <MonGetLogoText width={180} />
        </View>
      </View>

      {/* Indikator loading halus di bawah */}
      <View className="absolute bottom-16 items-center">
        <ActivityIndicator size="small" color={colors.primary || '#059669'} />
      </View>
    </View>
  );
};

export default SplashScreenView;
