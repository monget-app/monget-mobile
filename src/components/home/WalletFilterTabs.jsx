import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';

const DEFAULT_WALLETS = [
  { id: 'semua', label: 'Semua' },
  { id: 'utama', label: 'Dompet Utama' },
  { id: 'portofolio', label: 'Portofolio' },
];

export const WalletFilterTabs = ({
  selectedId = 'semua',
  onSelectWallet,
  wallets = DEFAULT_WALLETS,
  className = '',
}) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingVertical: 4 }}
      className={`my-3 ${className}`}
    >
      <View className="flex-row items-center gap-x-2.5">
        {wallets.map((wallet) => {
          const isSelected = wallet.id === selectedId;
          return (
            <TouchableOpacity
              key={wallet.id}
              activeOpacity={0.7}
              onPress={() => onSelectWallet && onSelectWallet(wallet.id)}
              className={`rounded-full px-6 py-2.5 items-center justify-center ${
                isSelected
                  ? 'bg-emerald-600 shadow-sm'
                  : 'bg-white border border-slate-200'
              }`}
            >
              <Text
                className={`text-[14px] font-outfit-semibold font-semibold ${
                  isSelected ? 'text-white' : 'text-slate-700'
                }`}
              >
                {wallet.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
};
