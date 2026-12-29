import React from 'react';
import { View, Text } from 'react-native';
import { formatRupiah } from '../../utils';

/**
 * Kartu Ringkasan Finansial (MonthlySummaryBanner)
 * Menampilkan ikhtisar dinamis berdasarkan periode atau hasil pencarian & filter:
 * - Keuangan Bulan Ini (Pemasukan - Pengeluaran)
 * - Kolom Pemasukan (+ nominal)
 * - Kolom Pengeluaran (- nominal)
 */
export const MonthlySummaryBanner = ({
  netCashFlow = 0,
  totalExpenseVal = 0,
  totalIncomeVal = 0,
  period = 'Oktober 2026',
  label = null,
  isBalanceHidden = false,
}) => {
  const isNetPositive = netCashFlow >= 0;
  const displayLabel = label || 'Keuangan Bulan Ini';

  return (
    <View className="bg-white dark:bg-slate-900 rounded-[22px] p-4 border border-slate-100 dark:border-slate-800 shadow-sm mb-3.5">
      {/* 1. Baris Atas: Label Periode / Filter Dinamis & Keuangan Bulan Ini */}
      <View className="mb-1">
        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          className="text-[11px] font-outfit uppercase tracking-wider text-slate-400 font-semibold"
        >
          {displayLabel}
        </Text>
        <Text
          className={`font-numeric-bold text-[24px] font-bold tabular-nums tracking-tight mt-0.5 ${
            isBalanceHidden || isNetPositive
              ? 'text-slate-900 dark:text-slate-50'
              : 'text-rose-600 dark:text-rose-400'
          }`}
        >
          {isBalanceHidden
            ? 'Rp ••••••'
            : `${isNetPositive ? '+' : '-'}Rp ${formatRupiah(Math.abs(netCashFlow), false)}`}
        </Text>
      </View>

      {/* 2. Baris Bawah: Dua Kolom Ramping Pemasukan & Pengeluaran */}
      <View className="flex-row items-center justify-between pt-3 mt-2.5 border-t border-slate-100 dark:border-slate-800">
        {/* Kolom Pemasukan */}
        <View className="flex-1 pr-2">
          <View className="flex-row items-center mb-0.5">
            <View className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5" />
            <Text className="text-[11.5px] font-outfit text-slate-400 font-medium">
              Pemasukan
            </Text>
          </View>
          <Text className="font-numeric-bold text-[14px] font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
            {isBalanceHidden ? '+Rp ••••••' : `+${formatRupiah(totalIncomeVal)}`}
          </Text>
        </View>

        {/* Pemisah Vertikal Halus */}
        <View className="w-[1px] h-7 bg-slate-100 dark:bg-slate-800 mx-2" />

        {/* Kolom Pengeluaran */}
        <View className="flex-1 pl-2">
          <View className="flex-row items-center mb-0.5">
            <View className="w-2 h-2 rounded-full bg-rose-500 mr-1.5" />
            <Text className="text-[11.5px] font-outfit text-slate-400 font-medium">
              Pengeluaran
            </Text>
          </View>
          <Text className="font-numeric-bold text-[14px] font-bold tabular-nums text-rose-600 dark:text-rose-400">
            {isBalanceHidden ? '-Rp ••••••' : `-${formatRupiah(totalExpenseVal)}`}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default MonthlySummaryBanner;
