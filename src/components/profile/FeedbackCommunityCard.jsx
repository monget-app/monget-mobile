import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const FeedbackCommunityCard = ({ onFeedbackPress }) => {
  return (
    <View className="bg-[#EEF4FF] border border-blue-100/60 rounded-3xl p-5 mb-6 relative overflow-hidden">
      <View className="flex-row items-center justify-between">
        {/* Left Content */}
        <View className="flex-1 mr-3">
          <Text className="text-[10px] font-outfit-bold font-bold text-[#006A4E] tracking-wider uppercase mb-1.5">
            Komunitas Hemat
          </Text>
          <Text className="font-outfit-bold text-[16px] font-bold text-slate-900 mb-1">
            Ada saran atau bug?
          </Text>
          <Text className="text-xs font-outfit text-slate-600 leading-relaxed">
            Bantu MonGet jadi aplikasi pencatat uang tercepat di Indonesia.
          </Text>

          {/* Action Link Button */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onFeedbackPress}
            className="flex-row items-center mt-3"
          >
            <Text className="font-outfit-bold text-[13px] font-bold text-[#006A4E] mr-1.5">
              Kirim Masukan Sat-set
            </Text>
            <Ionicons name="arrow-forward" size={14} color="#006A4E" />
          </TouchableOpacity>
        </View>

        {/* Right Floating White Badge with Heart / Feedback Icon */}
        <View className="w-14 h-14 rounded-2xl bg-white border border-blue-100/80 items-center justify-center shadow-xs">
          <Ionicons name="heart" size={26} color="#006A4E" />
        </View>
      </View>
    </View>
  );
};
