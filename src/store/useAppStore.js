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
   * Menambahkan dompet baru ke SQLite beserta saldo awal (jika ada)
   * dan langsung memperbarui state Zustand (wallets, totalBalance, riwayatTransaksi).
   */
  addWallet: async (name, initialBalance = 0) => {
    try {
      const newWallet = await insertWallet(name, initialBalance);
      await get().refreshHomeData();
      return newWallet;
    } catch (error) {
      console.error('[useAppStore] Gagal menambah dompet:', error);
      throw error;
    }
  },

  /**
   * Memperbarui nama dan/atau nominal saldo dompet di SQLite dan langsung memperbarui state Zustand.
   */
  editWallet: async (id, newName, newBalance) => {
    try {
      const result = await updateWallet(id, newName, newBalance);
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
   * Menambahkan kategori baru ke database SQLite.
   * Mendukung tipe 'expense' (Pengeluaran) atau 'income' (Pemasukan).
   */
  addCategory: async (name, type = 'expense') => {
    try {
      const newCategory = await insertCategory(name, type);
      await get().fetchCategories();
      return newCategory;
    } catch (error) {
      console.error('[useAppStore] Gagal menambah kategori:', error);
      throw error;
    }
  },

  /**
   * Memperbarui nama dan/atau tipe kategori di SQLite.
   */
  editCategory: async (id, newName, newType = null) => {
    try {
      const result = await updateCategory(id, newName, newType);
      await get().fetchCategories();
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
      await get().fetchCategories();
    } catch (error) {
      console.error('[useAppStore] Gagal menghapus kategori:', error);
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
          totalBalance: balance,
          recentTransactions: txList,
          isDataReady: true,
        });
      } else {
        set({
          wallets: Array.isArray(walletList) ? walletList : [],
          categories: Array.isArray(categoryList) ? categoryList : [],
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
