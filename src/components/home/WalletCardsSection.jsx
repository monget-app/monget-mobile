import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { formatRupiah } from '../../utils';
import { colors } from '../../theme/colors';
import { EmptyState } from '../common';

/**
 * Palet tema visual untuk kartu dompet MonGet:
 * Menggabungkan background, warna judul, dan warna angka saldo yang serasi.
 */
export const WALLET_PALETTE = [
  { bg: '#1E252B', titleColor: '#CBD5E1', amountColor: '#10B981' }, // 0: Dark Charcoal + Mint Green
  { bg: '#4E5D65', titleColor: '#E2E8F0', amountColor: '#FFFFFF' }, // 1: Slate Gray + Clean White
  { bg: '#2C3E50', titleColor: '#CBD5E1', amountColor: '#34D399' }, // 2: Deep Navy + Bright Mint
  { bg: '#064E3B', titleColor: '#A7F3D0', amountColor: '#FFFFFF' }, // 3: Forest Emerald + Clean White
  { bg: '#334155', titleColor: '#E2E8F0', amountColor: '#6EE7B7' }, // 4: Dark Slate Cyan + Soft Mint
];

/**
 * Helper untuk menentukan warna kartu dompet secara hibrida:
 * 1. Menggunakan color_hex dari SQLite jika tersedia dan cocok dengan tema
 * 2. Fallback deterministik berdasarkan urutan index kartu jika data belum sync/null
 */
export const getWalletTheme = (wallet, index = 0) => {
  if (wallet?.color_hex) {
    const matched = WALLET_PALETTE.find(
      (p) => p.bg.toLowerCase() === wallet.color_hex.toLowerCase()
    );
    if (matched) return matched;
    // Jika custom hex di luar preset 5 warna:
    return { bg: wallet.color_hex, titleColor: '#E2E8F0', amountColor: '#FFFFFF' };
  }
  return WALLET_PALETTE[index % WALLET_PALETTE.length];
};

/**
 * Bagian Seksi Kartu Dompet Horizontal
 * Menampilkan kartu dompet dengan tema warna dari database SQLite (color_hex).
 */
export const WalletCardsSection = ({
  wallets = [],
  selectedId = 'semua',
  onSelectWallet,
  onLongPressWallet,
  onManagePress,
  onAddWalletPress,
  isBalanceHidden = false,
  className = '',
}) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  return (
    <View className={`my-3 ${className}`}>
      {/* 1. Header Bar: 'Dompetmu' + Tombol Teks 'Kelola' */}
      <View className="flex-row items-center justify-between mb-2 px-0.5">
        <Text className="font-outfit-bold text-[18px] font-bold text-slate-900 dark:text-slate-50 tracking-tight">
          Dompetmu
        </Text>

        {/* Tombol teks 'Kelola' di ujung kanan (berdampingan horizontal dengan icon chevron) */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onManagePress}
          accessibilityRole="button"
          accessibilityLabel="Kelola dompet"
          hitSlop={8}
          className="flex-row items-center py-1 pl-2"
        >
          <Text className="font-outfit-semibold text-[13px] text-primary mr-0.5">
            Kelola
          </Text>
          <Ionicons name="chevron-forward" size={13} color={colors.primary} style={{ marginTop: 1.5 }} />
        </TouchableOpacity>
      </View>

      {/* 2. Empty state bila 0 dompet, atau Horizontal Scroll kartu dompet */}
      {wallets.length === 0 ? (
        <EmptyState
          variant="compact"
          icon="wallet-outline"
          title="Belum Ada Dompet"
          description="Tambahkan dompet pertamamu untuk mulai mencatat saldo."
          actionLabel="Tambah Dompet"
          actionIcon="add-circle"
          onActionPress={onAddWalletPress || onManagePress}
        />
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingVertical: 4, paddingRight: 16 }}
        >
          {wallets.map((wallet, index) => {
            const theme = getWalletTheme(wallet, index);
            const isSelected = selectedId === wallet.id;

            return (
              <TouchableOpacity
                key={wallet.id}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={`Dompet ${wallet.name}, saldo ${isBalanceHidden ? 'tersembunyi' : formatRupiah(wallet.balance || 0)}`}
                accessibilityState={{ selected: isSelected }}
                onPress={() => {
                  if (onSelectWallet) {
                    // Jika diklik lagi, toggle kembali ke 'semua'
                    onSelectWallet(isSelected ? 'semua' : wallet.id);
                  }
                }}
                onLongPress={() => {
                  if (onLongPressWallet) {
                    onLongPressWallet(wallet);
                  } else if (onManagePress) {
                    onManagePress();
                  }
                }}
                delayLongPress={400}
                style={{
                  backgroundColor: theme.bg,
                  borderColor: isSelected ? '#10B981' : 'transparent',
                  borderWidth: 2,
                  opacity: selectedId !== 'semua' && !isSelected ? 0.7 : 1,
                }}
                className={`w-[140px] h-[80px] rounded-2xl p-3.5 justify-between mr-2.5 shadow-sm ${
                  isSelected ? 'shadow-md ring-2 ring-emerald-400/30' : ''
                }`}
              >
                {/* Nama Dompet */}
                <Text
                  numberOfLines={1}
                  style={{ color: isSelected ? '#A7F3D0' : '#CBD5E1' }}
                  className="text-[12px] font-outfit-medium font-medium tracking-tight"
                >
                  {wallet.name}
                </Text>

                {/* Rincian Saldo Dompet: Saat aktif hijau mint, saat tidak aktif putih bersih seragam */}
                <Text
                  numberOfLines={1}
                  style={{ color: isSelected ? '#34D399' : '#FFFFFF' }}
                  className="text-[15px] font-numeric-bold font-bold tabular-nums"
                >
                  {isBalanceHidden
                    ? '••••••'
                    : formatRupiah(wallet.balance || 0)}
                </Text>
              </TouchableOpacity>
            );
          })}

          {/* Kotak Mini Tambah Cepat di akhir kartu (Shortcut langsung buka bottom sheet) */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onAddWalletPress || onManagePress}
            accessibilityRole="button"
            accessibilityLabel="Tambah dompet baru"
            className="w-[84px] h-[80px] rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 items-center justify-center mr-2 active:bg-slate-100 dark:active:bg-slate-800"
          >
            <View className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center mb-1">
              <Ionicons name="add" size={16} color={isDark ? '#94A3B8' : '#64748B'} />
            </View>
            <Text className="text-[11px] font-outfit-medium text-slate-500 dark:text-slate-400 font-medium">
              Tambah
            </Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </View>
  );
};
