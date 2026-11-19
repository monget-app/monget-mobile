import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { handleExportReport } from '../../utils';
import { getTransactionCountForExport } from '../../database';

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

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export const ExportReportModal = ({ visible, onClose }) => {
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

  // Date picker calendar modal state
  const [activePicker, setActivePicker] = useState(null); // null | 'start' | 'end'
  const [calendarDate, setCalendarDate] = useState(new Date());

  const currentYM = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevYM = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

  const currentMonthLabel = now.toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });
  const prevMonthLabel = prevDate.toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });

  const periodOptions = useMemo(
    () => [
      {
        id: 'current',
        ym: currentYM,
        label: `Bulan Ini (${currentMonthLabel})`,
      },
      {
        id: 'previous',
        ym: prevYM,
        label: `Bulan Lalu (${prevMonthLabel})`,
      },
      {
        id: 'custom',
        label: 'Pilih Tanggal',
      },
      {
        id: 'all',
        ym: 'all',
        label: 'Semua Riwayat',
      },
    ],
    [currentYM, prevYM, currentMonthLabel, prevMonthLabel]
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
          count = await getTransactionCountForExport(activeOption?.ym || 'all');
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
      iconColor: '#006A4E',
      iconBg: 'bg-emerald-100',
    },
    {
      id: 'pdf',
      title: 'Laporan Ringkas (.PDF)',
      desc: 'Dokumen rapi berisi ringkasan arus kas & tabel mutasi siap cetak.',
      icon: 'receipt',
      iconColor: '#E11D48',
      iconBg: 'bg-rose-100',
    },
  ];

  // Quick preset helper for custom date range
  const applyPreset = (days) => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - (days - 1));
    setCustomStart(formatDateISO(start));
    setCustomEnd(formatDateISO(end));
  };

  const handleOpenPicker = (type) => {
    const targetISO = type === 'start' ? customStart : customEnd;
    const [y, m, d] = targetISO.split('-').map(Number);
    setCalendarDate(new Date(y, m - 1, d));
    setActivePicker(type);
  };

  const handleSelectDate = (dayNum) => {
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
          yearMonth: activeOption?.ym || 'all',
          startDate: null,
          endDate: null,
          periodLabel: activeOption?.label || 'Laporan Transaksi',
        });
      }

      if (res.success) {
        if (onClose) onClose();
      } else {
        Alert.alert('Perhatian', res.message || 'Gagal mengekspor laporan.');
      }
    } catch {
      Alert.alert('Gagal Ekspor', 'Terjadi kesalahan sistem saat menyusun file.');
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
        animationType="slide"
        onRequestClose={onClose}
      >
        <TouchableWithoutFeedback onPress={onClose}>
          <View className="flex-1 bg-slate-900/50 justify-end">
            <TouchableWithoutFeedback>
              <View className="bg-white rounded-t-[32px] px-5 pt-3 pb-8 shadow-2xl max-h-[92%]">
                {/* Drag Handle Bar */}
                <View className="w-12 h-1.5 bg-slate-200 rounded-full self-center mb-3" />

                {/* Header Modal */}
                <View className="flex-row items-center justify-between pb-1">
                  <Text className="text-[18px] font-outfit-bold font-bold text-slate-900">
                    Unduh Laporan
                  </Text>
                  <TouchableOpacity
                    onPress={onClose}
                    hitSlop={8}
                    className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
                  >
                    <Text className="text-slate-500 font-bold text-sm">✕</Text>
                  </TouchableOpacity>
                </View>

                <Text className="text-[12px] font-outfit text-slate-400 mb-4 leading-relaxed">
                  Pilih rentang waktu dan format file laporan transaksi Anda.
                </Text>

                <ScrollView showsVerticalScrollIndicator={false} className="mb-2">
                  {/* 1. Pilih Rentang Waktu (Chip Pilihan) */}
                  <View className="flex-row items-center justify-between mb-2.5">
                    <Text className="text-[11px] font-outfit-bold font-bold text-slate-400 uppercase tracking-wider">
                      PILIH RENTANG WAKTU
                    </Text>
                    {/* Badge pil jumlah data */}
                    {!isCountLoading && txCount > 0 && (
                      <View className="px-2 py-0.5 rounded-full bg-emerald-100/80 border border-emerald-200/60">
                        <Text className="text-[10px] font-outfit-bold text-[#006A4E]">
                          {txCount} Data
                        </Text>
                      </View>
                    )}
                    {isCountLoading && (
                      <ActivityIndicator size={10} color="#94A3B8" />
                    )}
                  </View>

                  <View className="flex-row flex-wrap gap-2 mb-3">
                    {periodOptions.map((opt) => {
                      const isSelected = selectedPeriod === opt.id;
                      return (
                        <TouchableOpacity
                          key={opt.id}
                          activeOpacity={0.7}
                          onPress={() => setSelectedPeriod(opt.id)}
                          className={`px-3.5 py-2.5 rounded-2xl border flex-row items-center ${
                            isSelected
                              ? 'bg-emerald-50/80 border-[#006A4E]'
                              : 'bg-slate-50 border-slate-200 active:bg-slate-100'
                          }`}
                        >
                          <View
                            className={`w-3.5 h-3.5 rounded-full border items-center justify-center mr-2 ${
                              isSelected
                                ? 'border-[#006A4E] bg-[#006A4E]'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {isSelected && (
                              <View className="w-1.5 h-1.5 rounded-full bg-white" />
                            )}
                          </View>
                          <Text
                            className={`text-[12px] font-outfit-bold font-bold ${
                              isSelected ? 'text-[#006A4E]' : 'text-slate-700'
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
                    <View className="bg-slate-50 border border-slate-200/90 rounded-2xl p-3.5 mb-4">
                      {/* Presets cepat */}
                      <View className="flex-row items-center gap-x-2 mb-3">
                        <TouchableOpacity
                          onPress={() => applyPreset(7)}
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 active:bg-slate-100"
                        >
                          <Text className="text-[10.5px] font-outfit-bold text-slate-600">
                            7 Hari Terakhir
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => applyPreset(30)}
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 active:bg-slate-100"
                        >
                          <Text className="text-[10.5px] font-outfit-bold text-slate-600">
                            30 Hari Terakhir
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => applyPreset(90)}
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 active:bg-slate-100"
                        >
                          <Text className="text-[10.5px] font-outfit-bold text-slate-600">
                            3 Bulan
                          </Text>
                        </TouchableOpacity>
                      </View>

                      {/* Baris Tanggal Mulai & Tanggal Akhir */}
                      <View className="flex-row items-center gap-x-2">
                        {/* Box Dari */}
                        <TouchableOpacity
                          onPress={() => handleOpenPicker('start')}
                          activeOpacity={0.7}
                          className="flex-1 bg-white border border-slate-200 rounded-xl p-2.5"
                        >
                          <Text className="text-[10px] font-outfit-bold text-slate-400 uppercase tracking-wider mb-0.5">
                            Dari Tanggal
                          </Text>
                          <View className="flex-row items-center justify-between">
                            <Text className="text-[12.5px] font-outfit-bold text-slate-800">
                              {formatDateDisplay(customStart)}
                            </Text>
                            <Ionicons name="calendar-outline" size={14} color="#006A4E" />
                          </View>
                        </TouchableOpacity>

                        <Text className="text-slate-400 font-bold">→</Text>

                        {/* Box Sampai */}
                        <TouchableOpacity
                          onPress={() => handleOpenPicker('end')}
                          activeOpacity={0.7}
                          className="flex-1 bg-white border border-slate-200 rounded-xl p-2.5"
                        >
                          <Text className="text-[10px] font-outfit-bold text-slate-400 uppercase tracking-wider mb-0.5">
                            Sampai Tanggal
                          </Text>
                          <View className="flex-row items-center justify-between">
                            <Text className="text-[12.5px] font-outfit-bold text-slate-800">
                              {formatDateDisplay(customEnd)}
                            </Text>
                            <Ionicons name="calendar-outline" size={14} color="#006A4E" />
                          </View>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}

                  {/* Catatan jika memilih Semua Riwayat & PDF */}
                  {selectedPeriod === 'all' && selectedFormat === 'pdf' && (
                    <View className="bg-amber-50 border border-amber-200/80 rounded-xl p-2.5 mb-3 flex-row items-start">
                      <Ionicons
                        name="information-circle"
                        size={16}
                        color="#D97706"
                        style={{ marginTop: 1, marginRight: 6 }}
                      />
                      <Text className="text-[11px] font-outfit text-amber-800 flex-1 leading-relaxed">
                        Jika catatan transaksi sangat banyak, format Spreadsheet (.CSV) disarankan agar proses unduh lebih instan dan tidak membebani memori.
                      </Text>
                    </View>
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
                              ? 'bg-emerald-50/50 border-[#006A4E]'
                              : 'bg-slate-50 border-slate-200/80 active:bg-slate-100'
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
                                  isSelected ? 'text-[#006A4E]' : 'text-slate-900'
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
                                ? 'border-[#006A4E] bg-[#006A4E]'
                                : 'border-slate-300 bg-white'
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

                {/* Preview Ringkas: Indikator jumlah data di atas tombol */}
                {!isCountLoading && txCount > 0 && (
                  <View className="bg-[#ECFDF5] border border-emerald-200/70 rounded-xl px-3 py-2 mb-2.5 flex-row items-center">
                    <Ionicons
                      name="document-text-outline"
                      size={15}
                      color="#059669"
                      style={{ marginRight: 7 }}
                    />
                    <Text className="text-[11.5px] font-outfit-bold text-emerald-800">
                      Terdapat {txCount} transaksi pada periode yang dipilih
                    </Text>
                  </View>
                )}
                {!isCountLoading && txCount === 0 && (
                  <View className="bg-amber-50 border border-amber-200/70 rounded-xl px-3 py-2 mb-2.5 flex-row items-center">
                    <Ionicons
                      name="warning-outline"
                      size={15}
                      color="#D97706"
                      style={{ marginRight: 7 }}
                    />
                    <Text className="text-[11.5px] font-outfit-bold text-amber-800">
                      Tidak ada transaksi pada periode ini
                    </Text>
                  </View>
                )}

                {/* Bottom Actions */}
                <View className="pt-2 border-t border-slate-100 flex-row items-center gap-x-3">
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={onClose}
                    className="w-24 py-3 rounded-2xl items-center justify-center border border-slate-200 bg-slate-50 active:bg-slate-100"
                  >
                    <Text className="text-[13px] font-outfit-bold font-bold text-slate-600">
                      Batal
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handleExport}
                    disabled={isExporting || (txCount === 0 && !isCountLoading)}
                    style={txCount === 0 && !isCountLoading ? { opacity: 0.5 } : undefined}
                    className="flex-1 py-3 rounded-2xl items-center justify-center bg-[#006A4E] shadow-xs active:opacity-90 flex-row"
                  >
                    {isExporting ? (
                      <>
                        <ActivityIndicator
                          size="small"
                          color="#FFFFFF"
                          style={{ marginRight: 8 }}
                        />
                        <Text className="text-[13px] font-outfit-bold font-bold text-white">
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
                        <Text className="text-[13px] font-outfit-bold font-bold text-white">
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
                <View className="bg-white rounded-3xl p-5 w-full max-w-[340px] shadow-2xl">
                  {/* Header Picker */}
                  <View className="flex-row items-center justify-between mb-3 pb-2 border-b border-slate-100">
                    <Text className="text-[14px] font-outfit-bold font-bold text-slate-800">
                      {activePicker === 'start' ? 'Pilih Tanggal Mulai' : 'Pilih Tanggal Akhir'}
                    </Text>
                    <TouchableOpacity
                      onPress={() => setActivePicker(null)}
                      hitSlop={6}
                      className="w-7 h-7 rounded-full bg-slate-100 items-center justify-center"
                    >
                      <Text className="text-slate-500 font-bold text-xs">✕</Text>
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
                      className="p-1.5 rounded-xl bg-slate-100 active:bg-slate-200"
                    >
                      <Ionicons name="chevron-back" size={16} color="#334155" />
                    </TouchableOpacity>

                    <Text className="text-[13.5px] font-outfit-bold font-bold text-slate-800">
                      {MONTH_NAMES[calendarMonthIdx]} {calendarYear}
                    </Text>

                    <TouchableOpacity
                      onPress={() =>
                        setCalendarDate(
                          new Date(calendarYear, calendarMonthIdx + 1, 1)
                        )
                      }
                      className="p-1.5 rounded-xl bg-slate-100 active:bg-slate-200"
                    >
                      <Ionicons name="chevron-forward" size={16} color="#334155" />
                    </TouchableOpacity>
                  </View>

                  {/* Day Names Grid */}
                  <View className="flex-row justify-between mb-1.5">
                    {DAY_NAMES.map((d, idx) => (
                      <View key={idx} className="w-8 items-center">
                        <Text className="text-[11px] font-outfit-bold text-slate-400">
                          {d}
                        </Text>
                      </View>
                    ))}
                  </View>

                  {/* Days Matrix */}
                  <View className="flex-row flex-wrap justify-between">
                    {/* Empty slots for days before 1st of month */}
                    {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                      <View key={`empty-${idx}`} className="w-8 h-8 my-0.5" />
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
                          onPress={() => handleSelectDate(dayNum)}
                          className={`w-8 h-8 rounded-full items-center justify-center my-0.5 ${
                            isCurrentPicked
                              ? 'bg-[#006A4E]'
                              : inRange
                              ? 'bg-emerald-100/60'
                              : 'active:bg-slate-100'
                          }`}
                        >
                          <Text
                            className={`text-[12px] font-outfit-bold ${
                              isCurrentPicked
                                ? 'text-white font-bold'
                                : inRange
                                ? 'text-[#006A4E] font-bold'
                                : 'text-slate-700'
                            }`}
                          >
                            {dayNum}
                          </Text>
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
