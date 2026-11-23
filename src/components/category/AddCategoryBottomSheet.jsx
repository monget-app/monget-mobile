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

/**
 * Konten Form Tambah Kategori
 */
const AddCategoryContent = ({ defaultType, onClose, onSuccess }) => {
  const { categories, addCategory } = useAppStore();

  const [categoryName, setCategoryName] = useState('');
  const [categoryType, setCategoryType] = useState(defaultType || 'expense');
  const [monthlyBudget, setMonthlyBudget] = useState('');
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isBudgetFocused, setIsBudgetFocused] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const notifyUser = (title, message) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}\n\n${message || ''}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleBudgetChange = (val) => {
    setErrorMessage('');
    const cleanDigits = val.replace(/\D/g, '');
    setMonthlyBudget(cleanDigits);
  };

  const formatDisplayRupiah = (val) => {
    if (!val) return '';
    return String(val).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  const handleClose = () => {
    setCategoryName('');
    setMonthlyBudget('');
    setErrorMessage('');
    if (onClose) onClose();
  };

  const handleAddCategory = async () => {
    setErrorMessage('');
    const cleanName = categoryName.trim();
    if (!cleanName) {
      setErrorMessage('Silakan masukkan nama kategori.');
      return;
    }

    // Cek duplikasi nama kategori aktif pada tipe yang sama
    const isDuplicate =
      Array.isArray(categories) &&
      categories.some(
        (c) =>
          c?.type === categoryType &&
          c?.name &&
          c.name.toLowerCase() === cleanName.toLowerCase()
      );
    if (isDuplicate) {
      const typeLabel = categoryType === 'income' ? 'Pemasukan' : 'Pengeluaran';
      const msg = `Kategori "${cleanName}" (${typeLabel}) sudah ada.`;
      setErrorMessage(msg);
      return;
    }

    try {
      setIsSubmitting(true);
      const budgetNum =
        categoryType === 'expense' && monthlyBudget ? parseInt(monthlyBudget, 10) : 0;
      await addCategory(cleanName, categoryType, budgetNum);
      setCategoryName('');
      setMonthlyBudget('');
      setErrorMessage('');
      if (onSuccess) onSuccess();
      if (onClose) onClose();

      const typeLabel = categoryType === 'income' ? 'Pemasukan' : 'Pengeluaran';
      notifyUser(
        'Sukses Menambahkan Kategori!',
        `Kategori ${typeLabel} "${cleanName}" berhasil ditambahkan.`
      );
    } catch (error) {
      console.error('[AddCategoryBottomSheet Error]', error);
      const msg =
        error?.message || 'Terjadi kesalahan saat menambahkan kategori.';
      setErrorMessage(msg);
      notifyUser('Gagal Menyimpan', msg);
    } finally {
      setIsSubmitting(false);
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
      <TouchableWithoutFeedback onPress={handleClose}>
        <View style={{ flex: 1 }} />
      </TouchableWithoutFeedback>

      <View
        style={{
          backgroundColor: '#FFFFFF',
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          padding: 24,
          paddingBottom: Platform.OS === 'ios' ? 36 : 24,
          maxHeight: '90%',
          borderTopWidth: 1,
          borderTopColor: '#F1F5F9',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.12,
          shadowRadius: 16,
          elevation: 20,
        }}
      >
        {/* Drag Handle Indicator */}
        <View
          style={{
            width: 40,
            height: 5,
            backgroundColor: '#E2E8F0',
            borderRadius: 3,
            alignSelf: 'center',
            marginBottom: 16,
          }}
        />

        {/* Header Bottom Sheet */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 18,
          }}
        >
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: '700',
                color: '#0F172A',
              }}
            >
              Tambah Kategori Baru
            </Text>
            <Text style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
              Buat kategori untuk mempermudah pencatatan keuangan.
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleClose}
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: '#F1F5F9',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="close" size={18} color="#64748B" />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ marginBottom: 12 }}>
          {/* Inline Error Message Banner */}
          {errorMessage ? (
            <View
              style={{
                backgroundColor: '#FEF2F2',
                borderWidth: 1,
                borderColor: '#FECACA',
                borderRadius: 12,
                padding: 10,
                marginBottom: 14,
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              <Ionicons name="alert-circle" size={16} color="#E11D48" />
              <Text
                style={{
                  fontSize: 12,
                  color: '#BE123C',
                  marginLeft: 8,
                  flex: 1,
                  fontWeight: '500',
                }}
              >
                {errorMessage}
              </Text>
            </View>
          ) : null}

          {/* 1. Switcher Tipe Kategori */}
          <View style={{ marginBottom: 16 }}>
            <Text
              style={{
                fontSize: 13,
                fontWeight: '600',
                color: '#334155',
                marginBottom: 8,
              }}
            >
              Tipe Kategori <Text style={{ color: '#EF4444' }}>*</Text>
            </Text>
            <View
              style={{
                flexDirection: 'row',
                backgroundColor: '#F1F5F9',
                borderRadius: 14,
                padding: 3,
              }}
            >
              <TouchableOpacity
                onPress={() => setCategoryType('expense')}
                activeOpacity={0.8}
                style={{
                  flex: 1,
                  paddingVertical: 9,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 11,
                  flexDirection: 'row',
                  backgroundColor:
                    categoryType === 'expense' ? '#EF4444' : 'transparent',
                }}
              >
                <Ionicons
                  name="arrow-down-circle"
                  size={15}
                  color={categoryType === 'expense' ? '#FFFFFF' : '#64748B'}
                  style={{ marginRight: 6 }}
                />
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '700',
                    color:
                      categoryType === 'expense' ? '#FFFFFF' : '#64748B',
                  }}
                >
                  Pengeluaran
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setCategoryType('income')}
                activeOpacity={0.8}
                style={{
                  flex: 1,
                  paddingVertical: 9,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 11,
                  flexDirection: 'row',
                  backgroundColor:
                    categoryType === 'income' ? '#006A4E' : 'transparent',
                }}
              >
                <Ionicons
                  name="arrow-up-circle"
                  size={15}
                  color={categoryType === 'income' ? '#FFFFFF' : '#64748B'}
                  style={{ marginRight: 6 }}
                />
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '700',
                    color:
                      categoryType === 'income' ? '#FFFFFF' : '#64748B',
                  }}
                >
                  Pemasukan
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* 2. Field: Nama Kategori */}
          <View style={{ marginBottom: 12 }}>
            <Text
              style={{
                fontSize: 13,
                fontWeight: '600',
                color: '#334155',
                marginBottom: 8,
              }}
            >
              Nama Kategori <Text style={{ color: '#EF4444' }}>*</Text>
            </Text>
            <View
              style={{
                backgroundColor: '#FFFFFF',
                borderWidth: 1.5,
                borderColor: isInputFocused ? '#006A4E' : '#E2E8F0',
                borderRadius: 14,
                paddingHorizontal: 16,
                height: 48,
                justifyContent: 'center',
              }}
            >
              <TextInput
                value={categoryName}
                onChangeText={(text) => {
                  setCategoryName(text);
                  setErrorMessage('');
                }}
                placeholder="Contoh: Belanja, Bensin, Freelance..."
                placeholderTextColor="#94A3B8"
                onFocus={() => setIsInputFocused(true)}
                onBlur={() => setIsInputFocused(false)}
                style={[
                  {
                    flex: 1,
                    fontSize: 14,
                    color: '#0F172A',
                    fontWeight: '500',
                  },
                  Platform.OS === 'web'
                    ? { outlineStyle: 'none' }
                    : undefined,
                ]}
                maxLength={40}
              />
            </View>
          </View>

          {/* 3. Field: Budget Bulanan / Budget (Khusus Pengeluaran) */}
          {categoryType === 'expense' && (
            <View style={{ marginBottom: 12 }}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                }}
              >
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '600',
                    color: '#334155',
                  }}
                >
                  Budget Bulanan / Budget (Opsional)
                </Text>
                <Text style={{ fontSize: 11, color: '#94A3B8' }}>
                  Kosongkan jika tanpa limit
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: '#FFFFFF',
                  borderWidth: 1.5,
                  borderColor: isBudgetFocused ? '#006A4E' : '#E2E8F0',
                  borderRadius: 14,
                  paddingHorizontal: 16,
                  height: 48,
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '700',
                    color: '#64748B',
                    marginRight: 8,
                  }}
                >
                  Rp
                </Text>
                <TextInput
                  value={formatDisplayRupiah(monthlyBudget)}
                  onChangeText={handleBudgetChange}
                  placeholder="0"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  onFocus={() => setIsBudgetFocused(true)}
                  onBlur={() => setIsBudgetFocused(false)}
                  style={[
                    {
                      flex: 1,
                      fontSize: 14,
                      color: '#0F172A',
                      fontWeight: '600',
                    },
                    Platform.OS === 'web'
                      ? { outlineStyle: 'none' }
                      : undefined,
                  ]}
                  maxLength={15}
                />
              </View>
            </View>
          )}
        </ScrollView>

        {/* Tombol Simpan */}
        <TouchableOpacity
          onPress={handleAddCategory}
          disabled={isSubmitting || !categoryName.trim()}
          activeOpacity={0.85}
          style={{
            backgroundColor:
              isSubmitting || !categoryName.trim() ? '#CBD5E1' : '#006A4E',
            paddingVertical: 13,
            borderRadius: 14,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
          }}
        >
          <Ionicons
            name="checkmark-circle-outline"
            size={18}
            color="#FFFFFF"
            style={{ marginRight: 6 }}
          />
          <Text
            style={{
              fontSize: 14,
              fontWeight: '700',
              color: '#FFFFFF',
            }}
          >
            {isSubmitting ? 'Menyimpan...' : 'Simpan Kategori'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

export const AddCategoryBottomSheet = ({
  visible,
  onClose,
  onSuccess,
  defaultType = 'expense',
}) => {
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <AddCategoryContent
        key={`${defaultType}-${visible}`}
        defaultType={defaultType}
        onClose={onClose}
        onSuccess={onSuccess}
      />
    </Modal>
  );
};