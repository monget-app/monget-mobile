import { create } from 'zustand';
import {
  getHomeData,
  getWalletsWithBalance,
  insertWallet,
  updateWallet,
  softDeleteWallet,
  deleteWalletWithBalance,
  getCategoriesWithCount,
  insertCategory,
  updateCategory,
  softDeleteCategory,
  getAnalyticsData,
  getMonthlyBudgets,
} from '../database';

/**
 * Global App Store menggunakan Zustand
 * Mengelola state global aplikasi seperti saldoUtama, riwayatTransaksi, daftar dompet, dan daftar kategori aktif dari SQLite.
 */
export const useAppStore = create((set, get) => ({
  // State utama untuk konsumsi UI (sesuai spesifikasi)
  saldoUtama: 0,
  riwayatTransaksi: [],
  wallets: [],
  categories: [],
  daftarBudget: [],

  // State teragregasi khusus layar Analitik (diambil dari SQLite)
  analyticsData: {
    totalIncome: 0,
    totalExpense: 0,
    expenseRatio: 0,
    chartData: [],     // Maksimal 4 item (Top 3 + Lainnya) khusus untuk Donut Chart & Legend
    categoryList: [],  // Semua kategori aktif yang ada pengeluarannya untuk list di bawah
  },

  // Alias untuk kompatibilitas
  totalBalance: 0,
  recentTransactions: [],
  isLoadingHome: false,
  isDataReady: false,

  /**
   * Action khusus untuk menarik data seluruh dompet aktif beserta saldonya
   * menggunakan fungsi agregasi SQLite GROUP BY.
   */
  fetchWallets: async () => {
    try {
      const walletList = await getWalletsWithBalance();
      set({ wallets: Array.isArray(walletList) ? walletList : [] });
      return walletList;
    } catch (error) {
      console.error('[useAppStore] Gagal mengambil data dompet:', error);
      return [];
    }
  },

  /**
   * Menambahkan dompet baru ke SQLite beserta saldo awal (jika ada) dan warna tema
   * dan langsung memperbarui state Zustand (wallets, totalBalance, riwayatTransaksi).
   */
  addWallet: async (name, initialBalance = 0, colorHex = null) => {
    try {
      const newWallet = await insertWallet(name, initialBalance, colorHex);
      await get().refreshHomeData();
      return newWallet;
    } catch (error) {
      console.error('[useAppStore] Gagal menambah dompet:', error);
      throw error;
    }
  },

  /**
   * Memperbarui nama, nominal saldo, dan/atau warna tema dompet di SQLite dan langsung memperbarui state Zustand.
   */
  editWallet: async (id, newName, newBalance, colorHex = null) => {
    try {
      const result = await updateWallet(id, newName, newBalance, colorHex);
      await get().refreshHomeData();
      return result;
    } catch (error) {
      console.error('[useAppStore] Gagal memperbarui dompet:', error);
      throw error;
    }
  },

  /**
   * Soft-delete dompet di SQLite dan merefresh state dompet & saldo utama.
   * Mendukung opsi mode 'transfer' (ke targetWalletId) atau 'close'.
   */
  deleteWallet: async (id, mode = null, targetWalletId = null) => {
    try {
      if (mode) {
        await deleteWalletWithBalance(id, mode, targetWalletId);
      } else {
        await softDeleteWallet(id);
      }
      await get().refreshHomeData();
    } catch (error) {
      console.error('[useAppStore] Gagal menghapus dompet:', error);
      throw error;
    }
  },

  /**
   * Mengambil daftar seluruh kategori aktif beserta jumlah transaksinya dari SQLite.
   * @param {'expense'|'income'|null} [type=null]
   */
  fetchCategories: async (type = null) => {
    try {
      const categoryList = await getCategoriesWithCount(type);
      set({ categories: Array.isArray(categoryList) ? categoryList : [] });
      return categoryList;
    } catch (error) {
      console.error('[useAppStore] Gagal mengambil data kategori:', error);
      return [];
    }
  },

  /**
   * Menambahkan kategori baru ke database SQLite beserta jatah bulanan (monthly_budget).
   * Mendukung tipe 'expense' (Pengeluaran) atau 'income' (Pemasukan).
   */
  addCategory: async (name, type = 'expense', monthlyBudget = 0) => {
    try {
      const newCategory = await insertCategory(name, type, monthlyBudget);
      await get().refreshHomeData();
      return newCategory;
    } catch (error) {
      console.error('[useAppStore] Gagal menambah kategori:', error);
      throw error;
    }
  },

  /**
   * Memperbarui nama, tipe, dan/atau jatah bulanan (monthly_budget) kategori di SQLite.
   */
  editCategory: async (id, newName, newType = null, monthlyBudget = null) => {
    try {
      const result = await updateCategory(id, newName, newType, monthlyBudget);
      await get().refreshHomeData();
      return result;
    } catch (error) {
      console.error('[useAppStore] Gagal memperbarui kategori:', error);
      throw error;
    }
  },

  /**
   * Soft-delete kategori (is_active = 0) di SQLite.
   * Integritas riwayat transaksi sebelumnya tetap terjaga.
   */
  deleteCategory: async (id) => {
    try {
      await softDeleteCategory(id);
      await get().refreshHomeData();
    } catch (error) {
      console.error('[useAppStore] Gagal menghapus kategori:', error);
      throw error;
    }
  },

  /**
   * Action khusus untuk memuat data agregasi analitik per bulan (format 'YYYY-MM')
   * Meracik data khusus untuk Donut Chart (maksimal 4 potong: Top 3 + 'Lainnya')
   * dan daftar rincian kategori lengkap beserta jumlah transaksinya.
   *
   * @param {string|null} [yearMonth=null]
   */
  loadAnalytics: async (yearMonth = null) => {
    try {
      const data = await getAnalyticsData(yearMonth);
      if (data) {
        set({ analyticsData: data });
      }
      return data;
    } catch (error) {
      console.error('[useAppStore] Gagal memuat analitik:', error);
      return null;
    }
  },

  /**
   * Action khusus untuk merefresh data Beranda & Riwayat dari database lokal SQLite.
   * Tugasnya murni melakukan query SELECT ke SQLite untuk mengambil total saldo terbaru,
   * daftar transaksi terakhir, daftar dompet, dan daftar kategori aktif.
   */
  refreshHomeData: async () => {
    // Hindari eksekusi paralel yang bertabrakan
    if (get().isLoadingHome) {
      return;
    }

    try {
      set({ isLoadingHome: true });
      // Eksekusi berurutan (sequential) untuk mencegah tabrakan prepared statement di SQLite Web Worker
      const data = await getHomeData();
      const walletList = await getWalletsWithBalance();
      const categoryList = await getCategoriesWithCount();
      const budgetList = await getMonthlyBudgets();
      const currentYM = get().analyticsData?.yearMonth || null;
      const analyticsRes = await getAnalyticsData(currentYM);

      if (data) {
        const balance = Number(data.totalBalance) || 0;
        const txList = Array.isArray(data.recentTransactions)
          ? data.recentTransactions
          : [];

        set({
          saldoUtama: balance,
          riwayatTransaksi: txList,
          wallets: Array.isArray(walletList) ? walletList : [],
          categories: Array.isArray(categoryList) ? categoryList : [],
          daftarBudget: Array.isArray(budgetList) ? budgetList : [],
          analyticsData: analyticsRes || get().analyticsData,
          totalBalance: balance,
          recentTransactions: txList,
          isDataReady: true,
        });
      } else {
        set({
          wallets: Array.isArray(walletList) ? walletList : [],
          categories: Array.isArray(categoryList) ? categoryList : [],
          daftarBudget: Array.isArray(budgetList) ? budgetList : [],
          analyticsData: analyticsRes || get().analyticsData,
          isDataReady: true,
        });
      }
    } catch (error) {
      console.error('[useAppStore] Gagal merefresh data beranda:', error);
      set({ isDataReady: true });
    } finally {
      set({ isLoadingHome: false });
    }
  },
}));

export default useAppStore;
