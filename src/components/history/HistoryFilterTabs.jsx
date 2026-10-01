import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const HistoryFilterTabs = ({
  activeFilter = 'semua',
  onSelectFilter,
}) => {
  const filters = [
    { id: 'semua', label: 'Semua' },
    { id: 'pengeluaran', label: 'Pengeluaran' },
    { id: 'pemasukan', label: 'Pemasukan' },
    { id: 'offline', label: 'Perlu Sinkron', icon: 'cloud-offline-outline' },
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
            className={`mr-2.5 px-4 py-2 rounded-full flex-row items-center border ${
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
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};
