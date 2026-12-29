import React from 'react';
import { View, Text } from 'react-native';
import { formatRupiah } from '../../utils';

/**
 * Komponen Kartu Rincian Kategori Pengeluaran
 * Sesuai UI Kit MonGet (NativeWind typography: Outfit & IBM Plex Sans):
 * - Sisi Kiri: Dot warna + Nama Kategori (Outfit Bold) + Jumlah Transaksi (Outfit Regular)
 * - Sisi Kanan: Nominal Rupiah (IBM Plex Sans Bold) + Persentase Porsi (Outfit SemiBold)
 */
export const CategoryExpenseItem = React.memo(({
  name = 'Transport',
  transactionCount = 0,
  totalAmount = 0,
  percentage = 0,
  color = '#059669',
  isBalanceHidden = false,
}) => {
  return (
    <View className="flex-row items-center justify-between bg-white dark:bg-slate-900 py-3.5 px-4 rounded-2xl mb-2.5 border border-slate-100 dark:border-slate-800 shadow-sm">
      {/* Sisi Kiri: Dot Warna + Nama & Jumlah Transaksi */}
      <View className="flex-row items-center flex-1 mr-3">
        <View
          style={{ backgroundColor: color }}
          className="w-2.5 h-2.5 rounded-full mr-3"
        />
        <View className="flex-1">
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            className="font-outfit-bold text-[15px] font-bold text-slate-900 dark:text-slate-50"
          >
            {name}
          </Text>
          <Text className="text-[12px] font-outfit text-slate-400 mt-0.5">
            {transactionCount} transaksi
          </Text>
        </View>
      </View>

      {/* Sisi Kanan: Nominal & Persentase Porsi */}
      <View className="items-end">
        <Text className="font-numeric-bold text-[15px] font-bold tabular-nums text-slate-900 dark:text-slate-50">
          {isBalanceHidden ? 'Rp ••••••' : formatRupiah(totalAmount)}
        </Text>
        <Text
          style={{ color }}
          className="text-[12px] font-numeric-semibold font-semibold tabular-nums mt-0.5"
        >
          {percentage}% porsi
        </Text>
      </View>
    </View>
  );
});

CategoryExpenseItem.displayName = 'CategoryExpenseItem';
