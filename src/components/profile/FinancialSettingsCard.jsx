import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const FinancialSettingsCard = ({ onItemPress }) => {
  const items = [
    {
      id: 'kategori',
      icon: 'folder-open-outline',
      title: 'Kelola Kategori & Amplop',
      subtitle: 'Atur alokasi bulanan & batas aman',
    },
    {
      id: 'investasi',
      icon: 'business-outline',
      title: 'Sesuaikan Saldo Investasi',
      subtitle: 'Reksadana, Crypto, & Emas Fisik',
    },
    {
      id: 'target',
      icon: 'flag-outline',
      title: 'Target Masa Depan',
      subtitle: 'Dana darurat, liburan, & gadget',
    },
    {
      id: 'ekspor',
      icon: 'download-outline',
      title: 'Ekspor Data Laporan',
      subtitle: 'Format spreadsheet CSV & PDF ringkas',
    },
  ];

  return (
    <View className="mb-5">
      {/* Section Header */}
      <View className="flex-row items-center justify-between mb-2 px-1">
        <Text className="text-[11px] font-outfit-bold font-bold text-slate-400 tracking-wider uppercase">
          Pengaturan Finansial
        </Text>
        <Text className="text-[11px] font-outfit-bold font-bold text-[#006A4E]">
          4 Fitur Aktif
        </Text>
      </View>

      {/* Card Wrapper */}
      <View className="bg-white rounded-[24px] px-4 py-1.5 border border-slate-100 shadow-sm">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.7}
              onPress={() => onItemPress && onItemPress(item.id)}
              className={`flex-row items-center justify-between py-3.5 ${
                !isLast ? 'border-b border-slate-100' : ''
              }`}
            >
              <View className="flex-row items-center flex-1 mr-2">
                {/* Mint Icon Box */}
                <View className="w-11 h-11 rounded-2xl bg-emerald-50 items-center justify-center mr-3">
                  <Ionicons name={item.icon} size={20} color="#059669" />
                </View>

                {/* Title & Subtitle */}
                <View className="flex-1">
                  <Text className="font-outfit-bold text-[14px] font-bold text-slate-900">
                    {item.title}
                  </Text>
                  <Text className="text-xs font-outfit text-slate-400 mt-0.5" numberOfLines={1}>
                    {item.subtitle}
                  </Text>
                </View>
              </View>

              {/* Arrow Chevron */}
              <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};
