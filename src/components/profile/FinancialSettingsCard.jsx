import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';

export const FinancialSettingsCard = ({ onItemPress }) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const iconColor = isDark ? '#94A3B8' : '#475569';
  const items = [
    {
      id: 'dompet',
      icon: 'wallet-outline',
      title: 'Kelola Dompet',
      subtitle: 'Atur tempat kamu menyimpan uang',
    },
    {
      id: 'kategori',
      icon: 'grid-outline',
      title: 'Kategori & Budget',
      subtitle: 'Atur kategori & batas budget bulanan',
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
      subtitle: 'Unduh laporan format CSV & PDF',
    },
  ];

  return (
    <View className="mb-5">
      {/* Section Header */}
      <Text className="text-[11px] font-outfit-bold font-bold text-slate-400 tracking-wider uppercase mb-2 px-1">
        Pengaturan Finansial
      </Text>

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
              accessibilityLabel={item.title}
              className={`flex-row items-center justify-between py-3.5 ${
                !isLast ? 'border-b border-slate-100 dark:border-slate-800' : ''
              }`}
            >
              <View className="flex-row items-center flex-1 mr-2">
                {/* Neutral Icon Box */}
                <View className="w-10 h-10 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 items-center justify-center mr-3">
                  <Ionicons name={item.icon} size={20} color={iconColor} />
                </View>

                {/* Title & Subtitle */}
                <View className="flex-1">
                  <Text className="font-outfit-semibold text-[14.5px] font-semibold text-slate-900 dark:text-slate-50">
                    {item.title}
                  </Text>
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
