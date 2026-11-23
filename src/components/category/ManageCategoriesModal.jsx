import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../store';
import { formatRupiah } from '../../utils';
import { SYSTEM_CATEGORY_NAMES } from '../../database';
import { AddCategoryBottomSheet } from './AddCategoryBottomSheet';
import { EditCategoryBottomSheet } from './EditCategoryBottomSheet';

/**
 * Komponen Kelola Kategori (ManageCategoriesModal)
 * Tampilan clean & native, konsisten dengan Kelola Dompet:
 * 1. Header: Back button, Title "Kelola Kategori", dan Info button.
 * 2. Deskripsi singkat tanpa banner mencolok.
 * 3. Tab Segmented Control: Pengeluaran & Pemasukan dengan badge angka.
 * 4. Tombol Tambah solid hijau tanpa icon/teks duplikat.
 * 5. Section "Daftar Kategori" dengan badge counter "{count} Kategori".
 * 6. Card kategori ramping & proporsional dengan aksen dot warna, nama, jumlah transaksi, serta aksi edit & hapus.
 * 7. Soft delete (is_active = 0) dengan proteksi minimal 1 kategori per tipe.
 */
export const ManageCategoriesModal = ({ visible, onClose }) => {
  const { categories, fetchCategories, deleteCategory, refreshHomeData } = useAppStore();

  // State Tab Filter Tipe: 'expense' | 'income'
  const [activeTab, setActiveTab] = useState('expense');

  // State untuk Bottom Sheet Tambah & Edit Kategori
  const [isAddSheetVisible, setIsAddSheetVisible] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  // State untuk Modal Konfirmasi Hapus Kategori (Soft Delete)
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [cannotDeleteWarning, setCannotDeleteWarning] = useState(false);

  // Muat data kategori terbaru saat modal dibuka
  useEffect(() => {
    if (visible) {
      fetchCategories();
    }
  }, [visible, fetchCategories]);

  // Filter daftar kategori aktif per tipe (sembunyikan kategori sistem internal)
  const userCategories = categories.filter(
    (c) => !SYSTEM_CATEGORY_NAMES.includes(c.name)
  );
  const expenseCategories = userCategories.filter((c) => c.type === 'expense');
  const incomeCategories = userCategories.filter((c) => c.type === 'income');
  const currentList = activeTab === 'expense' ? expenseCategories : incomeCategories;

  // Handler pull-to-refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchCategories();
    setIsRefreshing(false);
  };

  // Handler tombol info
  const handleInfoPress = () => {
    const msg =
      'Kelola kategori transaksi pengeluaran dan pemasukan serta atur budget bulanan. ' +
      'Kategori yang kamu hapus akan dinonaktifkan secara aman (soft delete), ' +
      'sehingga riwayat transaksi sebelumnya tetap utuh dan tersimpan rapi di laporan keuangan.';
    if (Platform.OS === 'web') {
      window.alert(`Tentang Kategori & Budget\n\n${msg}`);
    } else {
      Alert.alert('Tentang Kategori & Budget', msg, [{ text: 'Mengerti' }]);
    }
  };

  // Handler klik icon trash
  const handleDeletePress = (category) => {
    if (currentList.length <= 1) {
      setCannotDeleteWarning(true);
      return;
    }
    setCategoryToDelete(category);
  };

  // Konfirmasi eksekusi soft delete
  const handleConfirmDelete = async () => {
    if (!categoryToDelete) return;

    try {
      setIsDeleting(true);
      await deleteCategory(categoryToDelete.id);
      await refreshHomeData();
      const catName = categoryToDelete.name;
      setCategoryToDelete(null);

      const msg = `Kategori "${catName}" berhasil dinonaktifkan. Riwayat transaksi sebelumnya tetap aman tersimpan.`;
      if (Platform.OS === 'web') {
        window.alert(`Kategori Dihapus\n\n${msg}`);
      } else {
        Alert.alert('Kategori Dihapus', msg);
      }
    } catch (error) {
      console.error('[ManageCategoriesModal Delete Error]', error);
      const errMsg = error?.message || 'Gagal menghapus kategori.';
      if (Platform.OS === 'web') {
        window.alert(`Gagal Menghapus\n\n${errMsg}`);
      } else {
        Alert.alert('Gagal Menghapus', errMsg);
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView
        edges={['top', 'bottom', 'left', 'right']}
        style={{ flex: 1, backgroundColor: '#F8FAFC' }}
      >
        {/* 1. Header Bar */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 20,
            paddingVertical: 14,
            backgroundColor: '#FFFFFF',
            borderBottomWidth: 1,
            borderBottomColor: '#F1F5F9',
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onClose}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={{
                width: 36,
                height: 36,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 18,
                backgroundColor: '#F8FAFC',
              }}
            >
              <Ionicons name="arrow-back" size={22} color="#0F172A" />
            </TouchableOpacity>
            <Text
              style={{
                fontSize: 18,
                fontWeight: '700',
                color: '#0F172A',
                marginLeft: 12,
              }}
            >
              Kategori & Budget
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleInfoPress}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={{
              width: 36,
              height: 36,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 18,
              backgroundColor: '#F8FAFC',
            }}
          >
            <Ionicons
              name="information-circle-outline"
              size={22}
              color="#475569"
            />
          </TouchableOpacity>
        </View>

        {/* 2. Main Scrollable Content */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              colors={['#006A4E']}
            />
          }
        >
          {/* Deskripsi Bersih (Tanpa Banner Box Tebal) */}
          <Text
            style={{
              fontSize: 13,
              color: '#64748B',
              paddingHorizontal: 20,
              paddingTop: 14,
              paddingBottom: 12,
              lineHeight: 18,
            }}
          >
            Atur kategori transaksi serta tentukan batas budget bulanan (budget) untuk menjaga pengeluaranmu tetap aman.
          </Text>

          {/* Segmented Filter Tab: Pengeluaran vs Pemasukan */}
          <View
            style={{
              flexDirection: 'row',
              backgroundColor: '#E2E8F0',
              borderRadius: 14,
              padding: 4,
              marginHorizontal: 20,
              marginBottom: 12,
            }}
          >
            {/* Tab Pengeluaran */}
            <TouchableOpacity
              onPress={() => setActiveTab('expense')}
              activeOpacity={0.8}
              style={{
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: 9,
                borderRadius: 11,
                backgroundColor:
                  activeTab === 'expense' ? '#FFFFFF' : 'transparent',
                shadowColor: activeTab === 'expense' ? '#000' : 'transparent',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: activeTab === 'expense' ? 0.08 : 0,
                shadowRadius: 3,
                elevation: activeTab === 'expense' ? 1 : 0,
              }}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '700',
                  color: activeTab === 'expense' ? '#0F172A' : '#64748B',
                  marginRight: 6,
                }}
              >
                Pengeluaran
              </Text>
              <View
                style={{
                  backgroundColor:
                    activeTab === 'expense' ? '#FEE2E2' : '#CBD5E1',
                  paddingHorizontal: 6,
                  paddingVertical: 1.5,
                  borderRadius: 10,
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '700',
                    color:
                      activeTab === 'expense' ? '#DC2626' : '#475569',
                  }}
                >
                  {expenseCategories.length}
                </Text>
              </View>
            </TouchableOpacity>

            {/* Tab Pemasukan */}
            <TouchableOpacity
              onPress={() => setActiveTab('income')}
              activeOpacity={0.8}
              style={{
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: 9,
                borderRadius: 11,
                backgroundColor:
                  activeTab === 'income' ? '#FFFFFF' : 'transparent',
                shadowColor: activeTab === 'income' ? '#000' : 'transparent',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: activeTab === 'income' ? 0.08 : 0,
                shadowRadius: 3,
                elevation: activeTab === 'income' ? 1 : 0,
              }}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '700',
                  color: activeTab === 'income' ? '#0F172A' : '#64748B',
                  marginRight: 6,
                }}
              >
                Pemasukan
              </Text>
              <View
                style={{
                  backgroundColor:
                    activeTab === 'income' ? '#D1FAE5' : '#CBD5E1',
                  paddingHorizontal: 6,
                  paddingVertical: 1.5,
                  borderRadius: 10,
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '700',
                    color:
                      activeTab === 'income' ? '#059669' : '#475569',
                  }}
                >
                  {incomeCategories.length}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Tombol Tambah Kategori (Solid Hijau MonGet, Single Icon, No Redundant +) */}
          <TouchableOpacity
            onPress={() => setIsAddSheetVisible(true)}
            activeOpacity={0.85}
            style={{
              backgroundColor: '#006A4E',
              borderRadius: 14,
              paddingVertical: 12,
              paddingHorizontal: 16,
              marginHorizontal: 20,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: '#006A4E',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.15,
              shadowRadius: 4,
              elevation: 2,
            }}
          >
            <Ionicons name="add-circle" size={19} color="#FFFFFF" />
            <Text
              style={{
                fontSize: 14,
                fontWeight: '700',
                color: '#FFFFFF',
                marginLeft: 8,
              }}
            >
              Tambah Kategori {activeTab === 'expense' ? 'Pengeluaran' : 'Pemasukan'}
            </Text>
          </TouchableOpacity>

          {/* Section Header: DAFTAR KATEGORI */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginHorizontal: 20,
              marginTop: 22,
              marginBottom: 10,
            }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: '700',
                color: '#0F172A',
              }}
            >
              Daftar Kategori
            </Text>
            <View
              style={{
                backgroundColor: '#E0E7FF',
                paddingHorizontal: 10,
                paddingVertical: 3,
                borderRadius: 12,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: '700',
                  color: '#3730A3',
                }}
              >
                {currentList.length} Kategori
              </Text>
            </View>
          </View>

          {/* Empty State */}
          {currentList.length === 0 ? (
            <View
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 16,
                padding: 28,
                marginHorizontal: 20,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1,
                borderColor: '#F1F5F9',
              }}
            >
              <Ionicons name="pricetags-outline" size={32} color="#94A3B8" />
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '600',
                  color: '#64748B',
                  marginTop: 8,
                  textAlign: 'center',
                }}
              >
                Belum ada kategori {activeTab === 'expense' ? 'pengeluaran' : 'pemasukan'}
              </Text>
            </View>
          ) : (
            currentList.map((item) => (
              <View
                key={item.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 16,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  marginHorizontal: 20,
                  marginBottom: 8,
                  borderWidth: 1,
                  borderColor: '#F1F5F9',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.03,
                  shadowRadius: 2,
                  elevation: 1,
                }}
              >
                {/* Info Kategori Ramping dengan Aksen Dot Minimalis */}
                <View style={{ flex: 1, marginRight: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: 4,
                        backgroundColor:
                          activeTab === 'expense' ? '#EF4444' : '#10B981',
                        marginRight: 8,
                      }}
                    />
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: '700',
                        color: '#0F172A',
                      }}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {item.name}
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontSize: 12,
                      color: '#94A3B8',
                      marginTop: 2,
                      marginLeft: 15,
                    }}
                  >
                    {`${item.transaction_count || 0} transaksi`}
                    {item.type === 'expense'
                      ? item.monthly_budget > 0
                        ? ` • Budget: Rp ${formatRupiah(item.monthly_budget, false)}/bln`
                        : ' • Tanpa batas budget'
                      : ''}
                  </Text>
                </View>

                {/* Tombol Aksi: Edit & Hapus (Minimalis & Elegan) */}
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <TouchableOpacity
                    onPress={() => setEditingCategory(item)}
                    activeOpacity={0.7}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    style={{ padding: 6, marginRight: 4 }}
                  >
                    <Ionicons name="pencil-outline" size={18} color="#475569" />
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleDeletePress(item)}
                    activeOpacity={0.7}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    style={{ padding: 6 }}
                  >
                    <Ionicons name="trash-outline" size={18} color="#E11D48" />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </ScrollView>

        {/* 3. Bottom Sheet: Tambah Kategori */}
        <AddCategoryBottomSheet
          visible={isAddSheetVisible}
          defaultType={activeTab}
          onClose={() => setIsAddSheetVisible(false)}
          onSuccess={() => {
            fetchCategories();
            refreshHomeData();
          }}
        />

        {/* 4. Bottom Sheet: Edit Kategori */}
        <EditCategoryBottomSheet
          visible={!!editingCategory}
          category={editingCategory}
          onClose={() => setEditingCategory(null)}
          onSuccess={() => {
            fetchCategories();
            refreshHomeData();
          }}
        />

        {/* 5. Modal Peringatan: Tidak Bisa Hapus Kategori Terakhir */}
        <Modal
          visible={cannotDeleteWarning}
          transparent
          animationType="fade"
          onRequestClose={() => setCannotDeleteWarning(false)}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: 'rgba(0, 0, 0, 0.55)',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 24,
            }}
          >
            <View
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                padding: 22,
                width: '100%',
                maxWidth: 360,
                alignItems: 'center',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.15,
                shadowRadius: 16,
                elevation: 10,
              }}
            >
              <View
                style={{
                  width: 50,
                  height: 50,
                  borderRadius: 25,
                  backgroundColor: '#FEF3C7',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 14,
                }}
              >
                <Ionicons name="warning" size={28} color="#D97706" />
              </View>

              <Text
                style={{
                  fontSize: 17,
                  fontWeight: '700',
                  color: '#0F172A',
                  textAlign: 'center',
                  marginBottom: 6,
                }}
              >
                Tidak Bisa Menghapus
              </Text>

              <Text
                style={{
                  fontSize: 13,
                  color: '#64748B',
                  textAlign: 'center',
                  lineHeight: 19,
                  marginBottom: 18,
                }}
              >
                Kamu membutuhkan minimal 1 kategori{' '}
                {activeTab === 'expense' ? 'pengeluaran' : 'pemasukan'} aktif.
                Silakan tambahkan kategori lain terlebih dahulu jika ingin
                menghapus kategori ini.
              </Text>

              <TouchableOpacity
                onPress={() => setCannotDeleteWarning(false)}
                activeOpacity={0.85}
                style={{
                  backgroundColor: '#006A4E',
                  paddingVertical: 12,
                  paddingHorizontal: 24,
                  borderRadius: 12,
                  width: '100%',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    color: '#FFFFFF',
                    fontSize: 14,
                    fontWeight: '700',
                  }}
                >
                  Saya Mengerti
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* 6. Modal Konfirmasi Hapus Kategori (Soft Delete) */}
        <Modal
          visible={!!categoryToDelete}
          transparent
          animationType="fade"
          onRequestClose={() => !isDeleting && setCategoryToDelete(null)}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: 'rgba(0, 0, 0, 0.55)',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 24,
            }}
          >
            <View
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                padding: 22,
                width: '100%',
                maxWidth: 360,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.15,
                shadowRadius: 16,
                elevation: 10,
              }}
            >
              <View
                style={{
                  width: 50,
                  height: 50,
                  borderRadius: 25,
                  backgroundColor: '#FEE2E2',
                  alignItems: 'center',
                  justifyContent: 'center',
                  alignSelf: 'center',
                  marginBottom: 14,
                }}
              >
                <Ionicons name="trash-outline" size={26} color="#EF4444" />
              </View>

              <Text
                style={{
                  fontSize: 17,
                  fontWeight: '700',
                  color: '#0F172A',
                  textAlign: 'center',
                  marginBottom: 6,
                }}
              >
                {`Hapus Kategori "${categoryToDelete?.name || ''}"?`}
              </Text>

              <Text
                style={{
                  fontSize: 13,
                  color: '#64748B',
                  textAlign: 'center',
                  lineHeight: 19,
                  marginBottom: 18,
                }}
              >
                Kategori ini akan dinonaktifkan (soft delete).
                {categoryToDelete?.transaction_count > 0
                  ? ` Sebanyak ${categoryToDelete.transaction_count} transaksi yang menggunakan kategori ini akan tetap aman tersimpan di riwayat.`
                  : ' Kategori ini belum memiliki transaksi.'}
              </Text>

              {/* Action Buttons: Batal & Hapus */}
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TouchableOpacity
                  onPress={() => setCategoryToDelete(null)}
                  disabled={isDeleting}
                  activeOpacity={0.8}
                  style={{
                    flex: 1,
                    backgroundColor: '#F1F5F9',
                    paddingVertical: 12,
                    borderRadius: 12,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '700',
                      color: '#475569',
                    }}
                  >
                    Batal
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleConfirmDelete}
                  disabled={isDeleting}
                  activeOpacity={0.8}
                  style={{
                    flex: 1,
                    backgroundColor: isDeleting ? '#94A3B8' : '#EF4444',
                    paddingVertical: 12,
                    borderRadius: 12,
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'row',
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '700',
                      color: '#FFFFFF',
                    }}
                  >
                    {isDeleting ? 'Menghapus...' : 'Hapus'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </Modal>
  );
};
