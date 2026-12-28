import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';

export const FinancialSettingsCard = ({ onItemPress }) => {
  const items = [
    {
      id: 'dompet',
      icon: 'folder-outline',
      title: 'Kelola Dompet',
      subtitle: 'Atur tempat kamu menyimpan uang',
    },
    {
      id: 'kategori',
      icon: 'folder-open-outline',
      title: 'Kategori & Budget',
      subtitle: 'Atur kategori & batas budget bulanan',
    },
    {
      id: 'investasi',
      icon: 'business-outline',
      title: 'Kelola Investasi',
      subtitle: 'Reksadana, Crypto, & Emas Fisik',
      badge: 'Segera',
    },
    {
      id: 'target',
      icon: 'flag-outline',
      title: 'Goals',
      subtitle: 'Buat target keuanganmu',
    },
    {
      id: 'ekspor',
      icon: 'download-outline',
      title: 'Ekspor Laporan',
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
        <Text className="text-[11px] font-outfit-bold font-bold text-brand">
          Menu Utama
        </Text>
      </View>

      {/* Card Wrapper */}
      <View className="bg-white dark:bg-slate-900 rounded-[24px] px-4 py-1.5 border border-slate-100 dark:border-slate-800 shadow-sm">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.7}
              onPress={() => onItemPress && onItemPress(item.id)}
              accessibilityRole="button"
              accessibilityLabel={item.badge ? `${item.title}, ${item.badge}` : item.title}
              className={`flex-row items-center justify-between py-3.5 ${
                !isLast ? 'border-b border-slate-100 dark:border-slate-800' : ''
              }`}
            >
              <View className="flex-row items-center flex-1 mr-2">
                {/* Mint Icon Circle */}
                <View className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/60 items-center justify-center mr-3">
                  <Ionicons name={item.icon} size={22} color={colors.primary} />
                </View>

                {/* Title & Subtitle */}
                <View className="flex-1">
                  <View className="flex-row items-center">
                    <Text className="font-outfit-bold text-[15px] font-bold text-slate-900 dark:text-slate-50 mr-2">
                      {item.title}
                    </Text>
                    {Boolean(item.badge) && (
                      <View className="bg-amber-100/90 dark:bg-amber-900/50 px-1.5 py-0.5 rounded-md">
                        <Text className="text-[11px] font-outfit-bold font-bold text-amber-800 dark:text-amber-300">
                          {item.badge}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text className="text-xs font-outfit text-slate-500 dark:text-slate-400 mt-0.5" numberOfLines={1}>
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
