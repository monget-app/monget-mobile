import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { getThemeColors } from '../../theme/colors';

/**
 * Pill toggle button for entering/exiting list reorder mode ("Urutkan" / "Selesai").
 */
export const ReorderToggleButton = ({
  isReorderMode = false,
  onPress,
  entityLabel = 'daftar',
}) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = getThemeColors(isDark);

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        isReorderMode
          ? `Selesai mengurutkan ${entityLabel}`
          : `Urutkan ${entityLabel}`
      }
      className={`flex-row items-center px-3 py-1.5 rounded-full border ${
        isReorderMode
          ? 'bg-brand border-brand'
          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
      }`}
    >
      <Ionicons
        name={isReorderMode ? 'checkmark' : 'swap-vertical'}
        size={14}
        color={isReorderMode ? '#FFFFFF' : theme.iconSecondary}
        style={{ marginRight: 4 }}
      />
      <Text
        className={`font-outfit-semibold text-[12px] font-semibold ${
          isReorderMode ? 'text-white' : 'text-slate-700 dark:text-slate-200'
        }`}
      >
        {isReorderMode ? 'Selesai' : 'Urutkan'}
      </Text>
    </TouchableOpacity>
  );
};

/**
 * Up/Down directional controls shown on list cards while reorder mode is active.
 */
export const ReorderControls = React.memo(({
  isFirst = false,
  isLast = false,
  disabled = false,
  onMoveUp,
  onMoveDown,
  itemLabel = '',
}) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = getThemeColors(isDark);
  const upDisabled = disabled || isFirst;
  const downDisabled = disabled || isLast;
  const suffix = itemLabel ? ` ${itemLabel}` : '';

  return (
    <View className="flex-row items-center gap-x-2">
      <TouchableOpacity
        activeOpacity={0.7}
        disabled={upDisabled}
        onPress={onMoveUp}
        accessibilityRole="button"
        accessibilityLabel={`Naikkan urutan${suffix}`}
        hitSlop={6}
        className={`w-9 h-9 rounded-xl border items-center justify-center ${
          upDisabled
            ? 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 opacity-35'
            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
        }`}
      >
        <Ionicons
          name="chevron-up"
          size={18}
          color={theme.iconPrimary}
        />
      </TouchableOpacity>
      <TouchableOpacity
        activeOpacity={0.7}
        disabled={downDisabled}
        onPress={onMoveDown}
        accessibilityRole="button"
        accessibilityLabel={`Turunkan urutan${suffix}`}
        hitSlop={6}
        className={`w-9 h-9 rounded-xl border items-center justify-center ${
          downDisabled
            ? 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 opacity-35'
            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
        }`}
      >
        <Ionicons
          name="chevron-down"
          size={18}
          color={theme.iconPrimary}
        />
      </TouchableOpacity>
    </View>
  );
});

ReorderControls.displayName = 'ReorderControls';
