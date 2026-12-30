import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Animated, Easing } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useReduceMotion } from '../../hooks';
import { colors } from '../../theme/colors';

export const TargetGoalCard = React.memo(({
  title = '',
  percentage = 0,
  collectedAmount = 'Rp 0',
  targetAmount = 'Rp 0',
  onPress,
  className = '',
}) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const normalizedProgress = Math.min(100, Math.max(0, percentage));
  const isCompleted = normalizedProgress >= 100;
  const reduceMotion = useReduceMotion();
  const [progressAnim] = useState(() => new Animated.Value(normalizedProgress));

  useEffect(() => {
    if (reduceMotion) {
      progressAnim.setValue(normalizedProgress);
      return undefined;
    }
    const anim = Animated.timing(progressAnim, {
      toValue: normalizedProgress,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    anim.start();
    return () => anim.stop();
  }, [normalizedProgress, reduceMotion, progressAnim]);

  const animatedWidth = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Goal ${title}, ${isCompleted ? 'tercapai' : `${percentage} persen`}, terkumpul ${collectedAmount} dari ${targetAmount}`}
      className={`bg-white dark:bg-slate-900 rounded-[22px] p-4 border ${
        isCompleted
          ? 'border-emerald-200 dark:border-emerald-800/80'
          : 'border-slate-100 dark:border-slate-800'
      } shadow-sm mb-3 active:bg-slate-50 dark:active:bg-slate-800 ${className}`}
    >
      {/* Top Header Row */}
      <View className="flex-row items-center justify-between mb-2">
        <Text
          numberOfLines={1}
          className="font-outfit-bold text-[16px] font-bold text-slate-900 dark:text-slate-50 flex-1 mr-2"
        >
          {title}
        </Text>

        {/* Percentage / Completed Badge */}
        <View className="bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-lg flex-row items-center justify-center">
          {isCompleted ? (
            <>
              <Ionicons
                name="checkmark-circle"
                size={12}
                color={isDark ? '#34D399' : colors.brand}
                style={{ marginRight: 3 }}
              />
              <Text className="font-outfit-bold text-brand dark:text-emerald-300 font-bold text-[11px]">
                Tercapai
              </Text>
            </>
          ) : (
            <Text className="font-numeric-bold text-brand dark:text-emerald-300 font-bold text-[12px] tabular-nums">
              {percentage}%
            </Text>
          )}
        </View>
      </View>

      {/* Progress Bar Track */}
      <View className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden my-1">
        <Animated.View
          className="h-full rounded-full bg-brand"
          style={{ width: animatedWidth }}
        />
      </View>

      {/* Sub-stats Row */}
      <View className="flex-row items-center justify-between mt-1">
        <Text className="font-outfit text-[12px] text-slate-500 dark:text-slate-400">
          Terkumpul {collectedAmount}
        </Text>
        <Text className="font-outfit text-[12px] text-slate-500 dark:text-slate-400">
          Target {targetAmount}
        </Text>
      </View>
    </TouchableOpacity>
  );
});

TargetGoalCard.displayName = 'TargetGoalCard';
