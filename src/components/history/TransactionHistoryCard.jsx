import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';

export const TransactionHistoryCard = React.memo(({
  title = '',
  category = '',
  amount = 'Rp 0',
  isExpense = true,
  isTransfer = false,
  isSynced = true,
  showSyncStatus = true,
  item,
  onPress,
}) => {
  const handlePress = item !== undefined ? () => onPress?.(item) : onPress;
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${category}, ${amount}`}
      className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-100/90 dark:border-slate-800 shadow-sm flex-row items-center justify-between mb-2.5"
    >
      {/* Left: Transaction Title and Category */}
      <View className="flex-1 mr-3">
        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          className="font-outfit-semibold text-[15px] font-bold text-slate-900 dark:text-slate-50"
        >
          {title}
        </Text>
        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          className="text-[12px] font-outfit text-slate-400 mt-0.5"
        >
          {category}
        </Text>
      </View>

      {/* Right: Amount & Sync Status */}
      <View className="items-end">
        {/* Nominal Text */}
        <Text
          className={`font-numeric-bold text-[15px] font-bold tabular-nums ${
            isExpense
              ? 'text-danger'
              : isTransfer
              ? 'text-indigo-600 dark:text-indigo-400'
              : 'text-primary'
          }`}
        >
          {amount}
        </Text>

        {/* Sync Status Badge (hanya tampil saat user sudah login cloud) */}
        {showSyncStatus &&
          (isSynced ? (
            <View className="flex-row items-center justify-end mt-1">
              <Ionicons name="cloud-done" size={13} color={colors.primary} />
              <Text className="text-[11px] font-outfit-medium text-slate-600 dark:text-slate-400 ml-1">
                Tersinkron
              </Text>
            </View>
          ) : (
            <View className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full flex-row items-center mt-1">
              <Ionicons name="cloud-offline-outline" size={11} color="#94A3B8" />
              <Text className="text-[11px] font-outfit-medium text-slate-500 dark:text-slate-400 ml-1">
                Belum tersinkron
              </Text>
            </View>
          ))}
      </View>
    </TouchableOpacity>
  );
});

TransactionHistoryCard.displayName = 'TransactionHistoryCard';
