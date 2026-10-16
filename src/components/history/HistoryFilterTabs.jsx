import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/**
 * Filter Tabs untuk Layar Riwayat (HistoryFilterTabs)
 * Mendukung counter badge kecil pada setiap tab (Semua, Pengeluaran, Pemasukan, Perlu Sinkron)
 */
export const HistoryFilterTabs = ({
  activeFilter = 'semua',
  onSelectFilter,
  counts = {},
}) => {
  const filters = [
    { id: 'semua', label: 'Semua', count: counts.all },
    { id: 'pengeluaran', label: 'Pengeluaran', count: counts.expense },
    { id: 'pemasukan', label: 'Pemasukan', count: counts.income },
    { id: 'offline', label: 'Perlu Sinkron', count: counts.offline, icon: 'cloud-offline-outline' },
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingRight: 20 }}
      className="flex-row mb-4"
    >
      {filters.map((f) => {
        const isActive = activeFilter === f.id;
        return (
          <TouchableOpacity
            key={f.id}
            activeOpacity={0.7}
            onPress={() => onSelectFilter && onSelectFilter(f.id)}
            className={`mr-2.5 px-3.5 py-2 rounded-full flex-row items-center border ${
              isActive
                ? 'bg-[#006A4E] border-[#006A4E]'
                : 'bg-white border-slate-200/90'
            }`}
          >
            {f.icon && (
              <Ionicons
                name={f.icon}
                size={14}
                color={isActive ? '#FFFFFF' : '#E11D48'}
                style={{ marginRight: 6 }}
              />
            )}
            <Text
              className={`text-[12px] font-outfit-medium ${
                isActive ? 'text-white font-semibold' : 'text-slate-700'
              }`}
            >
              {f.label}
            </Text>

            {typeof f.count === 'number' && (
              <View
                className={`ml-1.5 px-1.5 py-0.2 rounded-full ${
                  isActive ? 'bg-white/25' : 'bg-slate-100'
                }`}
              >
                <Text
                  className={`text-[10px] font-outfit-bold font-bold ${
                    isActive ? 'text-white' : 'text-slate-500'
                  }`}
                >
                  {f.count}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};
