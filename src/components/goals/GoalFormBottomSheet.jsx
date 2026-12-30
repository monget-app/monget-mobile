import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';
import { useAppStore } from '../../store';
import { useReduceMotion, useKeyboardInset, useAdaptiveLayout } from '../../hooks';
import { formatInputRupiah, formatRupiah } from '../../utils';
import { colors } from '../../theme/colors';

/**
 * Konten Form Tambah / Edit Target Masa Depan
 */
const GoalFormContent = ({ goal = null, onClose, onSuccess }) => {
  const { addGoal, editGoal, removeGoal } = useAppStore(
    useShallow((state) => ({
      addGoal: state.addGoal,
      editGoal: state.editGoal,
      removeGoal: state.removeGoal,
    }))
  );
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { sheetContainerStyle } = useAdaptiveLayout();
  const keyboardHeight = useKeyboardInset();
  const isEdit = Boolean(goal);

  const [name, setName] = useState(goal?.name || '');
  const [targetAmount, setTargetAmount] = useState(
    goal?.targetAmount ? String(goal.targetAmount) : ''
  );
  const [collectedAmount, setCollectedAmount] = useState(
    goal?.collectedAmount ? String(goal.collectedAmount) : ''
  );
  const [targetYear, setTargetYear] = useState(goal?.targetYear || '');

  const [focusedField, setFocusedField] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const currentCollected = Number(goal?.collectedAmount) || 0;
  const targetNum = parseInt(targetAmount, 10) || 0;
  const collectedNum = parseInt(collectedAmount, 10) || 0;

  // Validasi real-time saat mengecilkan Nominal Target terhadap dana terkumpul saat ini
  let targetValidationError = '';
  let autoCompleteNotice = '';

  if (isEdit && targetNum > 0) {
    if (targetNum < currentCollected) {
      targetValidationError = `Nominal target minimal ${formatRupiah(
        currentCollected
      )} (sesuai dana terkumpul). Catat Dana Keluar terlebih dahulu jika ingin menurunkannya lebih jauh.`;
    } else if (
      targetNum === currentCollected &&
      currentCollected > 0 &&
      !goal?.isCompleted
    ) {
      autoCompleteNotice =
        'Dana terkumpul sudah memenuhi target ini. Setelah disimpan, goal otomatis dipindahkan ke tab Tercapai.';
    }
  } else if (!isEdit && targetNum > 0 && collectedNum > targetNum) {
    targetValidationError = `Dana awal tidak boleh melebihi nominal target (${formatRupiah(
      targetNum
    )}).`;
  }

  const displayedError = errorMessage || targetValidationError;
  const isSaveDisabled = isSubmitting || Boolean(targetValidationError);

  const handleNumericChange = (setter) => (val) => {
    setErrorMessage('');
    const cleanDigits = val.replace(/\D/g, '');
    setter(cleanDigits);
  };

  const handleYearChange = (val) => {
    setErrorMessage('');
    const cleanDigits = val.replace(/\D/g, '').slice(0, 4);
    setTargetYear(cleanDigits);
  };

  const handleSave = async () => {
    if (isSaveDisabled) return;
    setErrorMessage('');
    const cleanName = name.trim();
    const cleanYear = targetYear.trim();

    if (!cleanName) {
      setErrorMessage('Silakan masukkan nama goal.');
      return;
    }
    if (targetNum <= 0) {
      setErrorMessage('Nominal target dana harus lebih dari Rp 0.');
      return;
    }
    if (cleanYear && cleanYear.length !== 4) {
      setErrorMessage('Tahun target harus berupa 4 digit angka (contoh: 2030).');
      return;
    }

    try {
      setIsSubmitting(true);
      if (isEdit) {
        await editGoal(goal.id, {
          name: cleanName,
          targetAmount: targetNum,
          targetYear: cleanYear || null,
        });
      } else {
        await addGoal({
          name: cleanName,
          targetAmount: targetNum,
          collectedAmount: collectedNum,
          targetYear: cleanYear || null,
        });
      }

      if (onSuccess) onSuccess();
      if (onClose) onClose();
    } catch (error) {
      console.error('[GoalFormBottomSheet Save Error]', error);
      setErrorMessage(error?.message || 'Gagal menyimpan goal.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const executeDelete = async () => {
    setShowDeleteConfirm(false);
    try {
      setIsSubmitting(true);
      await removeGoal(goal.id);
      if (onSuccess) onSuccess();
      if (onClose) onClose();
    } catch (error) {
      console.error('[GoalFormBottomSheet Delete Error]', error);
      setErrorMessage(error?.message || 'Gagal menghapus goal.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePress = () => {
    setShowDeleteConfirm(true);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        paddingBottom: keyboardHeight,
      }}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={{ flex: 1 }} />
      </TouchableWithoutFeedback>

      <View
        style={[
          { paddingBottom: keyboardHeight > 0 ? 16 : Math.max(insets.bottom + 20, 24) },
          sheetContainerStyle,
        ]}
        className="bg-white dark:bg-slate-900 rounded-t-[32px] px-5 pt-3 shadow-2xl border-t border-transparent dark:border-slate-800 max-h-[90%]"
      >
        {/* Drag Handle */}
        <View className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full self-center mb-3" />

        {/* Header */}
        <View className="flex-row items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
          <View>
            <Text className="font-outfit-bold text-[19px] font-bold text-slate-900 dark:text-slate-50">
              {isEdit ? 'Ubah Goal' : 'Tambah Goal Baru'}
            </Text>
            <Text className="font-outfit text-[12px] text-slate-400 mt-0.5">
              {isEdit
                ? 'Perbarui informasi sasaran tabunganmu'
                : 'Tentukan sasaran tabungan dan mulai kumpulkan dananya'}
            </Text>
          </View>
          <TouchableOpacity
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Tutup"
            hitSlop={8}
            className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center active:bg-slate-200 dark:active:bg-slate-700"
          >
            <Ionicons name="close" size={18} color={isDark ? '#CBD5E1' : '#475569'} />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Error / Validation Banner */}
          {Boolean(displayedError) && (
            <View className="bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 rounded-xl p-3 flex-row items-center mb-4">
              <Ionicons
                name="alert-circle"
                size={16}
                color={isDark ? '#FB7185' : '#E11D48'}
                style={{ marginRight: 8 }}
              />
              <Text className="text-[12.5px] font-outfit-medium text-rose-700 dark:text-rose-300 flex-1">
                {displayedError}
              </Text>
            </View>
          )}

          {/* Auto-Complete Notice jika target disamakan dengan dana terkumpul */}
          {!displayedError && Boolean(autoCompleteNotice) && (
            <View className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-xl p-3 flex-row items-center mb-4">
              <Ionicons
                name="checkmark-circle"
                size={16}
                color={isDark ? '#34D399' : colors.primary}
                style={{ marginRight: 8 }}
              />
              <Text className="text-[12.5px] font-outfit-medium text-primary-dark dark:text-emerald-300 flex-1">
                {autoCompleteNotice}
              </Text>
            </View>
          )}

          {/* 1. Nama Goal */}
          <View className="mb-4">
            <Text className="text-[12.5px] font-outfit-semibold font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Nama Goal
            </Text>
            <TextInput
              value={name}
              onChangeText={(val) => {
                setErrorMessage('');
                setName(val);
              }}
              onFocus={() => setFocusedField('name')}
              onBlur={() => setFocusedField(null)}
              placeholder="Contoh: Dana Darurat, DP Rumah, Liburan"
              placeholderTextColor="#94A3B8"
              selectionColor={isDark ? '#34D399' : colors.brand}
              style={Platform.OS === 'web' ? { outlineStyle: 'none' } : undefined}
              className={`bg-slate-50 dark:bg-slate-800 rounded-2xl px-4 py-3.5 font-outfit-medium text-[15px] text-slate-900 dark:text-slate-50 border ${
                focusedField === 'name'
                  ? 'border-primary dark:border-emerald-500 bg-white dark:bg-slate-900'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            />
          </View>

          {/* 2. Target Dana (Rp) */}
          <View className="mb-4">
            <Text className="text-[12.5px] font-outfit-semibold font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Nominal Target (Rp)
            </Text>
            <View
              className={`flex-row items-center rounded-2xl px-4 border ${
                targetValidationError
                  ? 'border-rose-400 bg-rose-50/30 dark:bg-rose-950/30'
                  : focusedField === 'target'
                  ? 'border-primary dark:border-emerald-500 bg-white dark:bg-slate-900'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800'
              }`}
            >
              <Text className="font-numeric-bold text-[15px] font-bold text-slate-400 mr-2">
                Rp
              </Text>
              <TextInput
                value={formatInputRupiah(targetAmount)}
                onChangeText={handleNumericChange(setTargetAmount)}
                onFocus={() => setFocusedField('target')}
                onBlur={() => setFocusedField(null)}
                keyboardType="numeric"
                placeholder="10.000.000"
                placeholderTextColor="#94A3B8"
                selectionColor={isDark ? '#34D399' : colors.brand}
                style={Platform.OS === 'web' ? { outlineStyle: 'none' } : undefined}
                className="flex-1 py-3.5 font-numeric-bold text-[15px] font-bold text-slate-900 dark:text-slate-50"
              />
            </View>
          </View>

          {/* 3. Dana Awal (Hanya saat mode Buat Baru; mode Ubah fokus ke info target saja) */}
          {!isEdit && (
            <View className="mb-4">
              <Text className="text-[12.5px] font-outfit-semibold font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Dana Awal (Opsional)
              </Text>
              <View
                className={`flex-row items-center rounded-2xl px-4 border ${
                  focusedField === 'collected'
                    ? 'border-primary dark:border-emerald-500 bg-white dark:bg-slate-900'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800'
                }`}
              >
                <Text className="font-numeric-bold text-[15px] font-bold text-slate-400 mr-2">
                  Rp
                </Text>
                <TextInput
                  value={formatInputRupiah(collectedAmount)}
                  onChangeText={handleNumericChange(setCollectedAmount)}
                  onFocus={() => setFocusedField('collected')}
                  onBlur={() => setFocusedField(null)}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor="#94A3B8"
                  selectionColor={isDark ? '#34D399' : colors.brand}
                  style={Platform.OS === 'web' ? { outlineStyle: 'none' } : undefined}
                  className="flex-1 py-3.5 font-numeric-bold text-[15px] font-bold text-slate-900 dark:text-slate-50"
                />
              </View>
            </View>
          )}

          {/* 4. Tahun Target (Opsional) */}
          <View className="mb-6">
            <Text className="text-[12.5px] font-outfit-semibold font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Tahun Target Tercapai (Opsional)
            </Text>
            <TextInput
              value={targetYear}
              onChangeText={handleYearChange}
              onFocus={() => setFocusedField('year')}
              onBlur={() => setFocusedField(null)}
              keyboardType="numeric"
              placeholder="Contoh: 2028"
              placeholderTextColor="#94A3B8"
              selectionColor={isDark ? '#34D399' : colors.brand}
              style={Platform.OS === 'web' ? { outlineStyle: 'none' } : undefined}
              maxLength={4}
              className={`bg-slate-50 dark:bg-slate-800 rounded-2xl px-4 py-3.5 font-numeric-semibold text-[15px] text-slate-900 dark:text-slate-50 border ${
                focusedField === 'year'
                  ? 'border-primary dark:border-emerald-500 bg-white dark:bg-slate-900'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            />
            <Text className="text-[11px] font-outfit text-slate-400 mt-1.5">
              Jika diisi, estimasi tabungan per bulan otomatis dihitung untuk membantumu menabung terarah.
            </Text>
          </View>

          {/* Primary Save Button */}
          <TouchableOpacity
            activeOpacity={isSaveDisabled ? 1 : 0.85}
            disabled={isSaveDisabled}
            onPress={handleSave}
            className={`rounded-2xl py-3.5 items-center justify-center flex-row shadow-sm ${
              isSaveDisabled
                ? 'bg-slate-200 dark:bg-slate-800'
                : 'bg-primary active:bg-emerald-700'
            }`}
          >
            <Text
              className={`font-outfit-bold text-[15px] font-bold ${
                isSaveDisabled ? 'text-slate-400 dark:text-slate-500' : 'text-white'
              }`}
            >
              {isSubmitting
                ? 'Menyimpan...'
                : isEdit
                ? 'Simpan Perubahan'
                : 'Simpan Goal Baru'}
            </Text>
          </TouchableOpacity>

          {/* Delete Action in Edit Mode */}
          {isEdit && (
            <TouchableOpacity
              activeOpacity={0.75}
              disabled={isSubmitting}
              onPress={handleDeletePress}
              className="mt-3 py-3 rounded-2xl items-center justify-center bg-rose-50/70 dark:bg-rose-950/50 border border-rose-100 dark:border-rose-800 active:bg-rose-100 dark:active:bg-rose-950"
            >
              <Text className="font-outfit-bold text-[14px] font-bold text-rose-600 dark:text-rose-400">
                Hapus Goal Ini
              </Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </View>

      {/* Modal Konfirmasi Hapus Goal (In-App) */}
      {showDeleteConfirm && (
        <View className="absolute inset-0 bg-slate-900/60 items-center justify-center p-6 z-50">
          <TouchableWithoutFeedback
            onPress={() => {
              if (!isSubmitting) setShowDeleteConfirm(false);
            }}
          >
            <View className="absolute inset-0" />
          </TouchableWithoutFeedback>

          <View className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[28px] p-6 w-full max-w-[360px] shadow-2xl">
            <View className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-100 dark:border-rose-800 items-center justify-center self-center mb-3.5">
              <Ionicons
                name="trash-outline"
                size={24}
                color={isDark ? '#FB7185' : '#E11D48'}
              />
            </View>

            <Text className="font-outfit-bold text-[17px] font-bold text-slate-900 dark:text-slate-50 text-center mb-1.5">
              Hapus Goal Ini?
            </Text>

            <Text className="font-outfit text-[13px] text-slate-500 dark:text-slate-400 text-center leading-relaxed mb-5">
              {`Goal "${goal?.name || ''}" akan dihapus. Penghapusan ini hanya menghapus catatannya dan tidak mengubah saldo dompet harianmu.`}
            </Text>

            <View className="flex-row gap-x-2.5">
              <TouchableOpacity
                activeOpacity={0.8}
                disabled={isSubmitting}
                onPress={() => setShowDeleteConfirm(false)}
                className="flex-1 bg-slate-100 dark:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700 py-3 rounded-xl items-center justify-center"
              >
                <Text className="font-outfit-bold text-[14px] font-bold text-slate-700 dark:text-slate-200">
                  Batal
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                disabled={isSubmitting}
                onPress={executeDelete}
                className={`flex-1 py-3 rounded-xl items-center justify-center ${
                  isSubmitting ? 'bg-rose-400' : 'bg-danger-dark active:bg-rose-700'
                }`}
              >
                <Text className="font-outfit-bold text-[14px] font-bold text-white">
                  {isSubmitting ? 'Menghapus...' : 'Ya, Hapus'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
};

export const GoalFormBottomSheet = ({
  visible = false,
  goal = null,
  onClose,
  onSuccess,
}) => {
  const reduceMotion = useReduceMotion();
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'fade' : 'slide'}
      onRequestClose={onClose}
    >
      <GoalFormContent
        key={goal ? `edit-${goal.id}` : 'create-goal'}
        goal={goal}
        onClose={onClose}
        onSuccess={onSuccess}
      />
    </Modal>
  );
};

export default GoalFormBottomSheet;
