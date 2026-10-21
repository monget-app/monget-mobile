import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const FinancialSettingsCard = ({ onItemPress }) => {
  const items = [
    {
      id: 'dompet',
      icon: 'folder-outline',
      title: 'Kelola Dompet',
      subtitle: 'Atur dompet tempat kamu menyimpan uang',
    },
    {
      id: 'kategori',
      icon: 'folder-open-outline',
      title: 'Kategori & Budget',
      subtitle: 'Atur kategori & batas jatah bulanan',
    },
    {
      id: 'investasi',
      icon: 'business-outline',
      title: 'Sesuaikan Saldo Investasi',
      subtitle: 'Reksadana, Crypto, & Emas Fisik',
      badge: 'Segera',
    },
    {
      id: 'target',
      icon: 'flag-outline',
      title: 'Target Masa Depan',
      subtitle: 'Dana darurat, liburan, & gadget',
      badge: 'Segera',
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
          Menu Utama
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
                {/* Mint Icon Circle */}
                <View className="w-12 h-12 rounded-full bg-[#E6F9F0] items-center justify-center mr-3">
                  <Ionicons name={item.icon} size={22} color="#059669" />
                </View>

                {/* Title & Subtitle */}
                <View className="flex-1">
                  <View className="flex-row items-center">
                    <Text className="font-outfit-bold text-[15px] font-bold text-slate-900 mr-2">
                      {item.title}
                    </Text>
                    {Boolean(item.badge) && (
                      <View className="bg-amber-100/90 px-1.5 py-0.2 rounded-md">
                        <Text className="text-[9.5px] font-outfit-bold font-bold text-amber-800">
                          {item.badge}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text className="text-xs font-outfit text-slate-500 mt-0.5" numberOfLines={1}>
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

export default FinancialSettingsCard;
