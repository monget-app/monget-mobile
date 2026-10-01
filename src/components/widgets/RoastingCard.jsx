import React from 'react';
import { View } from 'react-native';
import { Card } from '../ui/Card';
import { AppText } from '../ui/AppText';
import { AppButton } from '../ui/AppButton';
import { Ionicons } from '@expo/vector-icons';

export const RoastingCard = ({
  badgeTitle = 'ROASTING AI MONGET',
  quote = '"Sisa budget menipis, jangan jajan boba!"',
  description = 'Pengeluaran harianmu naik 42% dalam 3 hari terakhir. Segera kunci alokasi budget.',
  severityLabel = 'Peringatan Kritis',
  actionLabel = 'Kunci Dompet',
  onActionPress,
  className = '',
  style,
}) => {
  return (
    <Card
      variant="alert"
      className={`rounded-[20px] p-4 border-rose-200 ${className}`}
      style={style}
    >
      {/* Alert Header with Warning Icon */}
      <View className="flex-row items-center mb-1.5">
        <Ionicons
          name="warning-outline"
          size={16}
          color="#F43F5E"
          style={{ marginRight: 6 }}
        />
        <AppText className="text-xs font-outfit-bold font-bold text-rose-500 tracking-wider">
          {badgeTitle}
        </AppText>
      </View>

      {/* Roasting Quote */}
      <AppText variant="bodyRegular" className="font-outfit-bold font-bold text-slate-900 mb-1">
        {quote}
      </AppText>

      {/* Description */}
      <AppText variant="roastingNote" className="text-rose-500 leading-relaxed mb-4">
        {description}
      </AppText>

      {/* Footer Actions */}
      <View className="flex-row justify-between items-center pt-1">
        <AppText className="text-rose-500 font-outfit-semibold font-semibold text-xs">
          {severityLabel}
        </AppText>
        <AppButton
          label={actionLabel}
          variant="danger"
          size="sm"
          onPress={onActionPress || (() => {})}
        />
      </View>
    </Card>
  );
};
