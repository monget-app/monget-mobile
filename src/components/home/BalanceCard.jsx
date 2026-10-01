import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const BalanceCard = ({
  amount = 'Rp 3.250.000',
  isBalanceHidden = false,
  onToggleBalance,
  className = '',
}) => {
  return (
    <View
      className={`bg-white rounded-[24px] p-6 border border-slate-200/90 shadow-sm ${className}`}
    >
      <View className="flex-row items-center justify-between mb-2">
        <Text className="font-outfit-medium text-slate-500 text-[14px]">
          Sisa Uang Tersedia
        </Text>
        {onToggleBalance && (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onToggleBalance}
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
      <Text className="font-inter-bold text-[32px] text-slate-900 font-bold tracking-tight">
        {isBalanceHidden ? 'Rp ••••••••' : amount}
      </Text>
    </View>
  );
};
