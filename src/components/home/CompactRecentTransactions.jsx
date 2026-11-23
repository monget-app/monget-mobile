import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatRupiah } from '../../utils';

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
}) => {
  const displayTransactions = transactions.slice(0, maxItems);

  return (
    <View className="mt-4">
      {/* Header Ringkas */}
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center flex-1 mr-2">
          <Text className="font-outfit-bold text-[17px] font-bold text-slate-900 mr-2">
            Transaksi Terakhir
          </Text>
          {filterWalletName && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onResetFilter}
              className="bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full flex-row items-center"
            >
              <Text className="text-[11px] font-outfit-bold font-bold text-[#006A4E] mr-1">
                {filterWalletName}
              </Text>
              <Ionicons name="close-circle" size={12} color="#006A4E" />
            </TouchableOpacity>
          )}
        </View>

        {transactions.length > 0 && onViewAll && (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onViewAll}
            className="flex-row items-center py-1 pl-2"
          >
            <Text className="font-outfit-semibold text-[13px] text-[#059669] mr-0.5">
              Lihat Semua
            </Text>
            <Ionicons name="chevron-forward" size={13} color="#059669" style={{ marginTop: 1.5 }} />
          </TouchableOpacity>
        )}
      </View>

      {/* Kontainer Kartu Minimalis Tunggal */}
      {displayTransactions.length > 0 ? (
        <View className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden px-4">
          {displayTransactions.map((tx, index) => {
            const isLast = index === displayTransactions.length - 1;
            const isExpense = tx.type === 'expense';
            const title =
              tx.note ||
              tx.category_name ||
              (isExpense ? 'Pengeluaran' : 'Pemasukan');
            const subtitle = tx.wallet_name
              ? `${tx.wallet_name}${tx.category_name ? ` • ${tx.category_name}` : ''}`
              : tx.category_name || 'Umum';

            return (
              <TouchableOpacity
                key={tx.id || index}
                activeOpacity={0.7}
                onPress={() => onItemPress && onItemPress(tx)}
                className={`py-3 flex-row items-center justify-between ${
                  !isLast ? 'border-b border-slate-100/80' : ''
                }`}
              >
                {/* Informasi Kiri */}
                <View className="flex-1 mr-3">
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    className="font-outfit-semibold text-[14px] font-bold text-slate-800"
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

                {/* Nominal & Status Kanan */}
                <View className="items-end">
                  <Text
                    className={`font-inter-bold text-[14px] font-bold ${
                      isExpense ? 'text-[#F43F5E]' : 'text-[#059669]'
                    }`}
                  >
                    {`${isExpense ? '-' : '+'}Rp ${formatRupiah(tx.amount, false)}`}
                  </Text>
                  <View className="flex-row items-center mt-0.5">
                    <Ionicons
                      name={tx.sync_status === 1 ? 'cloud-done' : 'cloud-offline-outline'}
                      size={11}
                      color={tx.sync_status === 1 ? '#059669' : '#94A3B8'}
                    />
                    <Text className="text-[10px] font-outfit text-slate-400 ml-1">
                      {tx.sync_status === 1 ? 'Tersinkron' : 'Offline'}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : (
        <View className="bg-white rounded-2xl py-3.5 px-4 border border-dashed border-slate-200 items-center justify-center">
          <Text className="text-[12px] font-outfit text-slate-400">
            {filterWalletName
              ? `Belum ada transaksi di dompet ${filterWalletName}.`
              : 'Belum ada transaksi. Tekan tombol (+) untuk mencatat!'}
          </Text>
        </View>
      )}
    </View>
  );
};

export default CompactRecentTransactions;
