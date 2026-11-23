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
 * Konten Form Edit Kategori yang di-mount dengan key unik berdasarkan category.id
 */
const EditCategoryContent = ({ category, onClose, onSuccess }) => {
  const { categories, editCategory } = useAppStore();

  const [editedName, setEditedName] = useState(category?.name || '');
  const [editedType, setEditedType] = useState(category?.type || 'expense');
  const [editedBudget, setEditedBudget] = useState(
    category?.monthly_budget ? String(category.monthly_budget) : ''
  );
  const [isNameFocused, setIsNameFocused] = useState(false);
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
    setEditedBudget(cleanDigits);
  };

  const formatDisplayRupiah = (val) => {
    if (!val) return '';
    return String(val).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  const handleSave = async () => {
    if (!category) return;

    setErrorMessage('');
    const cleanName = editedName.trim();
    if (!cleanName) {
      setErrorMessage('Nama kategori tidak boleh kosong.');
      return;
    }

    // Cek apakah ada duplikasi nama dengan kategori lain yang aktif pada tipe yang sama
    const isDuplicate =
      Array.isArray(categories) &&
      categories.some(
        (c) =>
          c.id !== category.id &&
          c.type === editedType &&
          c.name.toLowerCase() === cleanName.toLowerCase()
      );
    if (isDuplicate) {
      const typeLabel = editedType === 'income' ? 'Pemasukan' : 'Pengeluaran';
      const msg = `Kategori "${cleanName}" (${typeLabel}) sudah ada.`;
      setErrorMessage(msg);
      return;
    }

    try {
      setIsSubmitting(true);
      const budgetNum =
        editedType === 'expense' && editedBudget ? parseInt(editedBudget, 10) : 0;
      await editCategory(category.id, cleanName, editedType, budgetNum);
      setErrorMessage('');

      if (onSuccess) onSuccess();
      if (onClose) onClose();

      notifyUser('Sukses', `Data kategori "${cleanName}" berhasil diperbarui.`);
    } catch (error) {
      console.error('[EditCategoryBottomSheet Error]', error);
      const msg =
        error?.message || 'Terjadi kesalahan saat menyimpan perubahan kategori.';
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
      <TouchableWithoutFeedback onPress={onClose}>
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

        {/* Header Sheet */}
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
              Ubah Kategori
            </Text>
            <Text style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
              Sesuaikan nama, tipe, dan budget bulanan kategori ini.
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onClose}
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
          {/* Inline Error Message */}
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
                onPress={() => setEditedType('expense')}
                activeOpacity={0.8}
                style={{
                  flex: 1,
                  paddingVertical: 9,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 11,
                  flexDirection: 'row',
                  backgroundColor:
                    editedType === 'expense' ? '#EF4444' : 'transparent',
                }}
              >
                <Ionicons
                  name="arrow-down-circle"
                  size={15}
                  color={editedType === 'expense' ? '#FFFFFF' : '#64748B'}
                  style={{ marginRight: 6 }}
                />
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '700',
                    color:
                      editedType === 'expense' ? '#FFFFFF' : '#64748B',
                  }}
                >
                  Pengeluaran
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setEditedType('income')}
                activeOpacity={0.8}
                style={{
                  flex: 1,
                  paddingVertical: 9,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 11,
                  flexDirection: 'row',
                  backgroundColor:
                    editedType === 'income' ? '#006A4E' : 'transparent',
                }}
              >
                <Ionicons
                  name="arrow-up-circle"
                  size={15}
                  color={editedType === 'income' ? '#FFFFFF' : '#64748B'}
                  style={{ marginRight: 6 }}
                />
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '700',
                    color:
                      editedType === 'income' ? '#FFFFFF' : '#64748B',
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
                borderColor: isNameFocused ? '#006A4E' : '#E2E8F0',
                borderRadius: 14,
                paddingHorizontal: 16,
                height: 48,
                justifyContent: 'center',
              }}
            >
              <TextInput
                value={editedName}
                onChangeText={(text) => {
                  setEditedName(text);
                  setErrorMessage('');
                }}
                placeholder="Nama Kategori"
                placeholderTextColor="#94A3B8"
                onFocus={() => setIsNameFocused(true)}
                onBlur={() => setIsNameFocused(false)}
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
          {editedType === 'expense' && (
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
                  value={formatDisplayRupiah(editedBudget)}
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

        {/* Tombol Simpan Perubahan */}
        <TouchableOpacity
          onPress={handleSave}
          disabled={isSubmitting || !editedName.trim()}
          activeOpacity={0.85}
          style={{
            backgroundColor:
              isSubmitting || !editedName.trim() ? '#CBD5E1' : '#006A4E',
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
            {isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

export const EditCategoryBottomSheet = ({
  visible,
  category,
  onClose,
  onSuccess,
}) => {
  if (!visible || !category) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <EditCategoryContent
        key={`${category.id}-${category.name}-${category.type}-${category.monthly_budget || 0}`}
        category={category}
        onClose={onClose}
        onSuccess={onSuccess}
      />
    </Modal>
  );
};