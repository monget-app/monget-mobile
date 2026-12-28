import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { formatRupiah } from '../../utils';

/**
 * Komponen Kartu Budget Bulan Ini (BudgetItemCard)
 * Menampilkan progress penggunaan anggaran per kategori secara live dari SQLite:
 * - Kiri atas: Nama Kategori
 * - Kanan atas: Sisa kuota (atau 'Lewat Rp X' dengan teks merah jika boncos)
 * - Tengah: Progress bar dengan warna adaptif (Hijau < 75%, Kuning 75-99%, Merah >= 100%)
 * - Bawah: Detail nominal terpakai vs total limit budget
 * - Interaksi: Dapat diklik (onPress) untuk membuka bottom sheet rincian budget kategori
 */
export const BudgetItemCard = (props) => {
  const budget = props.budget || props;
  const {
    name = 'Makan',
    budgetLimit = 0,
    spentAmount = 0,
    remaining = 0,
    usageRatio = 0,
    barColor = '#10B981',
  } = budget;

  const isBalanceHidden = props.isBalanceHidden ?? budget.isBalanceHidden ?? false;
  const className = props.className || '';
  const onPress = props.onPress;

  const isOverBudget = remaining < 0;
  const clampedProgress = Math.min(100, Math.max(0, usageRatio));

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={() => onPress && onPress(budget)}
      accessibilityRole="button"
      accessibilityLabel={`Budget ${name}, ${isOverBudget ? `melebihi ${formatRupiah(Math.abs(remaining))}` : `sisa ${formatRupiah(remaining)}`}, terpakai ${usageRatio} persen`}
      className={`bg-white dark:bg-slate-900 rounded-[22px] p-4 border border-slate-100 dark:border-slate-800 shadow-sm mb-3 active:bg-slate-50/80 dark:active:bg-slate-800 ${className}`}
    >
      {/* 1. Baris Atas: Nama Kategori & Sisa / Lewat Anggaran */}
      <View className="flex-row items-center justify-between">
        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          className="font-outfit-bold text-[16px] font-bold text-slate-900 dark:text-slate-50 flex-1 mr-2"
        >
          {name}
        </Text>

        <Text
          className={`font-inter-bold text-[14px] font-bold ${
            isOverBudget ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-slate-50'
          }`}
        >
          {isBalanceHidden
            ? 'Rp ••••••'
            : isOverBudget
            ? `Lewat ${formatRupiah(Math.abs(remaining))}`
            : `Sisa ${formatRupiah(remaining)}`}
        </Text>
      </View>

      {/* 2. Progress Bar Track & Dynamic Fill */}
      <View className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden my-2.5">
        <View
          className="h-full rounded-full"
          style={{
            width: `${clampedProgress}%`,
            backgroundColor: barColor,
          }}
        />
      </View>

      {/* 3. Baris Bawah: Terpakai vs Total Limit */}
      <View className="flex-row items-center justify-between">
        <Text className="text-[12px] font-outfit text-slate-500">
          Terpakai {isBalanceHidden ? '••••' : formatRupiah(spentAmount)}
        </Text>
        <Text className="text-[12px] font-outfit text-slate-500">
          dari {isBalanceHidden ? '••••' : formatRupiah(budgetLimit)} ({usageRatio}%)
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export default BudgetItemCard;