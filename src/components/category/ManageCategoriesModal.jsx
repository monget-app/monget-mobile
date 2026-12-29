import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  FlatList,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useAppStore } from '../../store';
import { useAdaptiveLayout, useReduceMotion } from '../../hooks';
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
import { colors } from '../../theme/colors';

/**
 * Komponen Kelola Kategori (ManageCategoriesModal)
 * Mengikuti DESIGN.md: Tailwind NativeWind, warna brand #006A4E,
 * tipografi Outfit (UI) & IBM Plex Sans (angka/nominal), serta kartu #FFFFFF di atas kanvas #F8FAFC.
 */
export const ManageCategoriesModal = ({ visible = true, onClose, asScreen = false }) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { contentContainerStyle: adaptiveContainerStyle } = useAdaptiveLayout();
  const reduceMotion = useReduceMotion();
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

  const content = (
    <SafeAreaView
      edges={['top', 'bottom', 'left', 'right']}
      className="flex-1 bg-canvas dark:bg-slate-950"
    >
        {/* 1. Header Bar Konsisten */}
        <SubScreenHeader
          title="Kategori & Budget"
          onBackPress={onClose}
          onInfoPress={handleInfoPress}
        />

        {/* 2. Virtualized Category List */}
        <FlatList
          data={currentList}
          keyExtractor={(item) => String(item.id)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[{ paddingBottom: 40 }, asScreen ? adaptiveContainerStyle : null]}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              colors={[colors.brand]}
            />
          }
          ListHeaderComponent={
            <>
              {/* Segmented Filter Tab: Pengeluaran vs Pemasukan */}
              <View
                className={`flex-row bg-slate-200/80 dark:bg-slate-800 rounded-2xl p-1 mx-5 mt-4 ${
                  activeTab === 'expense' ? 'mb-2.5' : 'mb-3'
                }`}
              >
                <TouchableOpacity
                  onPress={() => setActiveTab('expense')}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel={`Kategori pengeluaran, ${expenseCategories.length}`}
                  accessibilityState={{ selected: activeTab === 'expense' }}
                  className={`flex-1 flex-row items-center justify-center py-2.5 rounded-xl ${
                    activeTab === 'expense' ? 'bg-white dark:bg-slate-900 shadow-xs' : 'bg-transparent'
                  }`}
                >
                  <Text
                    className={`font-outfit-bold text-[13px] font-bold mr-1.5 ${
                      activeTab === 'expense' ? 'text-slate-900 dark:text-slate-50' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    Pengeluaran
                  </Text>
                  <View
                    className={`px-1.5 py-0.5 rounded-full ${
                      activeTab === 'expense' ? 'bg-rose-100 dark:bg-rose-950/70' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <Text
                      className={`font-numeric-bold text-[11px] font-bold ${
                        activeTab === 'expense' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {expenseCategories.length}
                    </Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setActiveTab('income')}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel={`Kategori pemasukan, ${incomeCategories.length}`}
                  accessibilityState={{ selected: activeTab === 'income' }}
                  className={`flex-1 flex-row items-center justify-center py-2.5 rounded-xl ${
                    activeTab === 'income' ? 'bg-white dark:bg-slate-900 shadow-xs' : 'bg-transparent'
                  }`}
                >
                  <Text
                    className={`font-outfit-bold text-[13px] font-bold mr-1.5 ${
                      activeTab === 'income' ? 'text-slate-900 dark:text-slate-50' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    Pemasukan
                  </Text>
                  <View
                    className={`px-1.5 py-0.5 rounded-full ${
                      activeTab === 'income' ? 'bg-emerald-100 dark:bg-emerald-950/70' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <Text
                      className={`font-numeric-bold text-[11px] font-bold ${
                        activeTab === 'income' ? 'text-primary dark:text-emerald-400' : 'text-slate-600 dark:text-slate-300'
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
                  accessibilityRole="button"
                  accessibilityLabel={`Ubah siklus bulanan, saat ini tanggal ${cycleStartDay}`}
                  className="mx-5 mb-3 px-1 self-start flex-row items-center"
                >
                  <Ionicons
                    name="calendar-outline"
                    size={13}
                    color={isDark ? '#94A3B8' : '#64748B'}
                    style={{ marginRight: 5 }}
                  />
                  <Text className="font-outfit text-[12px] text-slate-500 dark:text-slate-400">
                    Budget di-reset tiap tanggal{' '}
                    <Text className="font-numeric-semibold font-semibold text-slate-700 dark:text-slate-200">
                      {cycleStartDay}
                    </Text>
                    {' • '}
                    <Text className="font-outfit-bold font-bold text-brand dark:text-emerald-400">
                      Ubah
                    </Text>
                  </Text>
                </TouchableOpacity>
              )}

              {/* Tombol Tambah Kategori */}
              <TouchableOpacity
                onPress={() => setIsAddSheetVisible(true)}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel={`Tambah kategori ${activeTab === 'expense' ? 'pengeluaran' : 'pemasukan'}`}
                className="bg-brand active:bg-brand-pressed rounded-2xl py-3 px-4 mx-5 flex-row items-center justify-center shadow-sm"
              >
                <Ionicons name="add-circle" size={19} color="#FFFFFF" />
                <Text className="font-outfit-bold text-[14px] font-bold text-white ml-2">
                  Tambah Kategori {activeTab === 'expense' ? 'Pengeluaran' : 'Pemasukan'}
                </Text>
              </TouchableOpacity>

              {/* Section Header: Daftar Kategori */}
              <View className="flex-row items-center justify-between mx-5 mt-5 mb-2.5">
                <Text className="font-outfit-bold text-[16px] font-bold text-slate-900 dark:text-slate-50">
                  Daftar Kategori
                </Text>
                <View className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-800 px-2.5 py-0.5 rounded-full">
                  <Text className="font-numeric-bold text-[11px] font-bold text-brand dark:text-emerald-300">
                    {currentList.length} Kategori
                  </Text>
                </View>
              </View>
            </>
          }
          ListEmptyComponent={
            <EmptyState
              className="mx-5"
              icon="pricetags-outline"
              title={`Belum Ada Kategori ${
                activeTab === 'expense' ? 'Pengeluaran' : 'Pemasukan'
              }`}
              description="Tambahkan kategori baru melalui tombol di atas."
            />
          }
          renderItem={({ item }) => (
            <View className="bg-white dark:bg-slate-900 rounded-[20px] px-4 py-3 mx-5 mb-2 border border-slate-100 dark:border-slate-800 flex-row items-center justify-between shadow-2xs">
              <View className="flex-1 mr-3">
                <View className="flex-row items-center">
                  <View
                    className={`w-2 h-2 rounded-full mr-2 ${
                      activeTab === 'expense' ? 'bg-rose-500' : 'bg-emerald-500'
                    }`}
                  />
                  <Text
                    className="font-outfit-bold text-[15px] font-bold text-slate-900 dark:text-slate-50 flex-1"
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {item.name}
                  </Text>
                </View>
                <Text className="font-numeric text-[12px] text-slate-400 mt-0.5 ml-4">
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
                  accessibilityRole="button"
                  accessibilityLabel={`Ubah kategori ${item.name}`}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  className="p-1.5 mr-1"
                >
                  <Ionicons name="pencil-outline" size={18} color={isDark ? '#CBD5E1' : '#475569'} />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleDeletePress(item)}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel={`Hapus kategori ${item.name}`}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  className="p-1.5"
                >
                  <Ionicons name="trash-outline" size={18} color="#E11D48" />
                </TouchableOpacity>
              </View>
            </View>
          )}
        />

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
            <View className="bg-white dark:bg-slate-900 rounded-[24px] p-6 w-full max-w-[360px] items-center shadow-2xl border border-slate-100 dark:border-slate-800">
              <View className="w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-100 dark:border-amber-800 items-center justify-center mb-3.5">
                <Ionicons name="warning" size={26} color={isDark ? '#FBBF24' : '#D97706'} />
              </View>

              <Text className="font-outfit-bold text-[17px] font-bold text-slate-900 dark:text-slate-50 text-center mb-1.5">
                Tidak Bisa Menghapus
              </Text>

              <Text className="font-outfit text-[13px] text-slate-500 dark:text-slate-400 text-center leading-relaxed mb-5">
                Kamu membutuhkan minimal 1 kategori{' '}
                {activeTab === 'expense' ? 'pengeluaran' : 'pemasukan'} aktif.
                Silakan tambahkan kategori lain terlebih dahulu jika ingin
                menghapus kategori ini.
              </Text>

              <TouchableOpacity
                onPress={() => setCannotDeleteWarning(false)}
                activeOpacity={0.85}
                className="bg-brand active:bg-brand-pressed py-3 px-6 rounded-xl w-full items-center"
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
            <View className="bg-white dark:bg-slate-900 rounded-[24px] p-6 w-full max-w-[360px] shadow-2xl border border-slate-100 dark:border-slate-800">
              <View className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-100 dark:border-rose-800 items-center justify-center self-center mb-3.5">
                <Ionicons name="trash-outline" size={24} color={isDark ? '#FB7185' : '#E11D48'} />
              </View>

              <Text className="font-outfit-bold text-[17px] font-bold text-slate-900 dark:text-slate-50 text-center mb-1.5">
                {`Hapus Kategori "${categoryToDelete?.name || ''}"?`}
              </Text>

              <Text className="font-outfit text-[13px] text-slate-500 dark:text-slate-400 text-center leading-relaxed mb-5">
                Kategori ini akan disembunyikan dari pilihan transaksi baru.
                {categoryToDelete?.transaction_count > 0
                  ? ` Sebanyak ${categoryToDelete.transaction_count} transaksi yang menggunakan kategori ini akan tetap aman tersimpan di riwayat.`
                  : ' Kategori ini belum memiliki transaksi.'}
              </Text>

              <View className="flex-row gap-x-2.5">
                <TouchableOpacity
                  onPress={() => setCategoryToDelete(null)}
                  disabled={isDeleting}
                  activeOpacity={0.8}
                  className="flex-1 bg-slate-100 dark:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700 py-3 rounded-xl items-center justify-center"
                >
                  <Text className="font-outfit-bold text-[14px] font-bold text-slate-600 dark:text-slate-200">
                    Batal
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleConfirmDelete}
                  disabled={isDeleting}
                  activeOpacity={0.8}
                  className={`flex-1 py-3 rounded-xl items-center justify-center flex-row ${
                    isDeleting ? 'bg-slate-400' : 'bg-danger-dark active:bg-rose-700'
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
  );

  if (asScreen) return content;

  return (
    <Modal
      visible={visible}
      animationType={reduceMotion ? 'fade' : 'slide'}
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      {content}
    </Modal>
  );
};
