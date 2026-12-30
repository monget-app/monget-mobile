import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatCompactRupiah } from '../../utils';
import { colors } from '../../theme/colors';

export const BalanceCard = ({
  amount = 'Rp 0',
  isBalanceHidden = false,
  onToggleBalance,
  periodLabel = '',
  isCustomCycle = false,
  periodIncome = 0,
  periodExpense = 0,
  onPeriodPress,
  className = '',
}) => {
  return (
    <View
      className={`bg-white dark:bg-slate-900 rounded-[24px] px-5 pt-5 ${
        periodLabel ? 'pb-3.5' : 'pb-5'
      } border border-slate-200/90 dark:border-slate-800 shadow-sm ${className}`}
    >
      <View className="flex-row items-center justify-between mb-1.5">
        <Text className="font-outfit-medium text-slate-500 dark:text-slate-400 text-[13.5px]">
          Sisa Uang Tersedia
        </Text>
        {onToggleBalance && (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onToggleBalance}
            accessibilityRole="button"
            accessibilityLabel={
              isBalanceHidden ? 'Tampilkan saldo' : 'Sembunyikan saldo'
            }
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            className="p-1 -mr-1"
          >
            <Ionicons
              name={isBalanceHidden ? 'eye-outline' : 'eye-off-outline'}
              size={18}
              color="#94A3B8"
            />
          </TouchableOpacity>
        )}
      </View>

      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
        className="font-numeric-bold text-[30px] text-slate-900 dark:text-slate-50 font-bold tabular-nums tracking-tight"
      >
        {isBalanceHidden ? 'Rp ••••••••' : amount}
      </Text>

      {Boolean(periodLabel) && (
        <View className="border-t border-slate-100 dark:border-slate-800 mt-3.5 pt-3 flex-row items-center justify-between">
          <TouchableOpacity
            activeOpacity={onPeriodPress ? 0.7 : 1}
            disabled={!onPeriodPress}
            onPress={onPeriodPress}
            accessibilityRole={onPeriodPress ? 'button' : 'text'}
            accessibilityLabel={`Ubah siklus bulanan, periode aktif ${periodLabel}`}
            hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
            className="flex-row items-center bg-slate-50 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 rounded-full px-2.5 py-1 active:bg-slate-100 dark:active:bg-slate-700 mr-2 flex-shrink"
          >
            <Text
              numberOfLines={1}
              className="font-numeric-semibold text-[11.5px] font-semibold tabular-nums text-slate-600 dark:text-slate-200"
            >
              {periodLabel}
            </Text>
            {Boolean(onPeriodPress) && (
              <Ionicons
                name="chevron-down"
                size={12}
                color={isCustomCycle ? colors.primary : '#64748B'}
                style={{ marginLeft: 3, marginTop: 0.5 }}
              />
            )}
          </TouchableOpacity>

          <View className="flex-row items-center flex-shrink-0">
            <Text className="font-numeric-bold text-[12.5px] font-bold tabular-nums text-primary">
              {isBalanceHidden ? '+•••' : `+${formatCompactRupiah(periodIncome)}`}
            </Text>
            <Text className="font-numeric text-[11px] text-slate-300 mx-1.5">
              •
            </Text>
            <Text className="font-numeric-bold text-[12.5px] font-bold tabular-nums text-danger">
              {isBalanceHidden ? '-•••' : `-${formatCompactRupiah(periodExpense)}`}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
};
