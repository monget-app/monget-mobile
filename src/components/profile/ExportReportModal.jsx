import React, { useState } from 'react';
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
import { exportTransactionsToCSV } from '../../utils';

export const ExportReportModal = ({ visible, onClose }) => {
  const [selectedFormat, setSelectedFormat] = useState('csv'); // 'csv' | 'pdf'
  const [selectedPeriod, setSelectedPeriod] = useState('current'); // 'current' | 'previous' | 'all'
  const [isExporting, setIsExporting] = useState(false);

  // Dapatkan string 'YYYY-MM' berdasarkan pilihan
  const now = new Date();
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

  const periodOptions = [
    {
      id: 'current',
      ym: currentYM,
      label: `Bulan Ini (${currentMonthLabel})`,
      desc: 'Transaksi yang dicatat sepanjang bulan berjalan',
    },
    {
      id: 'previous',
      ym: prevYM,
      label: `Bulan Lalu (${prevMonthLabel})`,
      desc: 'Rekap pembukuan transaksi bulan sebelumnya',
    },
    {
      id: 'all',
      ym: 'all',
      label: 'Semua Periode',
      desc: 'Seluruh riwayat transaksi sejak awal pemakaian',
    },
  ];

  const handleExport = async () => {
    if (selectedFormat === 'pdf') {
      Alert.alert(
        'Format PDF Segera Hadir',
        'Saat ini silakan gunakan format CSV Spreadsheet yang langsung kompatibel dengan Excel dan Google Sheets.'
      );
      return;
    }

    try {
      setIsExporting(true);
      const activeOption = periodOptions.find((p) => p.id === selectedPeriod);
      const res = await exportTransactionsToCSV(
        activeOption?.ym || 'all',
        activeOption?.label || 'Laporan Transaksi'
      );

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
              {/* Drag Handle Bar */}
              <View className="w-12 h-1.5 bg-slate-200 rounded-full self-center mb-3" />

              {/* Header Modal */}
              <View className="flex-row items-center justify-between pb-2">
                <Text className="text-[18px] font-outfit-bold font-bold text-slate-900">
                  Ekspor Data Laporan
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
                Unduh rekap transaksi untuk dianalisis di Excel atau disimpan sebagai arsip pribadi.
              </Text>

              <ScrollView showsVerticalScrollIndicator={false} className="mb-2">
                {/* 1. Format Laporan */}
                <Text className="text-[11px] font-outfit-bold font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                  FORMAT FILE
                </Text>

                <View className="flex-row gap-x-3 mb-4">
                  {/* Pilihan CSV */}
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => setSelectedFormat('csv')}
                    className={`flex-1 p-3.5 rounded-2xl border ${
                      selectedFormat === 'csv'
                        ? 'bg-emerald-50/60 border-[#006A4E]'
                        : 'bg-slate-50 border-slate-200/80 active:bg-slate-100'
                    }`}
                  >
                    <View className="flex-row items-center justify-between mb-1.5">
                      <View className="w-8 h-8 rounded-xl bg-emerald-100 items-center justify-center">
                        <Ionicons name="document-text" size={16} color="#006A4E" />
                      </View>
                      <View
                        className={`w-4 h-4 rounded-full border items-center justify-center ${
                          selectedFormat === 'csv'
                            ? 'border-[#006A4E] bg-[#006A4E]'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {selectedFormat === 'csv' && (
                          <View className="w-1.5 h-1.5 rounded-full bg-white" />
                        )}
                      </View>
                    </View>
                    <Text className="text-[13px] font-outfit-bold font-bold text-slate-900">
                      Excel / CSV
                    </Text>
                    <Text className="text-[10.5px] font-outfit text-slate-400 mt-0.5">
                      Spreadsheet (.csv)
                    </Text>
                  </TouchableOpacity>

                  {/* Pilihan PDF */}
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => setSelectedFormat('pdf')}
                    className={`flex-1 p-3.5 rounded-2xl border ${
                      selectedFormat === 'pdf'
                        ? 'bg-emerald-50/60 border-[#006A4E]'
                        : 'bg-slate-50 border-slate-200/80 active:bg-slate-100'
                    }`}
                  >
                    <View className="flex-row items-center justify-between mb-1.5">
                      <View className="w-8 h-8 rounded-xl bg-rose-100 items-center justify-center">
                        <Ionicons name="receipt" size={16} color="#E11D48" />
                      </View>
                      <View className="px-1.5 py-0.5 rounded-md bg-amber-100">
                        <Text className="text-[9px] font-outfit-bold text-amber-800">
                          Segera
                        </Text>
                      </View>
                    </View>
                    <Text className="text-[13px] font-outfit-bold font-bold text-slate-900">
                      Dokumen PDF
                    </Text>
                    <Text className="text-[10.5px] font-outfit text-slate-400 mt-0.5">
                      Siap Cetak (.pdf)
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* 2. Periode Laporan */}
                <Text className="text-[11px] font-outfit-bold font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                  PILIH PERIODE
                </Text>

                <View className="gap-y-2 mb-4">
                  {periodOptions.map((opt) => {
                    const isSelected = selectedPeriod === opt.id;
                    return (
                      <TouchableOpacity
                        key={opt.id}
                        activeOpacity={0.7}
                        onPress={() => setSelectedPeriod(opt.id)}
                        className={`p-3.5 rounded-2xl border flex-row items-center justify-between ${
                          isSelected
                            ? 'bg-emerald-50/50 border-[#006A4E]'
                            : 'bg-slate-50 border-slate-200/80 active:bg-slate-100'
                        }`}
                      >
                        <View className="flex-row items-center flex-1 mr-3">
                          <View
                            className={`w-5 h-5 rounded-full border items-center justify-center mr-3 ${
                              isSelected
                                ? 'border-[#006A4E] bg-[#006A4E]'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {isSelected && (
                              <View className="w-2 h-2 rounded-full bg-white" />
                            )}
                          </View>
                          <View className="flex-1">
                            <Text
                              className={`text-[13px] font-outfit-bold font-bold ${
                                isSelected ? 'text-[#006A4E]' : 'text-slate-800'
                              }`}
                            >
                              {opt.label}
                            </Text>
                            <Text className="text-[11px] font-outfit text-slate-400 mt-0.5">
                              {opt.desc}
                            </Text>
                          </View>
                        </View>
                        <Ionicons
                          name="calendar-outline"
                          size={16}
                          color={isSelected ? '#006A4E' : '#94A3B8'}
                        />
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>

              {/* Bottom Actions */}
              <View className="pt-2 border-t border-slate-100 flex-row items-center gap-x-3">
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={onClose}
                  className="flex-1 py-3 rounded-2xl items-center justify-center border border-slate-200 bg-slate-50 active:bg-slate-100"
                >
                  <Text className="text-[13px] font-outfit-bold font-bold text-slate-600">
                    Batal
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleExport}
                  disabled={isExporting}
                  className="flex-1 py-3 rounded-2xl items-center justify-center bg-[#006A4E] shadow-xs active:opacity-90 flex-row"
                >
                  {isExporting ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons
                        name="share-outline"
                        size={16}
                        color="#FFFFFF"
                        style={{ marginRight: 6 }}
                      />
                      <Text className="text-[13px] font-outfit-bold font-bold text-white">
                        Ekspor & Bagikan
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
  );
};

export default ExportReportModal;
