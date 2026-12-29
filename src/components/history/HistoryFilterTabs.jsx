import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CLOUD_SYNC_ENABLED } from '../../constants';

/**
 * Filter Tabs untuk Layar Riwayat (HistoryFilterTabs)
 * Mendukung counter badge kecil pada setiap tab (Semua, Pengeluaran, Pemasukan, Transfer, Perlu Sinkron).
 * Menggunakan ScrollView horizontal edge-to-edge agar tidak terpotong pada layar ponsel.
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
    { id: 'transfer', label: 'Transfer', count: counts.transfer, icon: 'swap-horizontal' },
  ];

  if (CLOUD_SYNC_ENABLED && counts.offline > 0) {
    filters.push({
      id: 'offline',
      label: 'Perlu Sinkron',
      count: counts.offline,
      icon: 'cloud-offline-outline',
    });
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 20 }}
      style={{ marginHorizontal: -20 }}
      className="mb-4"
    >
      {filters.map((f) => {
        const isActive = activeFilter === f.id;
        return (
          <TouchableOpacity
            key={f.id}
            activeOpacity={0.7}
            onPress={() => onSelectFilter && onSelectFilter(f.id)}
            accessibilityRole="tab"
            accessibilityLabel={typeof f.count === 'number' ? `${f.label}, ${f.count} transaksi` : f.label}
            accessibilityState={{ selected: isActive }}
            className={`mr-2 px-3.5 py-2 rounded-full flex-row items-center border ${
              isActive
                ? 'bg-brand border-brand'
                : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-700'
            }`}
          >
            {f.icon && (
              <Ionicons
                name={f.icon}
                size={14}
                color={
                  isActive
                    ? '#FFFFFF'
                    : f.id === 'transfer'
                    ? '#4F46E5'
                    : '#E11D48'
                }
                style={{ marginRight: 5 }}
              />
            )}
            <Text
              className={`text-[12px] font-outfit-medium ${
                isActive ? 'text-white font-semibold' : 'text-slate-700 dark:text-slate-200'
              }`}
            >
              {f.label}
            </Text>

            {typeof f.count === 'number' && (
              <View
                className={`ml-1.5 px-1.5 py-0.5 rounded-full ${
                  isActive ? 'bg-white/25' : 'bg-slate-100 dark:bg-slate-800'
                }`}
              >
                <Text
                  className={`text-[11px] font-numeric-bold font-bold tabular-nums ${
                    isActive ? 'text-white' : 'text-slate-500 dark:text-slate-300'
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

export default HistoryFilterTabs;