import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '../../store';
import { useReduceMotion, useAdaptiveLayout } from '../../hooks';
import { getPeriodRange, normalizeCycleStartDay } from '../../utils';
import { colors } from '../../theme/colors';

const DAY_ROWS = [
  [1, 2, 3, 4, 5, 6, 7],
  [8, 9, 10, 11, 12, 13, 14],
  [15, 16, 17, 18, 19, 20, 21],
  [22, 23, 24, 25, 26, 27, 28],
  [29, 30, 31, null, null, null, null],
];

const CycleStartContent = ({
  initialDay,
  showConfirmModal,
  setShowConfirmModal,
  isSaving,
  setIsSaving,
  onClose,
  onCloseAfterSave,
  onSaved,
}) => {
  const setCycleStartDay = useAppStore((state) => state.setCycleStartDay);
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { sheetContainerStyle } = useAdaptiveLayout();
  const normalizedInitialDay = normalizeCycleStartDay(initialDay);
  const [selectedDay, setSelectedDay] = useState(normalizedInitialDay);

  const hasChanges = selectedDay !== normalizedInitialDay;
  const isSubmitDisabled = isSaving || !hasChanges;

  const currentRange = useMemo(
    () => getPeriodRange(normalizedInitialDay, 0),
    [normalizedInitialDay]
  );
  const previewRange = useMemo(
    () => getPeriodRange(selectedDay, 0),
    [selectedDay]
  );

  const handleConfirmSave = async () => {
    if (isSaving) return;
    try {
      setIsSaving(true);
      await setCycleStartDay(selectedDay);
      if (onSaved) onSaved(selectedDay);
      if (onCloseAfterSave) onCloseAfterSave();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View className="flex-1 justify-end bg-slate-900/50">
      <TouchableWithoutFeedback
        onPress={() => {
          if (!isSaving && !showConfirmModal && onClose) onClose();
        }}
      >
        <View className="flex-1" />
      </TouchableWithoutFeedback>

      <View
        style={[
          { paddingBottom: Math.max(insets.bottom + 20, 24) },
          sheetContainerStyle,
        ]}
        className="bg-white dark:bg-slate-900 rounded-t-[28px] px-5 pt-3 shadow-2xl border-t border-slate-100 dark:border-slate-800"
      >
        {/* Drag Handle Indicator */}
        <View className="w-11 h-1 bg-slate-200 dark:bg-slate-700 rounded-full self-center mb-4" />

        {/* Header */}
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-1 pr-3">
            <Text className="font-outfit-bold text-[18px] font-bold text-slate-900 dark:text-slate-50">
              Siklus Bulanan
            </Text>
            <Text className="font-outfit text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5">
              Pilih tanggal awal periode keuanganmu
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Tutup"
            hitSlop={10}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center active:bg-slate-200 dark:active:bg-slate-700"
          >
            <Ionicons name="close" size={17} color={isDark ? '#CBD5E1' : '#64748B'} />
          </TouchableOpacity>
        </View>

        {/* Grid Tanggal 1–31 (7 kolom) */}
        <View className="gap-y-2.5 mb-4">
          {DAY_ROWS.map((row, rowIdx) => (
            <View key={rowIdx} className="flex-row gap-x-2">
              {row.map((day, colIdx) => {
                if (!day) {
                  return <View key={`empty-${rowIdx}-${colIdx}`} className="flex-1" />;
                }
                const isSelected = selectedDay === day;
                return (
                  <TouchableOpacity
                    key={day}
                    activeOpacity={0.75}
                    onPress={() => setSelectedDay(day)}
                    accessibilityRole="button"
                    accessibilityLabel={`Tanggal ${day}`}
                    accessibilityState={{ selected: isSelected }}
                    className={`flex-1 h-11 rounded-[14px] border items-center justify-center ${
                      isSelected
                        ? 'bg-brand border-brand'
                        : 'bg-white dark:bg-slate-800 border-slate-200/80 dark:border-slate-700 active:bg-slate-50 dark:active:bg-slate-700'
                    }`}
                    style={
                      isSelected
                        ? {
                            shadowColor: colors.brand,
                            shadowOffset: { width: 0, height: 3 },
                            shadowOpacity: 0.25,
                            shadowRadius: 6,
                            elevation: 4,
                          }
                        : {
                            shadowColor: '#0F172A',
                            shadowOffset: { width: 0, height: 1 },
                            shadowOpacity: 0.04,
                            shadowRadius: 2,
                            elevation: 1,
                          }
                    }
                  >
                    <Text
                      className={`text-[13.5px] tabular-nums ${
                        isSelected
                          ? 'font-numeric-bold font-bold tabular-nums text-white'
                          : 'font-numeric-semibold font-semibold tabular-nums text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>

        {/* Kartu Live Preview */}
        <View className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800 rounded-[18px] px-3.5 py-3 flex-row items-center justify-between">
          <View
            className="w-10 h-10 rounded-full bg-white dark:bg-slate-900 border border-emerald-100 dark:border-emerald-800 items-center justify-center mr-3"
            style={{
              shadowColor: colors.brand,
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.06,
              shadowRadius: 3,
              elevation: 1,
            }}
          >
            <Ionicons name="calendar-outline" size={18} color={isDark ? '#34D399' : colors.brand} />
          </View>

          <View className="flex-1 pr-2">
            <Text className="font-outfit-medium text-[11.5px] font-medium text-primary dark:text-emerald-400">
              Periode aktif saat ini
            </Text>
            <Text
              numberOfLines={1}
              className="font-numeric-bold text-[14px] font-bold tabular-nums text-slate-900 dark:text-slate-50 mt-0.5"
            >
              {previewRange.rangeWithYearLabel}
            </Text>
          </View>

          <View className="bg-emerald-100/90 dark:bg-emerald-950/80 border border-emerald-200/70 dark:border-emerald-800 px-2.5 py-1 rounded-full">
            <Text className="font-numeric-bold text-[11px] font-bold tabular-nums text-brand dark:text-emerald-300">
              {previewRange.totalDays} Hari
            </Text>
          </View>
        </View>

        {/* Catatan Penyesuaian Bulan Pendek */}
        <View className="flex-row items-start mt-3 mb-5 px-0.5">
          <Ionicons
            name="information-circle-outline"
            size={15}
            color="#64748B"
            style={{ marginTop: 1.5, marginRight: 6 }}
          />
          <Text className="flex-1 font-outfit text-[11.5px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Jika bulan lebih pendek (mis. Februari), periode otomatis menyesuaikan ke hari terakhir bulan tersebut.
          </Text>
        </View>

        {/* Tombol CTA Simpan */}
        <TouchableOpacity
          activeOpacity={isSubmitDisabled ? 1 : 0.85}
          disabled={isSubmitDisabled}
          onPress={() => setShowConfirmModal(true)}
          className={`w-full py-3.5 rounded-2xl items-center justify-center ${
            isSubmitDisabled ? 'bg-slate-200 dark:bg-slate-800' : 'bg-brand active:bg-brand-pressed'
          }`}
          style={
            !isSubmitDisabled
              ? {
                  shadowColor: colors.brand,
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.22,
                  shadowRadius: 8,
                  elevation: 4,
                }
              : undefined
          }
        >
          <Text
            className={`font-outfit-bold text-[14.5px] font-bold ${
              isSubmitDisabled ? 'text-slate-400 dark:text-slate-500' : 'text-white'
            }`}
          >
            {isSaving ? 'Menyimpan...' : 'Simpan Pengaturan'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Modal Konfirmasi Perubahan Siklus Bulanan */}
      {showConfirmModal && (
        <View className="absolute inset-0 bg-slate-900/55 items-center justify-center p-6">
          <TouchableWithoutFeedback
            onPress={() => {
              if (!isSaving) setShowConfirmModal(false);
            }}
          >
            <View className="absolute inset-0" />
          </TouchableWithoutFeedback>

          <View className="bg-white dark:bg-slate-900 rounded-[24px] p-6 w-full max-w-[360px] shadow-2xl border border-slate-100 dark:border-slate-800">
            <Text className="font-outfit-bold text-[17px] font-bold text-slate-900 dark:text-slate-50 text-center mb-2">
              Ubah Siklus Bulanan?
            </Text>

            <Text className="font-outfit text-[13px] text-slate-500 dark:text-slate-400 text-center leading-relaxed mb-4">
              Pengelompokan periode di Budget, Riwayat, dan Analitik akan dihitung ulang otomatis tanpa menghapus atau mengubah transaksi apa pun.
            </Text>

            {/* Ringkasan Perbandingan Siklus Lama -> Baru */}
            <View className="bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-2xl p-3.5 mb-5 flex-row items-center justify-between">
              <View className="flex-1 items-center">
                <Text className="font-outfit text-[11px] text-slate-400">
                  Saat Ini
                </Text>
                <Text className="font-numeric-bold text-[14px] font-bold tabular-nums text-slate-700 dark:text-slate-200 mt-0.5">
                  Tgl {normalizedInitialDay}
                </Text>
                <Text
                  numberOfLines={1}
                  className="font-numeric text-[11px] tabular-nums text-slate-400 mt-0.5"
                >
                  {currentRange.compactRangeLabel}
                </Text>
              </View>

              <Ionicons
                name="arrow-forward"
                size={16}
                color={isDark ? '#34D399' : colors.brand}
                style={{ marginHorizontal: 8 }}
              />

              <View className="flex-1 items-center">
                <Text className="font-outfit-semibold text-[11px] font-semibold text-brand dark:text-emerald-400">
                  Baru
                </Text>
                <Text className="font-numeric-bold text-[14px] font-bold tabular-nums text-brand dark:text-emerald-400 mt-0.5">
                  Tgl {selectedDay}
                </Text>
                <Text
                  numberOfLines={1}
                  className="font-numeric-medium text-[11px] tabular-nums text-primary dark:text-emerald-300 mt-0.5"
                >
                  {previewRange.compactRangeLabel}
                </Text>
              </View>
            </View>

            <View className="flex-row gap-x-2.5">
              <TouchableOpacity
                onPress={() => setShowConfirmModal(false)}
                disabled={isSaving}
                activeOpacity={0.8}
                className="flex-1 bg-slate-100 dark:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700 py-3 rounded-xl items-center justify-center"
              >
                <Text className="font-outfit-bold text-[14px] font-bold text-slate-600 dark:text-slate-200">
                  Batal
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleConfirmSave}
                disabled={isSaving}
                activeOpacity={0.85}
                className={`flex-1 py-3 rounded-xl items-center justify-center ${
                  isSaving ? 'bg-slate-400' : 'bg-brand active:bg-brand-pressed'
                }`}
              >
                <Text className="font-outfit-bold text-[14px] font-bold text-white">
                  {isSaving ? 'Menyimpan...' : 'Ya, Ubah'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

/**
 * Bottom Sheet untuk memilih tanggal mulai Siklus Bulanan (1..31).
 */
export const CycleStartBottomSheet = ({ visible, onClose, onSaved }) => {
  const cycleStartDay = useAppStore(
    (state) => state.preferences?.cycleStartDay ?? 1
  );
  const reduceMotion = useReduceMotion();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  if (!visible) return null;

  const handleClose = () => {
    if (isSaving) return;
    setShowConfirmModal(false);
    if (onClose) onClose();
  };

  const handleCloseAfterSave = () => {
    setIsSaving(false);
    setShowConfirmModal(false);
    if (onClose) onClose();
  };

  const handleRequestClose = () => {
    if (isSaving) return;
    if (showConfirmModal) {
      setShowConfirmModal(false);
      return;
    }
    if (onClose) onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'fade' : 'slide'}
      onRequestClose={handleRequestClose}
    >
      <CycleStartContent
        key={`cycle-${visible}-${cycleStartDay}`}
        initialDay={cycleStartDay}
        showConfirmModal={showConfirmModal}
        setShowConfirmModal={setShowConfirmModal}
        isSaving={isSaving}
        setIsSaving={setIsSaving}
        onClose={handleClose}
        onCloseAfterSave={handleCloseAfterSave}
        onSaved={onSaved}
      />
    </Modal>
  );
};

export default CycleStartBottomSheet;
