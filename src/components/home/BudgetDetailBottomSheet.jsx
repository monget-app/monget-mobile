import React, { useMemo } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  extractLocalSQLDate,
  formatPeriodLabel,
  formatRupiah,
  formatShortDateID,
  getPeriodRange,
  normalizeCycleStartDay,
} from '../../utils';
import { useAppStore } from '../../store';
import { EmptyState } from '../common';

/**
 * Bottom Sheet Detail Rincian Budget Kategori
 * Sesuai UI Design System MonGet (DESIGN_SYSTEM.md):
 * - Header: Nama Kategori + Subtitle Periode (dengan pintasan ubah siklus) + tombol Edit & Tutup
 * - Card Status: Sisa saldo, badge persentase, progress bar, terpakai vs limit, serta highlight batas aman harian
 * - Section Transaksi: "Pengeluaran Bulan Ini" dengan link "Lihat Semua >" dan daftar mutasi kategori
 * - CTA Button: Tombol solid hijau "+ Catat Pengeluaran [Kategori]"
 */
export const BudgetDetailBottomSheet = ({
  visible = false,
  budget = null,
  onClose,
  onEdit,
  onAddExpense,
  onViewAll,
  onSelectTransaction,
  onChangeCycle,
}) => {
  const { riwayatTransaksi, preferences } = useAppStore();
  const cycleStartDay = normalizeCycleStartDay(preferences?.cycleStartDay);

  const range = getPeriodRange(cycleStartDay, 0);
  const { startSQL, nextStartSQL, remainingDays } = range;
  const categoryId = budget?.id;

  // Daftar transaksi pengeluaran kategori pada siklus aktif (reaktif dari SQLite store)
  const transactions = useMemo(() => {
    if (!categoryId || !riwayatTransaksi) return [];
    return riwayatTransaksi.filter((t) => {
      if (t.type !== 'expense' || t.category_id !== categoryId || !t.date) {
        return false;
      }
      const ymd = extractLocalSQLDate(t.date);
      return Boolean(ymd && ymd >= startSQL && ymd < nextStartSQL);
    });
  }, [categoryId, riwayatTransaksi, startSQL, nextStartSQL]);

  if (!visible || !budget) return null;

  const budgetLimit = Number(budget.budgetLimit) || 0;
  const spentAmount = Number(budget.spentAmount) || 0;
  const remaining =
    budget.remaining !== undefined
      ? Number(budget.remaining)
      : budgetLimit - spentAmount;
  const usageRatio =
    budget.usageRatio !== undefined
      ? Number(budget.usageRatio)
      : budgetLimit > 0
      ? Math.round((spentAmount / budgetLimit) * 100)
      : 0;

  const isOverBudget = remaining < 0 || usageRatio >= 100;
  const isWarning = !isOverBudget && usageRatio >= 80;
  const clampedProgress = Math.min(100, Math.max(0, usageRatio));

  // Pembulatan ke bawah batas aman harian ke kelipatan Rp 1.000 terdekat agar rapi & aman sebagai patokan
  let safeDailyBudget = 0;
  if (remaining > 0 && remainingDays > 0) {
    const rawDaily = Math.floor(remaining / remainingDays);
    if (rawDaily >= 10000) {
      safeDailyBudget = Math.floor(rawDaily / 1000) * 1000;
    } else if (rawDaily >= 1000) {
      safeDailyBudget = Math.floor(rawDaily / 100) * 100;
    } else {
      safeDailyBudget = rawDaily;
    }
  }

  // Tema status: Normal (< 80%), Warning (80% - 99%), Overbudget (>= 100%)
  let statusTheme = {
    barColor: '#059669',
    badgeBg: 'bg-emerald-50 border-emerald-100',
    badgeText: 'text-[#059669]',
    stripBg: 'bg-emerald-50/70 border-emerald-100/80',
    stripIcon: 'time-outline',
    stripIconColor: '#059669',
    stripText: 'text-[#047857]',
    stripMessage: `Batas aman: ${formatRupiah(safeDailyBudget)}/hari • Sisa ${remainingDays} hari`,
  };

  if (isOverBudget) {
    const overAmount = Math.abs(remaining);
    statusTheme = {
      barColor: '#EF4444',
      badgeBg: 'bg-rose-50 border-rose-100',
      badgeText: 'text-rose-600',
      stripBg: 'bg-rose-50/70 border-rose-100/80',
      stripIcon: 'alert-circle-outline',
      stripIconColor: '#E11D48',
      stripText: 'text-rose-700',
      stripMessage: `Melebihi budget ${formatRupiah(overAmount)} • Sisa ${remainingDays} hari`,
    };
  } else if (isWarning) {
    statusTheme = {
      barColor: '#F59E0B',
      badgeBg: 'bg-amber-50 border-amber-100',
      badgeText: 'text-amber-700',
      stripBg: 'bg-amber-50/70 border-amber-100/80',
      stripIcon: 'warning-outline',
      stripIconColor: '#D97706',
      stripText: 'text-amber-800',
      stripMessage: `Mendekati limit! Batas aman: ${formatRupiah(safeDailyBudget)}/hari • Sisa ${remainingDays} hari`,
    };
  }

  const isCustomCycle = cycleStartDay > 1;
  const formattedPeriodSubtitle = isCustomCycle
    ? `Periode ${formatPeriodLabel(range)}`
    : `Budget ${formatPeriodLabel(range)}`;
  const sectionExpenseTitle = isCustomCycle
    ? 'Pengeluaran Periode Ini'
    : 'Pengeluaran Bulan Ini';
  const emptyExpenseDescription = isCustomCycle
    ? 'Belum ada pengeluaran di kategori ini periode ini.'
    : 'Belum ada pengeluaran di kategori ini bulan ini.';
  const displayTransactions = transactions.slice(0, 5);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1 bg-slate-900/50 justify-end">
          <TouchableWithoutFeedback>
            <View className="bg-white rounded-t-[32px] px-5 pt-3 pb-8 shadow-2xl max-h-[90%]">
              {/* 1. Drag Handle Pill Indicator */}
              <View className="w-12 h-1.5 bg-slate-200 rounded-full self-center mb-3" />

              {/* 2. Header: Nama Kategori + Subtitle + Action Buttons */}
              <View className="flex-row items-center justify-between pb-3.5 mb-3 border-b border-slate-100">
                <View className="flex-1 mr-2">
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    className="font-outfit-bold text-[20px] font-bold text-slate-900"
                  >
                    {budget.name}
                  </Text>
                  <TouchableOpacity
                    activeOpacity={onChangeCycle ? 0.7 : 1}
                    disabled={!onChangeCycle}
                    onPress={onChangeCycle}
                    className="flex-row items-center mt-0.5 self-start"
                  >
                    <Text className="font-outfit text-[13px] text-slate-400">
                      {formattedPeriodSubtitle}
                    </Text>
                    {Boolean(onChangeCycle) && (
                      <Ionicons
                        name="chevron-down"
                        size={12}
                        color="#006A4E"
                        style={{ marginLeft: 4, marginTop: 1 }}
                      />
                    )}
                  </TouchableOpacity>
                </View>

                {/* Right Action Buttons: Edit (Pencil) & Tutup (X) */}
                <View className="flex-row items-center">
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => onEdit && onEdit(budget)}
                    hitSlop={6}
                    className="w-9 h-9 rounded-full bg-slate-100 items-center justify-center mr-2 active:bg-slate-200"
                  >
                    <Ionicons name="pencil" size={16} color="#475569" />
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={onClose}
                    hitSlop={6}
                    className="w-9 h-9 rounded-full bg-slate-100 items-center justify-center active:bg-slate-200"
                  >
                    <Ionicons name="close" size={18} color="#475569" />
                  </TouchableOpacity>
                </View>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 12 }}
              >
                {/* 3. Card Status Budget & Batas Aman Harian */}
                <View className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm mb-4">
                  {/* Baris Atas: Sisa Saldo & Badge Persentase */}
                  <View className="flex-row items-center justify-between">
                    <Text className="font-inter-bold text-[20px] font-bold text-slate-900">
                      {isOverBudget
                        ? `Lewat ${formatRupiah(Math.abs(remaining))}`
                        : `Sisa ${formatRupiah(remaining)}`}
                    </Text>
                    <View
                      className={`px-2.5 py-1 rounded-full border ${statusTheme.badgeBg}`}
                    >
                      <Text
                        className={`text-[11px] font-outfit-semibold font-semibold ${statusTheme.badgeText}`}
                      >
                        {usageRatio}% terpakai
                      </Text>
                    </View>
                  </View>

                  {/* Progress Bar Track & Fill */}
                  <View className="w-full h-2 rounded-full bg-slate-100 overflow-hidden my-3">
                    <View
                      className="h-full rounded-full"
                      style={{
                        width: `${clampedProgress}%`,
                        backgroundColor: statusTheme.barColor,
                      }}
                    />
                  </View>

                  {/* Terpakai vs Total Limit */}
                  <View className="flex-row items-center justify-between mb-3">
                    <Text className="text-[12px] font-outfit text-slate-500">
                      Terpakai {formatRupiah(spentAmount)}
                    </Text>
                    <Text className="text-[12px] font-outfit text-slate-500">
                      dari {formatRupiah(budgetLimit)}
                    </Text>
                  </View>

                  {/* Highlight Box: Batas Aman Harian / Peringatan Overbudget */}
                  <View
                    className={`rounded-xl p-2.5 flex-row items-center border ${statusTheme.stripBg}`}
                  >
                    <Ionicons
                      name={statusTheme.stripIcon}
                      size={16}
                      color={statusTheme.stripIconColor}
                      style={{ marginRight: 8 }}
                    />
                    <Text
                      className={`text-[12px] font-outfit-medium ${statusTheme.stripText}`}
                    >
                      {statusTheme.stripMessage}
                    </Text>
                  </View>
                </View>

                {/* 4. Section: Pengeluaran Bulan Ini / Periode Ini */}
                <View className="flex-row items-center justify-between mb-2.5">
                  <Text className="font-outfit-bold text-[16px] font-bold text-slate-900">
                    {sectionExpenseTitle}
                  </Text>
                  {displayTransactions.length > 0 && (
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => onViewAll && onViewAll(budget)}
                      className="py-1 px-1 -mr-1"
                    >
                      <Text className="font-outfit-semibold text-[13px] text-[#059669]">
                        Lihat Semua &gt;
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>

                {/* Kontainer Daftar Transaksi Minimalis */}
                <View className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden mb-5">
                  {displayTransactions.length === 0 ? (
                    <EmptyState
                      variant="plain"
                      icon="receipt-outline"
                      title="Belum Ada Pengeluaran"
                      description={emptyExpenseDescription}
                    />
                  ) : (
                    displayTransactions.map((tx, index) => {
                      const isLast = index === displayTransactions.length - 1;
                      const title = tx.note || tx.category_name || 'Pengeluaran';
                      const subtitle = `${tx.wallet_name || 'Dompet'} • ${formatShortDateID(
                        tx.date
                      )}`;

                      return (
                        <TouchableOpacity
                          key={tx.id || index}
                          activeOpacity={0.7}
                          onPress={() =>
                            onSelectTransaction && onSelectTransaction(tx)
                          }
                          className={`py-3.5 px-4 flex-row items-center justify-between ${
                            !isLast ? 'border-b border-slate-100' : ''
                          }`}
                        >
                          {/* Sisi Kiri: Info Transaksi Bersih */}
                          <View className="flex-1 mr-3">
                            <Text
                              numberOfLines={1}
                              ellipsizeMode="tail"
                              className="font-outfit-bold text-[15px] font-bold text-slate-900"
                            >
                              {title}
                            </Text>
                            <Text
                              numberOfLines={1}
                              ellipsizeMode="tail"
                              className="font-outfit text-[12px] text-slate-400 mt-0.5"
                            >
                              {subtitle}
                            </Text>
                          </View>

                          {/* Sisi Kanan: Nominal Rupiah (Konsisten Merah) */}
                          <Text className="font-inter-bold text-[15px] font-bold text-[#F43F5E]">
                            -Rp {formatRupiah(tx.amount, false)}
                          </Text>
                        </TouchableOpacity>
                      );
                    })
                  )}
                </View>

                {/* 5. Bottom Action Button: + Catat Pengeluaran [Kategori] */}
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => onAddExpense && onAddExpense(budget)}
                  className="bg-[#059669] rounded-2xl py-3.5 px-4 items-center justify-center flex-row shadow-sm active:bg-emerald-700"
                >
                  <Ionicons
                    name="add"
                    size={18}
                    color="#FFFFFF"
                    style={{ marginRight: 4 }}
                  />
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    className="font-outfit-bold text-[15px] font-bold text-white flex-shrink text-center"
                  >
                    {budget.name && budget.name.length > 15
                      ? 'Catat Pengeluaran'
                      : `Catat Pengeluaran ${budget.name}`}
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default BudgetDetailBottomSheet;
