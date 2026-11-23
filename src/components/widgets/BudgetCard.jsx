import React from 'react';
import { View } from 'react-native';
import { Card } from '../ui/Card';
import { AppText } from '../ui/AppText';
import { Badge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';

export const BudgetCard = ({
  title = 'Budget Bulan Ini',
  badgeLabel = 'Aktif',
  totalAmount = 'Rp 3.500.000',
  spentAmount = 'Rp 2.730.000',
  percentSpent = 78,
  categoryLabel = 'Kategori Utama',
  categoryValue = 'Makan & Minum',
  className = '',
  style,
}) => {
  return (
    <Card className={`rounded-[20px] p-5 ${className}`} style={style}>
      {/* Header */}
      <View className="flex-row justify-between items-center mb-1">
        <AppText variant="caption" className="text-slate-500">
          {title}
        </AppText>
        <Badge label={badgeLabel} variant="active" size="sm" />
      </View>

      {/* Main Display Currency */}
      <View className="my-1">
        <AppText variant="displayCurrency">
          {totalAmount}
        </AppText>
      </View>

      {/* Progress Bar */}
      <View className="mt-3 mb-1.5">
        <ProgressBar
          progress={percentSpent}
          colorClass="bg-emerald-600"
          bgClass="bg-slate-100"
        />
      </View>

      {/* Progress Stats */}
      <View className="flex-row justify-between items-center">
        <AppText variant="roastingNote" className="text-slate-500">
          Terpakai: {spentAmount}
        </AppText>
        <AppText
          variant="roastingNote"
          className="font-inter-semibold font-semibold text-slate-900"
        >
          {percentSpent}%
        </AppText>
      </View>

      {/* Divider */}
      <View className="h-[1px] bg-slate-100 my-3" />

      {/* Category Footer */}
      <View className="flex-row justify-between items-center">
        <AppText variant="roastingNote" className="text-slate-500">
          {categoryLabel}
        </AppText>
        <AppText
          variant="bodyRegular"
          className="font-semibold text-slate-900"
        >
          {categoryValue}
        </AppText>
      </View>
    </Card>
  );
};
