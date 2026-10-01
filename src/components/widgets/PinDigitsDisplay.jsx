import React from 'react';
import { View } from 'react-native';
import { Card } from '../ui/Card';
import { AppText } from '../ui/AppText';

export const PinDigitsDisplay = ({
  digits = '1 2 3 4 5 6 7 8 9 0',
  className = '',
  style,
}) => {
  return (
    <Card className={`rounded-[20px] p-4 ${className}`} style={style}>
      <View className="flex-row justify-between items-center mb-3">
        <AppText variant="caption" className="font-bold text-slate-900">
          Numpad & PIN Digits
        </AppText>
        <AppText variant="roastingNote" className="text-slate-500">
          Inter Semibold
        </AppText>
      </View>

      <View className="bg-slate-50 rounded-xl py-3 px-4 border border-slate-200 mb-2">
        <AppText variant="pinDigits" className="text-center">
          {digits}
        </AppText>
      </View>

      <AppText variant="roastingNote" className="text-slate-500 mb-3">
        Input presisi & keypad transaksi tanpa layout shift.
      </AppText>

      <View className="flex-row justify-between items-center border-t border-slate-100 pt-2">
        <AppText variant="roastingNote" className="text-slate-500">
          Tabular Figures
        </AppText>
        <AppText className="text-emerald-600 font-inter-semibold font-semibold text-xs">
          tnum enabled
        </AppText>
      </View>
    </Card>
  );
};
