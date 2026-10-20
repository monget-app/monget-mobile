import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const BottomTabBar = ({
  activeTab = 'beranda',
  onTabChange,
  onFabPress,
}) => {
  const insets = useSafeAreaInsets();

  // Sembunyikan FAB di halaman Analitik & Profil agar area sentuh tab bawah tetap bersih
  const showFab = activeTab === 'beranda' || activeTab === 'riwayat';

  const tabs = [
    { id: 'beranda', label: 'Beranda', icon: 'home-outline', iconActive: 'home' },
    { id: 'riwayat', label: 'Riwayat', icon: 'receipt-outline', iconActive: 'receipt' },
    { id: 'analitik', label: 'Analitik', icon: 'pie-chart-outline', iconActive: 'pie-chart' },
    { id: 'profil', label: 'Profil', icon: 'person-outline', iconActive: 'person' },
  ];

  return (
    <View
      style={{ paddingBottom: Math.max(insets.bottom, 12) }}
      className="bg-white border-t border-slate-100 px-4 pt-2.5 flex-row items-center justify-between"
    >
      {/* Tab Items */}
      <View className={`flex-row items-center justify-around flex-1 ${showFab ? 'mr-3' : ''}`}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              activeOpacity={0.7}
              onPress={() => onTabChange && onTabChange(tab.id)}
              className="items-center justify-center py-1 px-3"
            >
              <Ionicons
                name={isActive ? tab.iconActive : tab.icon}
                size={22}
                color={isActive ? '#059669' : '#94A3B8'}
              />
              <Text
                className={`text-[11px] font-outfit mt-1 ${
                  isActive ? 'font-semibold text-emerald-600' : 'text-slate-400'
                }`}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Floating Action Button (FAB) Elevated — hanya tampil di Beranda & Riwayat */}
      {showFab && (
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onFabPress}
          className="w-14 h-14 rounded-full bg-[#00A854] items-center justify-center -mt-10 shadow-lg shadow-emerald-500/40 active:scale-95"
          style={{
            elevation: 8,
            shadowColor: '#00A854',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.38,
            shadowRadius: 10,
          }}
        >
          <Ionicons name="add" size={34} color="#FFFFFF" />
        </TouchableOpacity>
      )}
    </View>
  );
};
