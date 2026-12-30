import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { getThemeColors } from '../../theme/colors';

const VARIANT_CONFIG = {
  card: {
    container:
      'bg-white dark:bg-slate-900 rounded-[24px] px-6 py-7 border border-slate-100 dark:border-slate-800 shadow-2xs items-center justify-center',
    iconBox: 'w-14 h-14 rounded-full bg-slate-100/90 dark:bg-slate-800 items-center justify-center mb-3.5',
    iconSize: 26,
    title: 'font-outfit-bold text-[15px] font-bold text-slate-900 dark:text-slate-100 text-center',
    desc: 'font-outfit text-[12.5px] text-slate-500 dark:text-slate-400 text-center leading-relaxed mt-1 max-w-[280px]',
  },
  compact: {
    container:
      'bg-white dark:bg-slate-900 rounded-[20px] px-5 py-6 border border-slate-100 dark:border-slate-800 shadow-2xs items-center justify-center',
    iconBox: 'w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center mb-2.5',
    iconSize: 21,
    title: 'font-outfit-bold text-[14px] font-bold text-slate-800 dark:text-slate-100 text-center',
    desc: 'font-outfit text-[12px] text-slate-400 dark:text-slate-400 text-center leading-relaxed mt-1 max-w-[260px]',
  },
  plain: {
    container: 'px-4 py-7 items-center justify-center',
    iconBox: 'w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center mb-2.5',
    iconSize: 21,
    title: 'font-outfit-bold text-[14px] font-bold text-slate-800 dark:text-slate-100 text-center',
    desc: 'font-outfit text-[12px] text-slate-400 dark:text-slate-400 text-center leading-relaxed mt-1 max-w-[260px]',
  },
  page: {
    container: 'flex-1 items-center justify-center -mt-14 px-4',
    iconBox: 'w-20 h-20 rounded-full bg-slate-100/90 dark:bg-slate-800 items-center justify-center mb-4',
    iconSize: 32,
    title: 'font-outfit-bold text-[16px] font-bold text-slate-900 dark:text-slate-100 text-center',
    desc: 'font-outfit text-[13px] text-slate-500 dark:text-slate-400 text-center leading-relaxed mt-1.5 max-w-[270px]',
  },
};

/**
 * Komponen reusable Empty State MonGet untuk kondisi data kosong
 * di seluruh halaman, kartu ringkasan, maupun daftar modal.
 */
export const EmptyState = ({
  icon = 'file-tray-outline',
  title,
  description,
  variant = 'card',
  actionLabel,
  actionIcon,
  onActionPress,
  className = '',
}) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = getThemeColors(isDark);
  const styles = VARIANT_CONFIG[variant] || VARIANT_CONFIG.card;

  return (
    <View className={`${styles.container} ${className}`}>
      <View className={styles.iconBox}>
        <Ionicons name={icon} size={styles.iconSize} color={theme.iconMuted} />
      </View>

      {Boolean(title) && <Text className={styles.title}>{title}</Text>}

      {Boolean(description) && <Text className={styles.desc}>{description}</Text>}

      {Boolean(actionLabel && onActionPress) && (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onActionPress}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800 px-4 py-2 rounded-xl flex-row items-center mt-3.5 active:bg-emerald-100 dark:active:bg-emerald-950"
        >
          {Boolean(actionIcon) && (
            <Ionicons
              name={actionIcon}
              size={16}
              color={theme.primaryAccent}
              style={{ marginRight: 6 }}
            />
          )}
          <Text className="font-outfit-bold text-[12.5px] font-bold text-brand dark:text-emerald-300">
            {actionLabel}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default EmptyState;
