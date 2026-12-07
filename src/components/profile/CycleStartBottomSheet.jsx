import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../store';
import { getPeriodRange, normalizeCycleStartDay } from '../../utils';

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

      <View className="bg-white rounded-t-[28px] px-5 pt-3 pb-7 shadow-2xl border-t border-slate-100">
        {/* Drag Handle Indicator */}
        <View className="w-11 h-1 bg-slate-200 rounded-full self-center mb-4" />

        {/* Header */}
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-1 pr-3">
            <Text className="font-outfit-bold text-[18px] font-bold text-slate-900">
              Siklus Bulanan
            </Text>
            <Text className="font-outfit text-[12.5px] text-slate-500 mt-0.5">
              Pilih tanggal awal periode keuanganmu
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center active:bg-slate-200"
          >
            <Ionicons name="close" size={17} color="#64748B" />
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
                    className={`flex-1 h-11 rounded-[14px] border items-center justify-center ${
                      isSelected
                        ? 'bg-[#006A4E] border-[#006A4E]'
                        : 'bg-white border-slate-200/80 active:bg-slate-50'
                    }`}
                    style={
                      isSelected
                        ? {
                            shadowColor: '#006A4E',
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
                      className={`text-[13.5px] ${
                        isSelected
                          ? 'font-inter-bold font-bold text-white'
                          : 'font-inter-semibold font-semibold text-slate-800'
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
        <View className="bg-[#ECFDF5] border border-emerald-200/80 rounded-[18px] px-3.5 py-3 flex-row items-center justify-between">
          <View
            className="w-10 h-10 rounded-full bg-white border border-emerald-100 items-center justify-center mr-3"
            style={{
              shadowColor: '#006A4E',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.06,
              shadowRadius: 3,
              elevation: 1,
            }}
          >
            <Ionicons name="calendar-outline" size={18} color="#006A4E" />
          </View>

          <View className="flex-1 pr-2">
            <Text className="font-outfit-medium text-[11.5px] font-medium text-[#059669]">
              Periode aktif saat ini
            </Text>
            <Text
              numberOfLines={1}
              className="font-inter-bold text-[14px] font-bold text-slate-900 mt-0.5"
            >
              {previewRange.rangeWithYearLabel}
            </Text>
          </View>

          <View className="bg-emerald-100/90 border border-emerald-200/70 px-2.5 py-1 rounded-full">
            <Text className="font-inter-bold text-[11px] font-bold text-[#006A4E]">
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
          <Text className="flex-1 font-outfit text-[11.5px] text-slate-500 leading-relaxed">
            Jika bulan lebih pendek (mis. Februari), periode otomatis menyesuaikan ke hari terakhir bulan tersebut.
          </Text>
        </View>

        {/* Tombol CTA Simpan */}
        <TouchableOpacity
          activeOpacity={isSubmitDisabled ? 1 : 0.85}
          disabled={isSubmitDisabled}
          onPress={() => setShowConfirmModal(true)}
          className={`w-full py-3.5 rounded-2xl items-center justify-center ${
            isSubmitDisabled ? 'bg-slate-200' : 'bg-[#006A4E] active:bg-[#00523C]'
          }`}
          style={
            !isSubmitDisabled
              ? {
                  shadowColor: '#006A4E',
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
              isSubmitDisabled ? 'text-slate-400' : 'text-white'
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

          <View className="bg-white rounded-[24px] p-6 w-full max-w-[360px] shadow-2xl border border-slate-100">
            <Text className="font-outfit-bold text-[17px] font-bold text-slate-900 text-center mb-2">
              Ubah Siklus Bulanan?
            </Text>

            <Text className="font-outfit text-[13px] text-slate-500 text-center leading-relaxed mb-4">
              Pengelompokan periode di Budget, Riwayat, dan Analitik akan dihitung ulang otomatis tanpa menghapus atau mengubah transaksi apa pun.
            </Text>

            {/* Ringkasan Perbandingan Siklus Lama -> Baru */}
            <View className="bg-[#F8FAFC] border border-slate-200/80 rounded-2xl p-3.5 mb-5 flex-row items-center justify-between">
              <View className="flex-1 items-center">
                <Text className="font-outfit text-[10.5px] text-slate-400">
                  Saat Ini
                </Text>
                <Text className="font-inter-bold text-[14px] font-bold text-slate-700 mt-0.5">
                  Tgl {normalizedInitialDay}
                </Text>
                <Text
                  numberOfLines={1}
                  className="font-inter text-[10.5px] text-slate-400 mt-0.5"
                >
                  {currentRange.compactRangeLabel}
                </Text>
              </View>

              <Ionicons
                name="arrow-forward"
                size={16}
                color="#006A4E"
                style={{ marginHorizontal: 8 }}
              />

              <View className="flex-1 items-center">
                <Text className="font-outfit-semibold text-[10.5px] font-semibold text-[#006A4E]">
                  Baru
                </Text>
                <Text className="font-inter-bold text-[14px] font-bold text-[#006A4E] mt-0.5">
                  Tgl {selectedDay}
                </Text>
                <Text
                  numberOfLines={1}
                  className="font-inter-medium text-[10.5px] text-[#059669] mt-0.5"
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
                className="flex-1 bg-slate-100 active:bg-slate-200 py-3 rounded-xl items-center justify-center"
              >
                <Text className="font-outfit-bold text-[14px] font-bold text-slate-600">
                  Batal
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleConfirmSave}
                disabled={isSaving}
                activeOpacity={0.85}
                className={`flex-1 py-3 rounded-xl items-center justify-center ${
                  isSaving ? 'bg-slate-400' : 'bg-[#006A4E] active:bg-[#00523C]'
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
      animationType="slide"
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
