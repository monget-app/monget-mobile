import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const TransactionHistoryCard = ({
  icon = '🍔',
  iconBg = 'bg-indigo-50/80',
  title = 'Jajan Lawson',
  category = 'Makan & Minum',
  amount = '-Rp 45.000',
  isExpense = true,
  isSynced = true,
  onPress,
}) => {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      className="bg-white rounded-2xl p-3.5 border border-slate-100/90 shadow-sm flex-row items-center justify-between mb-2.5"
    >
      {/* Left: Icon and Details */}
      <View className="flex-row items-center flex-1 mr-2">
        <View
          className={`w-12 h-12 rounded-full ${iconBg} items-center justify-center mr-3`}
        >
          <Text className="text-xl">{icon}</Text>
        </View>

        <View className="flex-1">
          <Text
            numberOfLines={1}
            className="font-outfit-semibold text-[15px] font-bold text-slate-900"
          >
            {title}
          </Text>
          <Text className="text-[12px] font-outfit text-slate-400 mt-0.5">
            {category}
          </Text>
        </View>
      </View>

      {/* Right: Amount & Sync Status */}
      <View className="items-end">
        {/* Nominal Text */}
        <Text
          className={`font-inter-bold text-[15px] font-bold ${
            isExpense ? 'text-[#F43F5E]' : 'text-[#059669]'
          }`}
        >
          {amount}
        </Text>

        {/* Sync Status Badge */}
        {isSynced ? (
          <View className="flex-row items-center justify-end mt-1">
            <Ionicons name="cloud-done" size={13} color="#059669" />
            <Text className="text-[10px] font-outfit-medium text-slate-600 ml-1">
              Tersinkron
            </Text>
          </View>
        ) : (
          <View className="bg-slate-100 px-2 py-0.5 rounded-full flex-row items-center mt-1">
            <Ionicons name="cloud-offline-outline" size={11} color="#64748B" />
            <Text className="text-[10px] font-outfit-medium text-slate-500 ml-1">
              Belum tersinkron
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};
