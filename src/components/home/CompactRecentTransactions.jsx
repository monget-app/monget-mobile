import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import {
  formatRupiah,
  extractLocalSQLDate,
  toSQLDate,
  formatShortDateID,
} from '../../utils';
import { EmptyState } from '../common';
import { colors } from '../../theme/colors';

const getCompactDateLabel = (dateStr) => {
  const ymd = extractLocalSQLDate(dateStr);
  if (!ymd) return '';
  const today = new Date();
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  if (ymd === toSQLDate(today)) return 'Hari ini';
  if (ymd === toSQLDate(yesterday)) return 'Kemarin';
  return formatShortDateID(dateStr);
};

/**
 * Komponen ringkas (compact) untuk menampilkan 2-3 transaksi terbaru di Beranda.
 * Dirancang hemat ruang vertikal agar budget bulanan & target masa depan tetap terlihat.
 */
export const CompactRecentTransactions = ({
  transactions = [],
  maxItems = 3,
  filterWalletName = null,
  onResetFilter,
  onViewAll,
  onItemPress,
  onAddTransaction,
}) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const displayTransactions = transactions.slice(0, maxItems);

  return (
    <View className="mt-5">
      {/* Header Ringkas */}
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center flex-1 mr-2">
          <Text className="font-outfit-bold text-[17px] font-bold text-slate-900 dark:text-slate-50 mr-2">
            Transaksi Terakhir
          </Text>
          {filterWalletName && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onResetFilter}
              hitSlop={8}
              className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800 px-2 py-0.5 rounded-full flex-row items-center"
            >
              <Text className="text-[11px] font-outfit-bold font-bold text-brand dark:text-emerald-300 mr-1">
                {filterWalletName}
              </Text>
              <Ionicons
                name="close-circle"
                size={12}
                color={isDark ? '#34D399' : colors.brand}
              />
            </TouchableOpacity>
          )}
        </View>

        {transactions.length > 0 && onViewAll && (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onViewAll}
            accessibilityRole="button"
            accessibilityLabel="Lihat semua transaksi"
            className="flex-row items-center py-1 pl-2"
          >
            <Text className="font-outfit-semibold text-[13px] text-primary mr-0.5">
              Lihat Semua
            </Text>
            <Ionicons name="chevron-forward" size={13} color={colors.primary} style={{ marginTop: 1.5 }} />
          </TouchableOpacity>
        )}
      </View>

      {/* Kontainer Kartu Minimalis Tunggal */}
      {displayTransactions.length > 0 ? (
        <View className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden px-4">
          {displayTransactions.map((tx, index) => {
            const isLast = index === displayTransactions.length - 1;
            const isTransfer = tx.type === 'transfer';
            const isExpense = tx.type === 'expense';
            const title = isTransfer
              ? tx.note || 'Transfer Antar Dompet'
              : tx.note ||
                tx.category_name ||
                (isExpense ? 'Pengeluaran' : 'Pemasukan');
            const baseSubtitle = isTransfer
              ? `${tx.wallet_name || 'Dompet'} → ${tx.to_wallet_name || 'Dompet'}`
              : tx.wallet_name
              ? `${tx.wallet_name}${tx.category_name ? ` • ${tx.category_name}` : ''}`
              : tx.category_name || 'Umum';
            const dateLabel = getCompactDateLabel(tx.date);
            const subtitle = dateLabel ? `${baseSubtitle} • ${dateLabel}` : baseSubtitle;
            const amountText = `${isTransfer ? '⇄ ' : isExpense ? '-' : '+'}Rp ${formatRupiah(tx.amount, false)}`;
            const typeLabel = isTransfer
              ? 'transfer'
              : isExpense
              ? 'pengeluaran'
              : 'pemasukan';

            return (
              <TouchableOpacity
                key={tx.id || index}
                activeOpacity={0.7}
                onPress={() => onItemPress && onItemPress(tx)}
                accessibilityRole="button"
                accessibilityLabel={`${title}, ${subtitle}, ${typeLabel} Rp ${formatRupiah(tx.amount, false)}`}
                className={`py-2.5 flex-row items-center justify-between ${
                  !isLast ? 'border-b border-slate-100/80 dark:border-slate-800' : ''
                }`}
              >
                {/* Informasi Kiri */}
                <View className="flex-1 mr-3">
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    className="font-outfit-semibold text-[14px] font-bold text-slate-800 dark:text-slate-100"
                  >
                    {title}
                  </Text>
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    className="font-outfit text-[11px] text-slate-400 mt-0.5"
                  >
                    {subtitle}
                  </Text>
                </View>

                {/* Kanan: Nominal rata kanan bersih */}
                <Text
                  className={`font-numeric-bold text-[14px] font-bold tabular-nums flex-shrink-0 ${
                    isTransfer
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : isExpense
                      ? 'text-danger'
                      : 'text-primary'
                  }`}
                >
                  {amountText}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : (
        <EmptyState
          variant="compact"
          icon="receipt-outline"
          title="Belum Ada Transaksi"
          description={
            filterWalletName
              ? `Belum ada transaksi di dompet ${filterWalletName}.`
              : 'Catat pengeluaran atau pemasukan pertamamu dalam hitungan detik.'
          }
          actionLabel={
            filterWalletName
              ? 'Tampilkan Semua'
              : onAddTransaction
              ? 'Catat Transaksi Pertama'
              : undefined
          }
          actionIcon={filterWalletName ? 'refresh-outline' : 'add-circle'}
          onActionPress={filterWalletName ? onResetFilter : onAddTransaction}
        />
      )}
    </View>
  );
};

export default CompactRecentTransactions;
