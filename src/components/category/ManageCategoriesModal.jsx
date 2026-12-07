import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../store';
import {
  formatRupiah,
  normalizeCycleStartDay,
  showAlert,
} from '../../utils';
import { SYSTEM_CATEGORY_NAMES } from '../../database';
import { SubScreenHeader } from '../ui';
import { EmptyState, InfoModal } from '../common';
import { CycleStartBottomSheet } from '../profile/CycleStartBottomSheet';
import { AddCategoryBottomSheet } from './AddCategoryBottomSheet';
import { EditCategoryBottomSheet } from './EditCategoryBottomSheet';

/**
 * Komponen Kelola Kategori (ManageCategoriesModal)
 * Mengikuti DESIGN_SYSTEM.md: Tailwind NativeWind, warna brand #006A4E,
 * tipografi Outfit (UI) & Inter (angka/nominal), serta kartu #FFFFFF di atas kanvas #F8FAFC.
 */
export const ManageCategoriesModal = ({ visible, onClose }) => {
  const {
    categories,
    preferences,
    fetchCategories,
    deleteCategory,
    refreshHomeData,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState('expense');
  const [isAddSheetVisible, setIsAddSheetVisible] = useState(false);
  const [isCycleSheetVisible, setIsCycleSheetVisible] = useState(false);
  const [isInfoModalVisible, setIsInfoModalVisible] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const cycleStartDay = normalizeCycleStartDay(preferences?.cycleStartDay);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [cannotDeleteWarning, setCannotDeleteWarning] = useState(false);

  useEffect(() => {
    if (visible) {
      fetchCategories();
    }
  }, [visible, fetchCategories]);

  const userCategories = categories.filter(
    (c) => !SYSTEM_CATEGORY_NAMES.includes(c.name)
  );
  const expenseCategories = userCategories.filter((c) => c.type === 'expense');
  const incomeCategories = userCategories.filter((c) => c.type === 'income');
  const currentList = activeTab === 'expense' ? expenseCategories : incomeCategories;

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchCategories();
    setIsRefreshing(false);
  };

  const handleInfoPress = () => {
    setIsInfoModalVisible(true);
  };

  const handleDeletePress = (category) => {
    if (currentList.length <= 1) {
      setCannotDeleteWarning(true);
      return;
    }
    setCategoryToDelete(category);
  };

  const handleConfirmDelete = async () => {
    if (!categoryToDelete) return;

    try {
      setIsDeleting(true);
      await deleteCategory(categoryToDelete.id);
      await refreshHomeData();
      const catName = categoryToDelete.name;
      setCategoryToDelete(null);

      showAlert(
        'Kategori Dihapus',
        `Kategori "${catName}" berhasil dinonaktifkan. Riwayat transaksi sebelumnya tetap aman tersimpan.`
      );
    } catch (error) {
      console.error('[ManageCategoriesModal Delete Error]', error);
      showAlert('Gagal Menghapus', error?.message || 'Gagal menghapus kategori.');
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
        className="flex-1 bg-[#F8FAFC]"
      >
        {/* 1. Header Bar Konsisten */}
        <SubScreenHeader
          title="Kategori & Budget"
          onBackPress={onClose}
          onInfoPress={handleInfoPress}
        />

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
          {/* Segmented Filter Tab: Pengeluaran vs Pemasukan */}
          <View
            className={`flex-row bg-slate-200/80 rounded-2xl p-1 mx-5 mt-4 ${
              activeTab === 'expense' ? 'mb-2.5' : 'mb-3'
            }`}
          >
            <TouchableOpacity
              onPress={() => setActiveTab('expense')}
              activeOpacity={0.8}
              className={`flex-1 flex-row items-center justify-center py-2.5 rounded-xl ${
                activeTab === 'expense' ? 'bg-white shadow-xs' : 'bg-transparent'
              }`}
            >
              <Text
                className={`font-outfit-bold text-[13px] font-bold mr-1.5 ${
                  activeTab === 'expense' ? 'text-slate-900' : 'text-slate-500'
                }`}
              >
                Pengeluaran
              </Text>
              <View
                className={`px-1.5 py-0.5 rounded-full ${
                  activeTab === 'expense' ? 'bg-rose-100' : 'bg-slate-300'
                }`}
              >
                <Text
                  className={`font-inter-bold text-[11px] font-bold ${
                    activeTab === 'expense' ? 'text-rose-600' : 'text-slate-600'
                  }`}
                >
                  {expenseCategories.length}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setActiveTab('income')}
              activeOpacity={0.8}
              className={`flex-1 flex-row items-center justify-center py-2.5 rounded-xl ${
                activeTab === 'income' ? 'bg-white shadow-xs' : 'bg-transparent'
              }`}
            >
              <Text
                className={`font-outfit-bold text-[13px] font-bold mr-1.5 ${
                  activeTab === 'income' ? 'text-slate-900' : 'text-slate-500'
                }`}
              >
                Pemasukan
              </Text>
              <View
                className={`px-1.5 py-0.5 rounded-full ${
                  activeTab === 'income' ? 'bg-emerald-100' : 'bg-slate-300'
                }`}
              >
                <Text
                  className={`font-inter-bold text-[11px] font-bold ${
                    activeTab === 'income' ? 'text-[#059669]' : 'text-slate-600'
                  }`}
                >
                  {incomeCategories.length}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Status & Pintasan Siklus Bulanan (Khusus Tab Pengeluaran) */}
          {activeTab === 'expense' && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setIsCycleSheetVisible(true)}
              className="mx-5 mb-3 px-1 self-start flex-row items-center"
            >
              <Ionicons
                name="calendar-outline"
                size={13}
                color="#64748B"
                style={{ marginRight: 5 }}
              />
              <Text className="font-outfit text-[12px] text-slate-500">
                Budget di-reset tiap tanggal{' '}
                <Text className="font-inter-semibold font-semibold text-slate-700">
                  {cycleStartDay}
                </Text>
                {' • '}
                <Text className="font-outfit-bold font-bold text-[#006A4E]">
                  Ubah
                </Text>
              </Text>
            </TouchableOpacity>
          )}

          {/* Tombol Tambah Kategori */}
          <TouchableOpacity
            onPress={() => setIsAddSheetVisible(true)}
            activeOpacity={0.85}
            className="bg-[#006A4E] active:bg-[#00523C] rounded-2xl py-3 px-4 mx-5 flex-row items-center justify-center shadow-sm"
          >
            <Ionicons name="add-circle" size={19} color="#FFFFFF" />
            <Text className="font-outfit-bold text-[14px] font-bold text-white ml-2">
              Tambah Kategori {activeTab === 'expense' ? 'Pengeluaran' : 'Pemasukan'}
            </Text>
          </TouchableOpacity>

          {/* Section Header: Daftar Kategori */}
          <View className="flex-row items-center justify-between mx-5 mt-5 mb-2.5">
            <Text className="font-outfit-bold text-[16px] font-bold text-slate-900">
              Daftar Kategori
            </Text>
            <View className="bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-full">
              <Text className="font-inter-bold text-[11px] font-bold text-[#006A4E]">
                {currentList.length} Kategori
              </Text>
            </View>
          </View>

          {/* Empty State atau List Kategori */}
          {currentList.length === 0 ? (
            <EmptyState
              className="mx-5"
              icon="pricetags-outline"
              title={`Belum Ada Kategori ${
                activeTab === 'expense' ? 'Pengeluaran' : 'Pemasukan'
              }`}
              description="Tambahkan kategori baru melalui tombol di atas."
            />
          ) : (
            currentList.map((item) => (
              <View
                key={item.id}
                className="bg-white rounded-[20px] px-4 py-3 mx-5 mb-2 border border-slate-100 flex-row items-center justify-between shadow-2xs"
              >
                <View className="flex-1 mr-3">
                  <View className="flex-row items-center">
                    <View
                      className={`w-2 h-2 rounded-full mr-2 ${
                        activeTab === 'expense' ? 'bg-rose-500' : 'bg-emerald-500'
                      }`}
                    />
                    <Text
                      className="font-outfit-bold text-[15px] font-bold text-slate-900 flex-1"
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {item.name}
                    </Text>
                  </View>
                  <Text className="font-inter text-[12px] text-slate-400 mt-0.5 ml-4">
                    {`${item.transaction_count || 0} transaksi`}
                    {item.type === 'expense'
                      ? item.monthly_budget > 0
                        ? ` • Budget: Rp ${formatRupiah(item.monthly_budget, false)}/bln`
                        : ' • Tanpa batas budget'
                      : ''}
                  </Text>
                </View>

                <View className="flex-row items-center">
                  <TouchableOpacity
                    onPress={() => setEditingCategory(item)}
                    activeOpacity={0.7}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    className="p-1.5 mr-1"
                  >
                    <Ionicons name="pencil-outline" size={18} color="#475569" />
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleDeletePress(item)}
                    activeOpacity={0.7}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    className="p-1.5"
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

        {/* 4b. Pintasan Bottom Sheet Siklus Bulanan */}
        <CycleStartBottomSheet
          visible={isCycleSheetVisible}
          onClose={() => setIsCycleSheetVisible(false)}
        />

        {/* 5. Modal Peringatan: Tidak Bisa Hapus Kategori Terakhir */}
        <Modal
          visible={cannotDeleteWarning}
          transparent
          animationType="fade"
          onRequestClose={() => setCannotDeleteWarning(false)}
        >
          <View className="flex-1 bg-slate-900/55 items-center justify-center p-6">
            <View className="bg-white rounded-[24px] p-6 w-full max-w-[360px] items-center shadow-2xl border border-slate-100">
              <View className="w-12 h-12 rounded-full bg-amber-50 border border-amber-100 items-center justify-center mb-3.5">
                <Ionicons name="warning" size={26} color="#D97706" />
              </View>

              <Text className="font-outfit-bold text-[17px] font-bold text-slate-900 text-center mb-1.5">
                Tidak Bisa Menghapus
              </Text>

              <Text className="font-outfit text-[13px] text-slate-500 text-center leading-relaxed mb-5">
                Kamu membutuhkan minimal 1 kategori{' '}
                {activeTab === 'expense' ? 'pengeluaran' : 'pemasukan'} aktif.
                Silakan tambahkan kategori lain terlebih dahulu jika ingin
                menghapus kategori ini.
              </Text>

              <TouchableOpacity
                onPress={() => setCannotDeleteWarning(false)}
                activeOpacity={0.85}
                className="bg-[#006A4E] active:bg-[#00523C] py-3 px-6 rounded-xl w-full items-center"
              >
                <Text className="font-outfit-bold text-[14px] font-bold text-white">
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
          <View className="flex-1 bg-slate-900/55 items-center justify-center p-6">
            <View className="bg-white rounded-[24px] p-6 w-full max-w-[360px] shadow-2xl border border-slate-100">
              <View className="w-12 h-12 rounded-full bg-rose-50 border border-rose-100 items-center justify-center self-center mb-3.5">
                <Ionicons name="trash-outline" size={24} color="#E11D48" />
              </View>

              <Text className="font-outfit-bold text-[17px] font-bold text-slate-900 text-center mb-1.5">
                {`Hapus Kategori "${categoryToDelete?.name || ''}"?`}
              </Text>

              <Text className="font-outfit text-[13px] text-slate-500 text-center leading-relaxed mb-5">
                Kategori ini akan dinonaktifkan (soft delete).
                {categoryToDelete?.transaction_count > 0
                  ? ` Sebanyak ${categoryToDelete.transaction_count} transaksi yang menggunakan kategori ini akan tetap aman tersimpan di riwayat.`
                  : ' Kategori ini belum memiliki transaksi.'}
              </Text>

              <View className="flex-row gap-x-2.5">
                <TouchableOpacity
                  onPress={() => setCategoryToDelete(null)}
                  disabled={isDeleting}
                  activeOpacity={0.8}
                  className="flex-1 bg-slate-100 active:bg-slate-200 py-3 rounded-xl items-center justify-center"
                >
                  <Text className="font-outfit-bold text-[14px] font-bold text-slate-600">
                    Batal
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleConfirmDelete}
                  disabled={isDeleting}
                  activeOpacity={0.8}
                  className={`flex-1 py-3 rounded-xl items-center justify-center flex-row ${
                    isDeleting ? 'bg-slate-400' : 'bg-[#E11D48] active:bg-[#BE123C]'
                  }`}
                >
                  <Text className="font-outfit-bold text-[14px] font-bold text-white">
                    {isDeleting ? 'Menghapus...' : 'Hapus'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* 7. Modal Info (i): Tentang Kategori & Budget */}
        <InfoModal
          visible={isInfoModalVisible}
          onClose={() => setIsInfoModalVisible(false)}
          title="Tentang Kategori & Budget"
          paragraphs={[
            'Kelola kategori pengeluaran dan pemasukan sekaligus tentukan batas budget bulanan untuk menjaga pengeluaranmu tetap aman.',
          ]}
          points={[
            'Batas budget di-reset otomatis mengikuti tanggal awal siklus bulanan yang kamu atur.',
            'Jika kategori dihapus, kategori tersebut hanya disembunyikan dari pilihan baru—seluruh riwayat transaksi lamamu tetap aman tersimpan di laporan.',
          ]}
        />
      </SafeAreaView>
    </Modal>
  );
};
