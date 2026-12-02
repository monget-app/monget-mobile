import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MONTH_NAMES_ID, formatYearMonthLabelID } from '../../utils';

const MONTH_ROWS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [9, 10, 11],
];

const PeriodPickerContent = ({
  title,
  subtitle,
  includeAllOption,
  selectedYearMonth,
  monthCounts,
  totalCount,
  minYear,
  maxYear,
  onSelectPeriod,
  onClose,
}) => {
  const initialYear = useMemo(() => {
    if (selectedYearMonth && /^\d{4}-\d{2}$/.test(selectedYearMonth)) {
      return parseInt(selectedYearMonth.slice(0, 4), 10);
    }
    return maxYear;
  }, [selectedYearMonth, maxYear]);

  const [displayYear, setDisplayYear] = useState(initialYear);

  const yearTotalCount = useMemo(() => {
    const prefix = `${displayYear}-`;
    return Object.entries(monthCounts).reduce(
      (sum, [ym, count]) => (ym.startsWith(prefix) ? sum + count : sum),
      0
    );
  }, [displayYear, monthCounts]);

  const isAllSelected = includeAllOption && !selectedYearMonth;
  const canGoPrev = displayYear > minYear;
  const canGoNext = displayYear < maxYear;

  const handleSelectMonth = (monthIndex) => {
    const ym = `${displayYear}-${String(monthIndex + 1).padStart(2, '0')}`;
    if (onSelectPeriod) {
      onSelectPeriod({
        yearMonth: ym,
        label: formatYearMonthLabelID(ym),
      });
    }
    if (onClose) onClose();
  };

  return (
    <TouchableWithoutFeedback onPress={onClose}>
      <View className="flex-1 justify-end bg-slate-900/50">
        <TouchableWithoutFeedback onPress={() => {}}>
          <View className="bg-white rounded-t-[28px] px-6 pt-4 pb-8 shadow-2xl border-t border-slate-100">
            {/* Drag Handle Indicator */}
            <View className="w-10 h-1.5 bg-slate-200 rounded-full self-center mb-4" />

            {/* Header */}
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-1 pr-3">
                <Text className="font-outfit-bold text-[18px] font-bold text-slate-900">
                  {title}
                </Text>
                {Boolean(subtitle) && (
                  <Text className="font-outfit text-[12px] text-slate-500 mt-0.5">
                    {subtitle}
                  </Text>
                )}
              </View>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={onClose}
                className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center active:bg-slate-200"
              >
                <Ionicons name="close" size={18} color="#64748B" />
              </TouchableOpacity>
            </View>

            {/* Quick Option: Semua Periode (Riwayat) */}
            {includeAllOption && (
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => {
                  if (onSelectPeriod) {
                    onSelectPeriod({ yearMonth: null, label: 'Semua Periode' });
                  }
                  if (onClose) onClose();
                }}
                className={`px-4 py-3 rounded-2xl border flex-row items-center justify-between mb-4 ${
                  isAllSelected
                    ? 'bg-emerald-50/70 border-[#006A4E]'
                    : 'bg-white border-slate-200/80 active:bg-slate-50'
                }`}
              >
                <View className="flex-row items-center flex-1 mr-3">
                  <View
                    className={`w-9 h-9 rounded-xl items-center justify-center mr-3 ${
                      isAllSelected
                        ? 'bg-emerald-100/80 border border-emerald-200/70'
                        : 'bg-slate-50 border border-slate-200/60'
                    }`}
                  >
                    <Ionicons
                      name="albums-outline"
                      size={18}
                      color={isAllSelected ? '#006A4E' : '#64748B'}
                    />
                  </View>
                  <View className="flex-1">
                    <Text
                      className={`font-outfit-bold text-[14px] font-bold ${
                        isAllSelected ? 'text-[#006A4E]' : 'text-slate-900'
                      }`}
                    >
                      Semua Periode
                    </Text>
                    <Text className="font-inter text-[11px] text-slate-400">
                      {totalCount > 0
                        ? `${totalCount} total transaksi`
                        : 'Seluruh riwayat transaksi'}
                    </Text>
                  </View>
                </View>

                {isAllSelected ? (
                  <Ionicons name="checkmark-circle" size={20} color="#006A4E" />
                ) : (
                  <View className="w-5 h-5 rounded-full border border-slate-300 bg-white" />
                )}
              </TouchableOpacity>
            )}

            {/* Year Stepper Bar (Skalabel untuk data bertahun-tahun) */}
            <View className="flex-row items-center justify-between bg-slate-50 border border-slate-200/80 rounded-2xl p-1.5 mb-3">
              <TouchableOpacity
                activeOpacity={0.7}
                disabled={!canGoPrev}
                onPress={() => setDisplayYear((y) => Math.max(minYear, y - 1))}
                className={`w-9 h-9 rounded-xl bg-white border border-slate-200/70 items-center justify-center ${
                  !canGoPrev ? 'opacity-35' : 'active:bg-slate-100'
                }`}
              >
                <Ionicons name="chevron-back" size={18} color="#334155" />
              </TouchableOpacity>

              <View className="items-center">
                <Text className="font-inter-bold text-[15px] font-bold text-slate-900">
                  {displayYear}
                </Text>
                <Text className="font-inter text-[10.5px] text-slate-400">
                  {yearTotalCount > 0
                    ? `${yearTotalCount} transaksi`
                    : 'Belum ada transaksi'}
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.7}
                disabled={!canGoNext}
                onPress={() => setDisplayYear((y) => Math.min(maxYear, y + 1))}
                className={`w-9 h-9 rounded-xl bg-white border border-slate-200/70 items-center justify-center ${
                  !canGoNext ? 'opacity-35' : 'active:bg-slate-100'
                }`}
              >
                <Ionicons name="chevron-forward" size={18} color="#334155" />
              </TouchableOpacity>
            </View>

            {/* Compact 3x4 Month Grid */}
            <View className="gap-y-2">
              {MONTH_ROWS.map((row, rowIdx) => (
                <View key={rowIdx} className="flex-row gap-x-2">
                  {row.map((monthIdx) => {
                    const ym = `${displayYear}-${String(monthIndexPad(monthIdx))}`;
                    const count = monthCounts[ym] || 0;
                    const isSelected = selectedYearMonth === ym;

                    return (
                      <TouchableOpacity
                        key={ym}
                        activeOpacity={0.75}
                        onPress={() => handleSelectMonth(monthIdx)}
                        className={`flex-1 min-h-[54px] px-1.5 py-2.5 rounded-2xl border items-center justify-center ${
                          isSelected
                            ? 'bg-[#006A4E] border-[#006A4E]'
                            : count > 0
                            ? 'bg-white border-slate-200/90 active:bg-slate-50'
                            : 'bg-slate-50/70 border-slate-200/60 active:bg-slate-100'
                        }`}
                      >
                        <Text
                          numberOfLines={1}
                          className={`font-outfit-bold text-[13px] font-bold ${
                            isSelected
                              ? 'text-white'
                              : count > 0
                              ? 'text-slate-800'
                              : 'text-slate-400'
                          }`}
                        >
                          {MONTH_NAMES_ID[monthIdx]}
                        </Text>
                        {count > 0 && (
                          <Text
                            numberOfLines={1}
                            className={`font-inter text-[10px] mt-0.5 ${
                              isSelected ? 'text-emerald-100' : 'text-[#059669]'
                            }`}
                          >
                            {count} catatan
                          </Text>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}
            </View>
          </View>
        </TouchableWithoutFeedback>
      </View>
    </TouchableWithoutFeedback>
  );
};

const monthIndexPad = (idx) => String(idx + 1).padStart(2, '0');

/**
 * Reusable compact Year + 12-Month Grid Bottom Sheet picker.
 * Skalabel untuk riwayat bertahun-tahun dengan tinggi sheet tetap ringkas.
 */
export const PeriodPickerBottomSheet = ({
  visible,
  title = 'Pilih Periode',
  subtitle = 'Pilih bulan atau tampilkan seluruh riwayat.',
  includeAllOption = false,
  selectedYearMonth = null,
  monthCounts = {},
  totalCount = 0,
  minYear,
  maxYear,
  onSelectPeriod,
  onClose,
}) => {
  if (!visible) return null;

  const currentYear = new Date().getFullYear();
  const effectiveMinYear = minYear ?? currentYear - 1;
  const effectiveMaxYear = maxYear ?? currentYear;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <PeriodPickerContent
        key={`${visible}-${selectedYearMonth || 'all'}-${effectiveMaxYear}`}
        title={title}
        subtitle={subtitle}
        includeAllOption={includeAllOption}
        selectedYearMonth={selectedYearMonth}
        monthCounts={monthCounts}
        totalCount={totalCount}
        minYear={effectiveMinYear}
        maxYear={effectiveMaxYear}
        onSelectPeriod={onSelectPeriod}
        onClose={onClose}
      />
    </Modal>
  );
};

export default PeriodPickerBottomSheet;
