import React from 'react';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { getThemeColors } from '../../theme/colors';

/**
 * Komponen tombol navigasi kembali standar MonGet (ikon panah kiri ← seragam)
 * Digunakan bersama di layar Target Masa Depan, Kategori & Budget, Kelola Dompet, dan Notifikasi.
 */
export const BackButton = ({ onPress, className = '', accessibilityLabel = 'Kembali' }) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = getThemeColors(isDark);
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      className={`w-9 h-9 items-center justify-center rounded-full bg-slate-100/80 dark:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700 ${className}`}
    >
      <Ionicons name="arrow-back" size={21} color={theme.iconPrimary} />
    </TouchableOpacity>
  );
};

export default BackButton;
