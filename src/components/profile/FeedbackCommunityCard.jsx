import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';

/**
 * Kartu menu saran & masukan di tab Profil, selaras dengan kartu pengaturan putih di atasnya.
 */
export const FeedbackCommunityCard = ({ onFeedbackPress }) => {
  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onFeedbackPress}
      accessibilityRole="button"
      accessibilityLabel="Beri masukan aplikasi"
      className="bg-white dark:bg-slate-900 rounded-[24px] p-4 border border-slate-100 dark:border-slate-800 shadow-sm mb-6 flex-row items-center justify-between active:bg-slate-50 dark:active:bg-slate-800"
    >
      <View className="flex-row items-center flex-1 mr-3">
        <View className="w-11 h-11 rounded-2xl bg-slate-50 dark:bg-slate-800 items-center justify-center mr-3">
          <Ionicons name="chatbubble-ellipses-outline" size={21} color={colors.brand} />
        </View>
        <View className="flex-1">
          <Text className="font-outfit-bold text-[15px] font-bold text-slate-900 dark:text-slate-50">
            Beri Masukan Aplikasi
          </Text>
          <Text className="text-xs font-outfit text-slate-400 mt-0.5">
            Punya saran atau fitur impian untuk MonGet?
          </Text>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
    </TouchableOpacity>
  );
};

export default FeedbackCommunityCard;
