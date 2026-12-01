import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../store';
import { formatRupiah } from '../../utils';

const formatDisplayRupiah = (val) => {
  if (!val) return '';
  return String(val).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

/**
 * Konten Form Tambah / Edit Target Masa Depan
 */
const GoalFormContent = ({ goal = null, onClose, onSuccess }) => {
  const { addGoal, editGoal, removeGoal } = useAppStore();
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
    const title = 'Hapus Goal Ini?';
    const message = `Goal "${goal?.name}" akan dihapus. Penghapusan ini hanya menghapus catatannya dan tidak mengubah saldo dompet harianmu.`;

    if (Platform.OS === 'web') {
      if (window.confirm(`${title}\n\n${message}`)) {
        executeDelete();
      }
    } else {
      Alert.alert(title, message, [
        { text: 'Batal', style: 'cancel' },
        { text: 'Hapus', style: 'destructive', onPress: executeDelete },
      ]);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
      }}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={{ flex: 1 }} />
      </TouchableWithoutFeedback>

      <View className="bg-white rounded-t-[32px] px-5 pt-3 pb-8 shadow-2xl max-h-[90%]">
        {/* Drag Handle */}
        <View className="w-12 h-1.5 bg-slate-200 rounded-full self-center mb-3" />

        {/* Header */}
        <View className="flex-row items-center justify-between pb-3 mb-4 border-b border-slate-100">
          <View>
            <Text className="font-outfit-bold text-[19px] font-bold text-slate-900">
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
            hitSlop={8}
            className="w-9 h-9 rounded-full bg-slate-100 items-center justify-center active:bg-slate-200"
          >
            <Ionicons name="close" size={18} color="#475569" />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Error / Validation Banner */}
          {Boolean(displayedError) && (
            <View className="bg-rose-50 border border-rose-200 rounded-xl p-3 flex-row items-center mb-4">
              <Ionicons
                name="alert-circle"
                size={16}
                color="#E11D48"
                style={{ marginRight: 8 }}
              />
              <Text className="text-[12.5px] font-outfit-medium text-rose-700 flex-1">
                {displayedError}
              </Text>
            </View>
          )}

          {/* Auto-Complete Notice jika target disamakan dengan dana terkumpul */}
          {!displayedError && Boolean(autoCompleteNotice) && (
            <View className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex-row items-center mb-4">
              <Ionicons
                name="checkmark-circle"
                size={16}
                color="#059669"
                style={{ marginRight: 8 }}
              />
              <Text className="text-[12.5px] font-outfit-medium text-[#047857] flex-1">
                {autoCompleteNotice}
              </Text>
            </View>
          )}

          {/* 1. Nama Goal */}
          <View className="mb-4">
            <Text className="text-[12.5px] font-outfit-semibold font-semibold text-slate-700 mb-1.5">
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
              className={`bg-slate-50 rounded-2xl px-4 py-3.5 font-outfit-medium text-[15px] text-slate-900 border ${
                focusedField === 'name'
                  ? 'border-[#059669] bg-white'
                  : 'border-slate-200'
              }`}
            />
          </View>

          {/* 2. Target Dana (Rp) */}
          <View className="mb-4">
            <Text className="text-[12.5px] font-outfit-semibold font-semibold text-slate-700 mb-1.5">
              Nominal Target (Rp)
            </Text>
            <View
              className={`flex-row items-center rounded-2xl px-4 border ${
                targetValidationError
                  ? 'border-rose-400 bg-rose-50/30'
                  : focusedField === 'target'
                  ? 'border-[#059669] bg-white'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              <Text className="font-inter-bold text-[15px] font-bold text-slate-400 mr-2">
                Rp
              </Text>
              <TextInput
                value={formatDisplayRupiah(targetAmount)}
                onChangeText={handleNumericChange(setTargetAmount)}
                onFocus={() => setFocusedField('target')}
                onBlur={() => setFocusedField(null)}
                keyboardType="numeric"
                placeholder="10.000.000"
                placeholderTextColor="#94A3B8"
                className="flex-1 py-3.5 font-inter-bold text-[15px] font-bold text-slate-900"
              />
            </View>
          </View>

          {/* 3. Dana Awal (Hanya saat mode Buat Baru; mode Ubah fokus ke info target saja) */}
          {!isEdit && (
            <View className="mb-4">
              <Text className="text-[12.5px] font-outfit-semibold font-semibold text-slate-700 mb-1.5">
                Dana Awal (Opsional)
              </Text>
              <View
                className={`flex-row items-center rounded-2xl px-4 border ${
                  focusedField === 'collected'
                    ? 'border-[#059669] bg-white'
                    : 'border-slate-200 bg-slate-50'
                }`}
              >
                <Text className="font-inter-bold text-[15px] font-bold text-slate-400 mr-2">
                  Rp
                </Text>
                <TextInput
                  value={formatDisplayRupiah(collectedAmount)}
                  onChangeText={handleNumericChange(setCollectedAmount)}
                  onFocus={() => setFocusedField('collected')}
                  onBlur={() => setFocusedField(null)}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor="#94A3B8"
                  className="flex-1 py-3.5 font-inter-bold text-[15px] font-bold text-slate-900"
                />
              </View>
            </View>
          )}

          {/* 4. Tahun Target (Opsional) */}
          <View className="mb-6">
            <Text className="text-[12.5px] font-outfit-semibold font-semibold text-slate-700 mb-1.5">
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
              maxLength={4}
              className={`bg-slate-50 rounded-2xl px-4 py-3.5 font-inter-semibold text-[15px] text-slate-900 border ${
                focusedField === 'year'
                  ? 'border-[#059669] bg-white'
                  : 'border-slate-200'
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
                ? 'bg-slate-200'
                : 'bg-[#059669] active:bg-emerald-700'
            }`}
          >
            <Text
              className={`font-outfit-bold text-[15px] font-bold ${
                isSaveDisabled ? 'text-slate-400' : 'text-white'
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
              className="mt-3 py-3 rounded-2xl items-center justify-center bg-rose-50/70 border border-rose-100 active:bg-rose-100"
            >
              <Text className="font-outfit-bold text-[14px] font-bold text-rose-600">
                Hapus Goal Ini
              </Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
};

export const GoalFormBottomSheet = ({
  visible = false,
  goal = null,
  onClose,
  onSuccess,
}) => {
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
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
