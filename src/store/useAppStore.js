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
  updateTransaction as dbUpdateTransaction,
  deleteTransaction as dbDeleteTransaction,
  syncAllTransactions,
  getPendingSyncCount,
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
  editingTransaction: null, // Berisi object transaksi jika sedang mode Edit, atau null jika mode Tambah Baru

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

  // State Autentikasi & Sinkronisasi Cloud
  isLoggedIn: false,
  user: null, // { id: 'usr_local_pro', name: 'Si Paling Hemat', email: 'palinghemat@monget.app' }
  syncFrequency: 'auto', // 'auto' | 'daily' | 'weekly' | 'manual'
  lastSyncTime: null,
  isSyncing: false,
  pendingSyncCount: 0,

  loginUser: async (userData = null) => {
    const user = userData || {
      id: 'usr_local_pro',
      name: 'Si Paling Hemat',
      email: 'palinghemat@monget.app',
    };
    set({
      isLoggedIn: true,
      user,
    });
    await get().triggerSync();
  },

  logoutUser: () => {
    set({
      isLoggedIn: false,
      user: null,
    });
  },

  setSyncFrequency: (freq) => {
    set({ syncFrequency: freq });
  },

  triggerSync: async () => {
    try {
      set({ isSyncing: true });
      await syncAllTransactions();
      const nowFormatted =
        new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
      set({ lastSyncTime: nowFormatted });
      await get().refreshHomeData();
      return true;
    } catch (err) {
      console.error('[useAppStore] Gagal sinkronisasi data:', err);
      return false;
    } finally {
      set({ isSyncing: false });
    }
  },

  checkAutoSync: () => {
    if (get().isLoggedIn && get().syncFrequency === 'auto') {
      get().triggerSync();
    }
  },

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
      get().checkAutoSync();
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
      get().checkAutoSync();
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
      get().checkAutoSync();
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
      get().checkAutoSync();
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
      get().checkAutoSync();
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
      get().checkAutoSync();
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
   * Action untuk mengatur transaksi yang sedang diedit (atau null untuk mode tambah baru)
   */
  setEditingTransaction: (tx) => set({ editingTransaction: tx }),

  /**
   * Action untuk memperbarui data transaksi di SQLite dan merefresh seluruh data aplikasi
   */
  updateTransaction: async (oldTx, newPayload) => {
    try {
      await dbUpdateTransaction(oldTx, newPayload);
      set({ editingTransaction: null });
      await get().refreshHomeData();
      get().checkAutoSync();
      return true;
    } catch (error) {
      console.error('[useAppStore] Gagal memperbarui transaksi:', error);
      throw error;
    }
  },

  /**
   * Action untuk menghapus transaksi dari SQLite dan merefresh seluruh data aplikasi
   */
  deleteTransaction: async (txId) => {
    try {
      await dbDeleteTransaction(txId);
      set({ editingTransaction: null });
      await get().refreshHomeData();
      get().checkAutoSync();
      return true;
    } catch (error) {
      console.error('[useAppStore] Gagal menghapus transaksi:', error);
      throw error;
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
      const pendingCount = await getPendingSyncCount();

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
          pendingSyncCount: pendingCount,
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
          pendingSyncCount: pendingCount,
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
