import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  formatYearMonthLabelID,
  getCycleRangeForYearMonth,
  getCycleYearMonthForDate,
  handleExportReport,
  MONTH_NAMES_ID,
  MONTH_SHORT_NAMES_ID,
  normalizeCycleStartDay,
  shiftYearMonth,
} from '../../utils';
import { useAppStore } from '../../store';
import { useReduceMotion, useAdaptiveLayout } from '../../hooks';
import { getTransactionCountForExport } from '../../database';
import { getThemeColors } from '../../theme/colors';

const formatDateISO = (d) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatDateDisplay = (dateStr) => {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export const ExportReportModal = ({ visible, onClose }) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = getThemeColors(isDark);
  const insets = useSafeAreaInsets();
  const { sheetContainerStyle } = useAdaptiveLayout();
  const reduceMotion = useReduceMotion();
  const showToast = useAppStore((state) => state.showToast);
  const cycleStartDay = normalizeCycleStartDay(
    useAppStore((state) => state.preferences?.cycleStartDay)
  );
  const [selectedFormat, setSelectedFormat] = useState('csv'); // 'csv' | 'pdf'
  const [selectedPeriod, setSelectedPeriod] = useState('current'); // 'current' | 'previous' | 'custom' | 'all'
  const [isExporting, setIsExporting] = useState(false);
  const [txCount, setTxCount] = useState(0);
  const [isCountLoading, setIsCountLoading] = useState(true);

  // Default dates
  const now = new Date();
  const todayISO = formatDateISO(now);
  const firstDayOfMonthISO = formatDateISO(new Date(now.getFullYear(), now.getMonth(), 1));

  // Custom date range state
  const [customStart, setCustomStart] = useState(firstDayOfMonthISO);
  const [customEnd, setCustomEnd] = useState(todayISO);
  const [activePreset, setActivePreset] = useState(null); // null | 7 | 30 | 90

  // Date picker calendar modal state
  const [activePicker, setActivePicker] = useState(null); // null | 'start' | 'end'
  const [calendarDate, setCalendarDate] = useState(new Date());

  const currentYM = getCycleYearMonthForDate(now, cycleStartDay);
  const prevYM = shiftYearMonth(currentYM, -1);
  const currentRange = getCycleRangeForYearMonth(currentYM, cycleStartDay);
  const prevRange = getCycleRangeForYearMonth(prevYM, cycleStartDay);

  const currentMonthLabel = formatYearMonthLabelID(currentYM);
  const prevMonthLabel = formatYearMonthLabelID(prevYM);
  const currentMonthShort =
    MONTH_SHORT_NAMES_ID[parseInt(currentYM.slice(5, 7), 10) - 1] || currentYM;
  const prevMonthShort =
    MONTH_SHORT_NAMES_ID[parseInt(prevYM.slice(5, 7), 10) - 1] || prevYM;

  const periodOptions = useMemo(
    () => [
      {
        id: 'current',
        ym: currentYM,
        startDate: cycleStartDay > 1 ? currentRange.startYMD : null,
        endDate: cycleStartDay > 1 ? currentRange.endYMD : null,
        label:
          cycleStartDay > 1
            ? `Periode Ini (${currentRange.shortRangeLabel})`
            : `Bulan Ini (${currentMonthShort})`,
        fullLabel:
          cycleStartDay > 1
            ? `Periode Ini (${currentRange.shortRangeLabel})`
            : `Bulan Ini (${currentMonthLabel})`,
      },
      {
        id: 'previous',
        ym: prevYM,
        startDate: cycleStartDay > 1 ? prevRange.startYMD : null,
        endDate: cycleStartDay > 1 ? prevRange.endYMD : null,
        label:
          cycleStartDay > 1
            ? `Periode Lalu (${prevRange.shortRangeLabel})`
            : `Bulan Lalu (${prevMonthShort})`,
        fullLabel:
          cycleStartDay > 1
            ? `Periode Lalu (${prevRange.shortRangeLabel})`
            : `Bulan Lalu (${prevMonthLabel})`,
      },
      {
        id: 'custom',
        label: 'Pilih Tanggal',
        fullLabel: 'Pilih Tanggal',
      },
      {
        id: 'all',
        ym: 'all',
        label: 'Semua Riwayat',
        fullLabel: 'Semua Riwayat',
      },
    ],
    [
      currentYM,
      prevYM,
      cycleStartDay,
      currentRange.startYMD,
      currentRange.endYMD,
      currentRange.shortRangeLabel,
      prevRange.startYMD,
      prevRange.endYMD,
      prevRange.shortRangeLabel,
      currentMonthShort,
      prevMonthShort,
      currentMonthLabel,
      prevMonthLabel,
    ]
  );

  // Hitung cepat jumlah transaksi (real-time preview) saat modal terbuka / periode berganti
  useEffect(() => {
    let isMounted = true;
    const fetchCount = async () => {
      try {
        setIsCountLoading(true);
        let count = 0;
        if (selectedPeriod === 'custom') {
          count = await getTransactionCountForExport(null, customStart, customEnd);
        } else if (selectedPeriod === 'all') {
          count = await getTransactionCountForExport('all');
        } else {
          const activeOption = periodOptions.find((p) => p.id === selectedPeriod);
          if (activeOption?.startDate && activeOption?.endDate) {
            count = await getTransactionCountForExport(
              null,
              activeOption.startDate,
              activeOption.endDate
            );
          } else {
            count = await getTransactionCountForExport(activeOption?.ym || 'all');
          }
        }
        if (isMounted) {
          setTxCount(count);
        }
      } catch (err) {
        console.error('Error fetching export count:', err);
      } finally {
        if (isMounted) {
          setIsCountLoading(false);
        }
      }
    };

    if (visible) {
      fetchCount();
    }

    return () => {
      isMounted = false;
    };
  }, [visible, selectedPeriod, customStart, customEnd, periodOptions]);

  const formatOptions = [
    {
      id: 'csv',
      title: 'Format Spreadsheet (.CSV)',
      desc: 'Cocok untuk diolah lebih lanjut di Excel atau Google Sheets.',
      icon: 'document-text',
      iconColor: theme.brandAccent,
      iconBg: 'bg-emerald-100 dark:bg-emerald-950/70',
    },
    {
      id: 'pdf',
      title: 'Laporan Ringkas (.PDF)',
      desc: 'Ringkasan arus kas & daftar transaksi rapi siap cetak.',
      icon: 'receipt',
      iconColor: theme.dangerAccent,
      iconBg: 'bg-rose-100 dark:bg-rose-950/70',
    },
  ];

  // Quick preset helper for custom date range
  const applyPreset = (days) => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - (days - 1));
    setCustomStart(formatDateISO(start));
    setCustomEnd(formatDateISO(end));
    setActivePreset(days);
  };

  const handleOpenPicker = (type) => {
    const targetISO = type === 'start' ? customStart : customEnd;
    const [y, m, d] = targetISO.split('-').map(Number);
    setCalendarDate(new Date(y, m - 1, d));
    setActivePicker(type);
  };

  const handleSelectDate = (dayNum) => {
    setActivePreset(null); // Otomatis netral saat tanggal diubah manual
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const selected = formatDateISO(new Date(year, month, dayNum));

    if (activePicker === 'start') {
      setCustomStart(selected);
      // Jika tanggal mulai melebihi tanggal akhir, sesuaikan tanggal akhir
      if (selected > customEnd) {
        setCustomEnd(selected);
      }
    } else {
      setCustomEnd(selected);
      // Jika tanggal akhir lebih awal dari tanggal mulai, sesuaikan tanggal mulai
      if (selected < customStart) {
        setCustomStart(selected);
      }
    }
    setActivePicker(null);
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      let res;

      if (selectedPeriod === 'custom') {
        const label = `${formatDateDisplay(customStart)} - ${formatDateDisplay(customEnd)}`;
        res = await handleExportReport({
          format: selectedFormat,
          yearMonth: null,
          startDate: customStart,
          endDate: customEnd,
          periodLabel: label,
        });
      } else if (selectedPeriod === 'all') {
        res = await handleExportReport({
          format: selectedFormat,
          yearMonth: 'all',
          startDate: null,
          endDate: null,
          periodLabel: 'Semua Riwayat',
        });
      } else {
        const activeOption = periodOptions.find((p) => p.id === selectedPeriod);
        res = await handleExportReport({
          format: selectedFormat,
          yearMonth:
            activeOption?.startDate && activeOption?.endDate
              ? null
              : activeOption?.ym || 'all',
          startDate: activeOption?.startDate || null,
          endDate: activeOption?.endDate || null,
          periodLabel: activeOption?.fullLabel || activeOption?.label || 'Laporan Transaksi',
        });
      }

      if (res.success) {
        if (onClose) onClose();
      } else {
        showToast(res.message || 'Gagal mengekspor laporan.', 'error');
      }
    } catch {
      showToast('Gagal menyusun file laporan. Coba lagi sebentar lagi.', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  // Calendar render helpers
  const calendarYear = calendarDate.getFullYear();
  const calendarMonthIdx = calendarDate.getMonth();
  const daysInMonth = new Date(calendarYear, calendarMonthIdx + 1, 0).getDate();
  const firstDayOfWeek = new Date(calendarYear, calendarMonthIdx, 1).getDay();

  return (
    <>
      <Modal
        visible={visible}
        transparent
        animationType={reduceMotion ? 'fade' : 'slide'}
        onRequestClose={onClose}
      >
        <TouchableWithoutFeedback onPress={onClose}>
          <View className="flex-1 bg-slate-900/50 justify-end">
            <TouchableWithoutFeedback>
              <View
                style={[
                  { maxHeight: '90%', paddingBottom: Math.max(insets.bottom + 20, 24) },
                  sheetContainerStyle,
                ]}
                className="bg-white dark:bg-slate-900 border-t border-transparent dark:border-slate-800 rounded-t-[32px] px-5 pt-3 shadow-2xl flex-col"
              >
                {/* Drag Handle Bar */}
                <View className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full self-center mb-3" />

                {/* Header Modal */}
                <View className="flex-row items-center justify-between pb-1">
                  <Text className="text-[18px] font-outfit-bold font-bold text-slate-900 dark:text-slate-50">
                    Ekspor Laporan
                  </Text>
                  <TouchableOpacity
                    onPress={onClose}
                    accessibilityRole="button"
                    accessibilityLabel="Tutup"
                    hitSlop={8}
                    className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center"
                  >
                    <Ionicons name="close" size={18} color={theme.iconSecondary} />
                  </TouchableOpacity>
                </View>

                <Text className="text-[12px] font-outfit text-slate-400 mb-4 leading-relaxed">
                  Pilih rentang waktu dan format file laporan transaksimu.
                </Text>

                <ScrollView
                  showsVerticalScrollIndicator={false}
                  style={{ flexShrink: 1 }}
                  className="mb-2"
                >
                  {/* 1. Pilih Rentang Waktu (Chip Pilihan Grid 2x2 Simetris) */}
                  <Text className="text-[11px] font-outfit-bold font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                    PILIH RENTANG WAKTU
                  </Text>

                  <View className="flex-row flex-wrap justify-between gap-y-2.5 mb-3">
                    {periodOptions.map((opt) => {
                      const isSelected = selectedPeriod === opt.id;
                      return (
                        <TouchableOpacity
                          key={opt.id}
                          activeOpacity={0.7}
                          onPress={() => {
                            setSelectedPeriod(opt.id);
                            if (opt.id !== 'custom') {
                              setActivePreset(null);
                            }
                          }}
                          className={`w-[48.5%] py-2.5 px-3 rounded-2xl border items-center justify-center ${
                            isSelected
                              ? 'bg-brand border-brand'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200/90 dark:border-slate-700 active:bg-slate-100 dark:active:bg-slate-700'
                          }`}
                        >
                          <Text
                            numberOfLines={1}
                            className={`text-[12px] font-outfit-bold font-bold ${
                              isSelected ? 'text-white' : 'text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {opt.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {/* Kustom Tanggal: Jika dipilih, tampilkan kartu tanggal & preset */}
                  {selectedPeriod === 'custom' && (
                    <View className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200/90 dark:border-slate-700 rounded-2xl p-3.5 mb-4">
                      {/* Presets cepat dengan state aktif */}
                      <View className="flex-row items-center gap-x-2 mb-3">
                        {[
                          { days: 7, label: '7 Hari Terakhir' },
                          { days: 30, label: '30 Hari Terakhir' },
                          { days: 90, label: '3 Bulan' },
                        ].map((p) => {
                          const isPresetActive = activePreset === p.days;
                          return (
                            <TouchableOpacity
                              key={p.days}
                              activeOpacity={0.7}
                              onPress={() => applyPreset(p.days)}
                              className={`px-2.5 py-1 rounded-lg border ${
                                isPresetActive
                                  ? 'bg-emerald-50 dark:bg-emerald-950/70 border-brand dark:border-emerald-500'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 active:bg-slate-100 dark:active:bg-slate-800'
                              }`}
                            >
                              <Text
                                className={`text-[11px] font-outfit-bold font-bold ${
                                  isPresetActive ? 'text-brand dark:text-emerald-300' : 'text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {p.label}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>

                      {/* Baris Tanggal Mulai & Tanggal Akhir */}
                      <View className="flex-row items-center gap-x-2">
                        {/* Box Dari */}
                        <TouchableOpacity
                          onPress={() => handleOpenPicker('start')}
                          activeOpacity={0.7}
                          className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                        >
                          <Text className="text-[11px] font-outfit-bold text-slate-400 uppercase tracking-wider mb-0.5">
                            Dari Tanggal
                          </Text>
                          <View className="flex-row items-center justify-between">
                            <Text className="text-[12.5px] font-outfit-bold text-slate-800 dark:text-slate-100">
                              {formatDateDisplay(customStart)}
                            </Text>
                            <Ionicons name="calendar-outline" size={14} color={theme.brandAccent} />
                          </View>
                        </TouchableOpacity>

                        <Ionicons name="arrow-forward" size={15} color="#94A3B8" />

                        {/* Box Sampai */}
                        <TouchableOpacity
                          onPress={() => handleOpenPicker('end')}
                          activeOpacity={0.7}
                          className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                        >
                          <Text className="text-[11px] font-outfit-bold text-slate-400 uppercase tracking-wider mb-0.5">
                            Sampai Tanggal
                          </Text>
                          <View className="flex-row items-center justify-between">
                            <Text className="text-[12.5px] font-outfit-bold text-slate-800 dark:text-slate-100">
                              {formatDateDisplay(customEnd)}
                            </Text>
                            <Ionicons name="calendar-outline" size={14} color={theme.brandAccent} />
                          </View>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}

                  {/* Catatan halus jika memilih Semua Riwayat & PDF */}
                  {selectedPeriod === 'all' && selectedFormat === 'pdf' && (
                    <Text className="text-[11px] font-outfit text-amber-700 dark:text-amber-400 mb-3 leading-snug">
                      Saran: Untuk seluruh riwayat, format <Text className="font-outfit-bold font-bold">CSV</Text> lebih cepat dan ringan.
                    </Text>
                  )}

                  {/* 2. Pilih Format Laporan */}
                  <Text className="text-[11px] font-outfit-bold font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                    PILIH FORMAT LAPORAN
                  </Text>

                  <View className="gap-y-2.5 mb-4">
                    {formatOptions.map((fmt) => {
                      const isSelected = selectedFormat === fmt.id;
                      return (
                        <TouchableOpacity
                          key={fmt.id}
                          activeOpacity={0.7}
                          onPress={() => setSelectedFormat(fmt.id)}
                          className={`p-3.5 rounded-2xl border flex-row items-center justify-between ${
                            isSelected
                              ? 'bg-emerald-50/50 dark:bg-emerald-950/40 border-brand dark:border-emerald-500'
                              : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200/80 dark:border-slate-700 active:bg-slate-100 dark:active:bg-slate-800'
                          }`}
                        >
                          <View className="flex-row items-center flex-1 mr-3">
                            <View
                              className={`w-9 h-9 rounded-xl ${fmt.iconBg} items-center justify-center mr-3`}
                            >
                              <Ionicons
                                name={fmt.icon}
                                size={18}
                                color={fmt.iconColor}
                              />
                            </View>
                            <View className="flex-1">
                              <Text
                                className={`text-[13px] font-outfit-bold font-bold ${
                                  isSelected ? 'text-brand dark:text-emerald-300' : 'text-slate-900 dark:text-slate-100'
                                }`}
                              >
                                {fmt.title}
                              </Text>
                              <Text className="text-[11px] font-outfit text-slate-400 mt-0.5 leading-tight">
                                {fmt.desc}
                              </Text>
                            </View>
                          </View>

                          <View
                            className={`w-5 h-5 rounded-full border items-center justify-center ${
                              isSelected
                                ? 'border-brand bg-brand'
                                : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                            }`}
                          >
                            {isSelected && (
                              <View className="w-2 h-2 rounded-full bg-white" />
                            )}
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </ScrollView>

                {/* Preview Ringkas: Teks status jumlah transaksi */}
                {!isCountLoading && (
                  <Text
                    className={`text-[11.5px] font-outfit-medium mb-2.5 text-center ${
                      txCount > 0 ? 'text-slate-500 dark:text-slate-400' : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {txCount > 0
                      ? `${txCount} transaksi ditemukan pada periode ini`
                      : 'Belum ada transaksi pada periode yang dipilih'}
                  </Text>
                )}

                {/* Bottom Actions: Full-width button tanpa tombol Batal redundan */}
                <View className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handleExport}
                    disabled={isExporting || (txCount === 0 && !isCountLoading)}
                    style={txCount === 0 && !isCountLoading ? { opacity: 0.45 } : undefined}
                    className="w-full py-3.5 rounded-2xl items-center justify-center bg-brand shadow-xs active:opacity-90 flex-row"
                  >
                    {isExporting ? (
                      <>
                        <ActivityIndicator
                          size="small"
                          color="#FFFFFF"
                          style={{ marginRight: 8 }}
                        />
                        <Text className="text-[13.5px] font-outfit-bold font-bold text-white">
                          Menyiapkan Dokumen...
                        </Text>
                      </>
                    ) : (
                      <>
                        <Ionicons
                          name="download-outline"
                          size={18}
                          color="#FFFFFF"
                          style={{ marginRight: 6 }}
                        />
                        <Text className="text-[13.5px] font-outfit-bold font-bold text-white">
                          Unduh Laporan
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Mini Calendar Modal untuk memilih tanggal kustom */}
      {activePicker && (
        <Modal
          visible={true}
          transparent
          animationType="fade"
          onRequestClose={() => setActivePicker(null)}
        >
          <TouchableWithoutFeedback onPress={() => setActivePicker(null)}>
            <View className="flex-1 bg-slate-900/60 items-center justify-center px-6">
              <TouchableWithoutFeedback>
                <View className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-3xl p-5 w-full max-w-[340px] shadow-2xl">
                  {/* Header Picker */}
                  <View className="flex-row items-center justify-between mb-3 pb-2 border-b border-slate-100 dark:border-slate-800">
                    <Text className="text-[14px] font-outfit-bold font-bold text-slate-800 dark:text-slate-100">
                      {activePicker === 'start' ? 'Pilih Tanggal Mulai' : 'Pilih Tanggal Akhir'}
                    </Text>
                    <TouchableOpacity
                      onPress={() => setActivePicker(null)}
                      accessibilityRole="button"
                      accessibilityLabel="Tutup kalender"
                      hitSlop={8}
                      className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center"
                    >
                      <Ionicons name="close" size={16} color={theme.iconSecondary} />
                    </TouchableOpacity>
                  </View>

                  {/* Month Navigation */}
                  <View className="flex-row items-center justify-between mb-3 px-1">
                    <TouchableOpacity
                      onPress={() =>
                        setCalendarDate(
                          new Date(calendarYear, calendarMonthIdx - 1, 1)
                        )
                      }
                      accessibilityRole="button"
                      accessibilityLabel="Bulan sebelumnya"
                      hitSlop={10}
                      className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700"
                    >
                      <Ionicons name="chevron-back" size={16} color={theme.iconSecondary} />
                    </TouchableOpacity>

                    <Text className="text-[13.5px] font-outfit-bold font-bold text-slate-800 dark:text-slate-100">
                      {MONTH_NAMES_ID[calendarMonthIdx]} {calendarYear}
                    </Text>

                    <TouchableOpacity
                      onPress={() =>
                        setCalendarDate(
                          new Date(calendarYear, calendarMonthIdx + 1, 1)
                        )
                      }
                      accessibilityRole="button"
                      accessibilityLabel="Bulan berikutnya"
                      hitSlop={10}
                      className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700"
                    >
                      <Ionicons name="chevron-forward" size={16} color={theme.iconSecondary} />
                    </TouchableOpacity>
                  </View>

                  {/* Day Names Grid */}
                  <View className="flex-row mb-1.5">
                    {DAY_NAMES.map((d, idx) => (
                      <View key={idx} className="w-[14.28%] items-center">
                        <Text className="text-[11px] font-outfit-bold text-slate-400">
                          {d}
                        </Text>
                      </View>
                    ))}
                  </View>

                  {/* Days Matrix */}
                  <View className="flex-row flex-wrap">
                    {/* Empty slots for days before 1st of month */}
                    {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                      <View key={`empty-${idx}`} className="w-[14.28%] h-10" />
                    ))}

                    {/* Day numbers */}
                    {Array.from({ length: daysInMonth }).map((_, idx) => {
                      const dayNum = idx + 1;
                      const dayISO = formatDateISO(
                        new Date(calendarYear, calendarMonthIdx, dayNum)
                      );
                      const isCurrentPicked =
                        (activePicker === 'start' && dayISO === customStart) ||
                        (activePicker === 'end' && dayISO === customEnd);

                      const inRange =
                        dayISO >= customStart && dayISO <= customEnd;

                      return (
                        <TouchableOpacity
                          key={`day-${dayNum}`}
                          activeOpacity={0.75}
                          hitSlop={4}
                          accessibilityRole="button"
                          accessibilityLabel={`Tanggal ${dayNum} ${MONTH_NAMES_ID[calendarMonthIdx]} ${calendarYear}`}
                          accessibilityState={{ selected: isCurrentPicked }}
                          onPress={() => handleSelectDate(dayNum)}
                          className="w-[14.28%] h-10 items-center justify-center"
                        >
                          <View
                            className={`w-8 h-8 rounded-full items-center justify-center ${
                              isCurrentPicked
                                ? 'bg-brand'
                                : inRange
                                ? 'bg-emerald-100/60 dark:bg-emerald-950/60'
                                : 'active:bg-slate-100 dark:active:bg-slate-800'
                            }`}
                          >
                            <Text
                              className={`text-[12px] font-numeric-semibold tabular-nums ${
                                isCurrentPicked
                                  ? 'text-white font-bold'
                                  : inRange
                                  ? 'text-brand dark:text-emerald-300 font-bold'
                                  : 'text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              {dayNum}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      )}
    </>
  );
};

export default ExportReportModal;
