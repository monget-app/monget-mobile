import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatCompactRupiah } from '../../utils';

export const BalanceCard = ({
  amount = 'Rp 3.250.000',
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
      className={`bg-white rounded-[24px] px-5 pt-5 ${
        periodLabel ? 'pb-3.5' : 'pb-5'
      } border border-slate-200/90 shadow-sm ${className}`}
    >
      <View className="flex-row items-center justify-between mb-1.5">
        <Text className="font-outfit-medium text-slate-500 text-[13.5px]">
          Sisa Uang Tersedia
        </Text>
        {onToggleBalance && (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onToggleBalance}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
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

      <Text className="font-inter-bold text-[30px] text-slate-900 font-bold tracking-tight">
        {isBalanceHidden ? 'Rp ••••••••' : amount}
      </Text>

      {Boolean(periodLabel) && (
        <View className="border-t border-slate-100 mt-3.5 pt-3 flex-row items-center justify-between">
          <TouchableOpacity
            activeOpacity={onPeriodPress ? 0.7 : 1}
            disabled={!onPeriodPress}
            onPress={onPeriodPress}
            hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
            className="flex-row items-center bg-slate-50 border border-slate-200/70 rounded-full px-2.5 py-1 active:bg-slate-100 mr-2 flex-shrink"
          >
            <Text
              numberOfLines={1}
              className="font-inter-semibold text-[11.5px] font-semibold text-slate-600"
            >
              {periodLabel}
            </Text>
            {Boolean(onPeriodPress) && (
              <Ionicons
                name="chevron-down"
                size={12}
                color={isCustomCycle ? '#059669' : '#64748B'}
                style={{ marginLeft: 3, marginTop: 0.5 }}
              />
            )}
          </TouchableOpacity>

          <View className="flex-row items-center flex-shrink-0">
            <Text className="font-inter-bold text-[12.5px] font-bold text-[#059669]">
              {isBalanceHidden ? '+•••' : `+${formatCompactRupiah(periodIncome)}`}
            </Text>
            <Text className="font-inter text-[11px] text-slate-300 mx-1.5">
              •
            </Text>
            <Text className="font-inter-bold text-[12.5px] font-bold text-[#F43F5E]">
              {isBalanceHidden ? '-•••' : `-${formatCompactRupiah(periodExpense)}`}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
};
