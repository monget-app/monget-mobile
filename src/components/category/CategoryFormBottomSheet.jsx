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
import { useReduceMotion, useKeyboardInset } from '../../hooks';
import { colors } from '../../theme/colors';
import { formatInputRupiah, normalizeCycleStartDay, showAlert } from '../../utils';
import { CycleStartBottomSheet } from '../profile/CycleStartBottomSheet';

/**
 * Konten Form Tambah / Edit Kategori yang dimount dengan key unik
 * agar state selalu sinkron tanpa setState di dalam useEffect.
 */
const CategoryFormContent = ({
  mode = 'add',
  category = null,
  defaultType = 'expense',
  onClose,
  onSuccess,
}) => {
  const { categories, preferences, addCategory, editCategory } = useAppStore(
    useShallow((state) => ({
      categories: state.categories,
      preferences: state.preferences,
      addCategory: state.addCategory,
      editCategory: state.editCategory,
    }))
  );
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const keyboardHeight = useKeyboardInset();
  const isEdit = mode === 'edit' && Boolean(category);
  const cycleStartDay = normalizeCycleStartDay(preferences?.cycleStartDay);
  const [isCycleSheetVisible, setIsCycleSheetVisible] = useState(false);

  const [categoryName, setCategoryName] = useState(
    isEdit ? category?.name || '' : ''
  );
  const [categoryType, setCategoryType] = useState(
    isEdit ? category?.type || 'expense' : defaultType || 'expense'
  );
  const [monthlyBudget, setMonthlyBudget] = useState(
    isEdit && category?.monthly_budget ? String(category.monthly_budget) : ''
  );
  const [isNameFocused, setIsNameFocused] = useState(false);
  const [isBudgetFocused, setIsBudgetFocused] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleBudgetChange = (val) => {
    setErrorMessage('');
    setMonthlyBudget(val.replace(/\D/g, ''));
  };

  const handleClose = () => {
    if (!isEdit) {
      setCategoryName('');
      setMonthlyBudget('');
    }
    setErrorMessage('');
    if (onClose) onClose();
  };

  const handleSubmit = async () => {
    if (isEdit && !category) return;

    setErrorMessage('');
    const cleanName = categoryName.trim();
    if (!cleanName) {
      setErrorMessage(
        isEdit ? 'Nama kategori tidak boleh kosong.' : 'Silakan masukkan nama kategori.'
      );
      return;
    }

    const isDuplicate =
      Array.isArray(categories) &&
      categories.some(
        (c) =>
          (!isEdit || c.id !== category.id) &&
          c?.type === categoryType &&
          c?.name &&
          c.name.toLowerCase() === cleanName.toLowerCase()
      );
    if (isDuplicate) {
      const typeLabel = categoryType === 'income' ? 'Pemasukan' : 'Pengeluaran';
      setErrorMessage(`Kategori "${cleanName}" (${typeLabel}) sudah ada.`);
      return;
    }

    try {
      setIsSubmitting(true);
      const budgetNum =
        categoryType === 'expense' && monthlyBudget ? parseInt(monthlyBudget, 10) : 0;

      if (isEdit) {
        await editCategory(category.id, cleanName, categoryType, budgetNum);
      } else {
        await addCategory(cleanName, categoryType, budgetNum);
        setCategoryName('');
        setMonthlyBudget('');
      }

      setErrorMessage('');
      if (onSuccess) onSuccess();
      if (onClose) onClose();

      if (isEdit) {
        showAlert('Sukses', `Data kategori "${cleanName}" berhasil diperbarui.`);
      } else {
        const typeLabel = categoryType === 'income' ? 'Pemasukan' : 'Pengeluaran';
        showAlert(
          'Sukses Menambahkan Kategori!',
          `Kategori ${typeLabel} "${cleanName}" berhasil ditambahkan.`
        );
      }
    } catch (error) {
      console.error(
        isEdit ? '[EditCategoryBottomSheet Error]' : '[AddCategoryBottomSheet Error]',
        error
      );
      const msg =
        error?.message ||
        (isEdit
          ? 'Terjadi kesalahan saat menyimpan perubahan kategori.'
          : 'Terjadi kesalahan saat menambahkan kategori.');
      setErrorMessage(msg);
      showAlert('Gagal Menyimpan', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ paddingBottom: keyboardHeight }}
      className="flex-1 justify-end bg-slate-900/50"
    >
      <TouchableWithoutFeedback onPress={handleClose}>
        <View className="flex-1" />
      </TouchableWithoutFeedback>

      <View
        style={{ paddingBottom: keyboardHeight > 0 ? 16 : Math.max(insets.bottom + 20, 24) }}
        className="bg-white dark:bg-slate-900 rounded-t-[28px] px-6 pt-4 shadow-2xl border-t border-slate-100 dark:border-slate-800 max-h-[90%]"
      >
        {/* Drag Handle Indicator */}
        <View className="w-10 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full self-center mb-4" />

        {/* Header Bottom Sheet */}
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-1 pr-2">
            <Text className="font-outfit-bold text-[18px] font-bold text-slate-900 dark:text-slate-50">
              {isEdit ? 'Ubah Kategori' : 'Tambah Kategori Baru'}
            </Text>
            <Text className="font-outfit text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
              {isEdit
                ? 'Sesuaikan nama, tipe, dan budget bulanan kategori ini.'
                : 'Buat kategori untuk mempermudah pencatatan keuangan.'}
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleClose}
            accessibilityRole="button"
            accessibilityLabel="Tutup"
            hitSlop={8}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center active:bg-slate-200 dark:active:bg-slate-700"
          >
            <Ionicons name="close" size={18} color={isDark ? '#CBD5E1' : '#64748B'} />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          className="mb-3"
        >
          {/* Inline Error Message */}
          {errorMessage ? (
            <View className="bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 rounded-xl p-2.5 mb-3.5 flex-row items-center">
              <Ionicons name="alert-circle" size={16} color={isDark ? '#FB7185' : '#E11D48'} />
              <Text className="font-outfit-medium text-[12px] font-medium text-rose-700 dark:text-rose-300 ml-2 flex-1">
                {errorMessage}
              </Text>
            </View>
          ) : null}

          {/* 1. Switcher Tipe Kategori */}
          <View className="mb-4">
            <Text className="font-outfit-semibold text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Tipe Kategori <Text className="font-outfit-bold text-rose-500">*</Text>
            </Text>
            <View className="flex-row bg-slate-100 dark:bg-slate-800 rounded-2xl p-1">
              <TouchableOpacity
                onPress={() => setCategoryType('expense')}
                activeOpacity={0.8}
                className={`flex-1 py-2.5 rounded-xl flex-row items-center justify-center ${
                  categoryType === 'expense' ? 'bg-rose-500' : 'bg-transparent'
                }`}
              >
                <Ionicons
                  name="arrow-down-circle"
                  size={15}
                  color={categoryType === 'expense' ? '#FFFFFF' : (isDark ? '#94A3B8' : '#64748B')}
                  style={{ marginRight: 6 }}
                />
                <Text
                  className={`font-outfit-bold text-[13px] font-bold ${
                    categoryType === 'expense' ? 'text-white' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Pengeluaran
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setCategoryType('income')}
                activeOpacity={0.8}
                className={`flex-1 py-2.5 rounded-xl flex-row items-center justify-center ${
                  categoryType === 'income' ? 'bg-brand' : 'bg-transparent'
                }`}
              >
                <Ionicons
                  name="arrow-up-circle"
                  size={15}
                  color={categoryType === 'income' ? '#FFFFFF' : (isDark ? '#94A3B8' : '#64748B')}
                  style={{ marginRight: 6 }}
                />
                <Text
                  className={`font-outfit-bold text-[13px] font-bold ${
                    categoryType === 'income' ? 'text-white' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Pemasukan
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* 2. Field: Nama Kategori */}
          <View className="mb-3.5">
            <Text className="font-outfit-semibold text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Nama Kategori <Text className="font-outfit-bold text-rose-500">*</Text>
            </Text>
            <View
              className={`bg-white dark:bg-slate-800 rounded-2xl px-4 h-12 justify-center border ${
                isNameFocused ? 'border-brand dark:border-emerald-500' : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              <TextInput
                value={categoryName}
                onChangeText={(text) => {
                  setCategoryName(text);
                  setErrorMessage('');
                }}
                placeholder={
                  isEdit ? 'Nama Kategori' : 'Contoh: Belanja, Bensin, Freelance...'
                }
                placeholderTextColor="#94A3B8"
                selectionColor={isDark ? '#34D399' : colors.brand}
                onFocus={() => setIsNameFocused(true)}
                onBlur={() => setIsNameFocused(false)}
                className="flex-1 font-outfit-medium text-[14px] font-medium text-slate-900 dark:text-slate-50 p-0"
                style={Platform.OS === 'web' ? { outlineStyle: 'none' } : undefined}
                maxLength={40}
              />
            </View>
          </View>

          {/* 3. Field: Budget Bulanan (Khusus Pengeluaran) */}
          {categoryType === 'expense' && (
            <View className="mb-3">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="font-outfit-semibold text-[13px] font-semibold text-slate-700 dark:text-slate-300">
                  Budget Bulanan (Opsional)
                </Text>
                <Text className="font-outfit text-[11px] text-slate-400">
                  Kosongkan jika tanpa limit
                </Text>
              </View>
              <View
                className={`bg-white dark:bg-slate-800 rounded-2xl px-4 h-12 flex-row items-center border ${
                  isBudgetFocused ? 'border-brand dark:border-emerald-500' : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <Text className="font-numeric-bold text-[14px] font-bold text-slate-500 dark:text-slate-400 mr-2">
                  Rp
                </Text>
                <TextInput
                  value={formatInputRupiah(monthlyBudget)}
                  onChangeText={handleBudgetChange}
                  placeholder="0"
                  placeholderTextColor="#94A3B8"
                  selectionColor={isDark ? '#34D399' : colors.brand}
                  keyboardType="numeric"
                  onFocus={() => setIsBudgetFocused(true)}
                  onBlur={() => setIsBudgetFocused(false)}
                  className="flex-1 font-numeric-bold text-[14px] font-bold text-slate-900 dark:text-slate-50 p-0"
                  style={Platform.OS === 'web' ? { outlineStyle: 'none' } : undefined}
                  maxLength={15}
                />
              </View>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setIsCycleSheetVisible(true)}
                className="mt-2 flex-row items-center self-start"
              >
                <Text className="font-outfit text-[11.5px] text-slate-500 dark:text-slate-400">
                  Berlaku per siklus mulai tgl{' '}
                  <Text className="font-numeric-bold font-bold text-slate-700 dark:text-slate-200">
                    {cycleStartDay}
                  </Text>{' '}
                  <Text className="font-outfit-semibold font-semibold text-brand dark:text-emerald-400">
                    (ubah di Siklus Bulanan)
                  </Text>
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>

        {/* Pintasan Siklus Bulanan langsung dari Form Limit Budget */}
        <CycleStartBottomSheet
          visible={isCycleSheetVisible}
          onClose={() => setIsCycleSheetVisible(false)}
        />

        {/* Tombol Simpan */}
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={isSubmitting || !categoryName.trim()}
          activeOpacity={0.85}
          className={`py-3.5 rounded-2xl items-center justify-center flex-row ${
            isSubmitting || !categoryName.trim()
              ? 'bg-slate-300 dark:bg-slate-700'
              : 'bg-brand active:bg-brand-pressed'
          }`}
        >
          <Ionicons
            name="checkmark-circle-outline"
            size={18}
            color="#FFFFFF"
            style={{ marginRight: 6 }}
          />
          <Text className="font-outfit-bold text-[14px] font-bold text-white">
            {isSubmitting
              ? 'Menyimpan...'
              : isEdit
              ? 'Simpan Perubahan'
              : 'Simpan Kategori'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

export const CategoryFormBottomSheet = ({
  visible,
  mode = 'add',
  category = null,
  defaultType = 'expense',
  onClose,
  onSuccess,
}) => {
  const reduceMotion = useReduceMotion();
  const isEdit = mode === 'edit';
  if (!visible || (isEdit && !category)) return null;

  const contentKey = isEdit
    ? `${category.id}-${category.name}-${category.type}-${category.monthly_budget || 0}`
    : `add-${defaultType}-${visible}`;

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'fade' : 'slide'}
      onRequestClose={onClose}
    >
      <CategoryFormContent
        key={contentKey}
        mode={mode}
        category={category}
        defaultType={defaultType}
        onClose={onClose}
        onSuccess={onSuccess}
      />
    </Modal>
  );
};

export default CategoryFormBottomSheet;
