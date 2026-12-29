import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { BackButton } from './BackButton';

/**
 * Header standar sub-halaman MonGet (← Judul + opsional tombol (i) atau aksi kanan).
 * Dipakai bersama di Goals, Kategori & Budget, Kelola Dompet, dan Notifikasi.
 */
export const SubScreenHeader = ({
  title,
  onBackPress,
  onInfoPress,
  titleAccessory = null,
  rightContent = null,
}) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  return (
    <View className="flex-row items-center justify-between px-5 py-3.5 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800">
      <View className="flex-row items-center flex-1 mr-2">
        <BackButton onPress={onBackPress} />
        <Text
          numberOfLines={1}
          accessibilityRole="header"
          className="text-[18px] font-outfit-bold font-bold text-slate-900 dark:text-slate-50 ml-3 flex-shrink"
        >
          {title}
        </Text>
        {titleAccessory}
      </View>

      {rightContent || (
        onInfoPress ? (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onInfoPress}
            accessibilityRole="button"
            accessibilityLabel={`Informasi ${title}`}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            className="w-9 h-9 items-center justify-center rounded-full bg-slate-100/80 dark:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700"
          >
            <Ionicons
              name="information-circle-outline"
              size={21}
              color={isDark ? '#CBD5E1' : '#475569'}
            />
          </TouchableOpacity>
        ) : null
      )}
    </View>
  );
};

export default SubScreenHeader;
