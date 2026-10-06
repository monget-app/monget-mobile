import { create } from 'zustand';
import { getHomeData } from '../database';

/**
 * Global App Store menggunakan Zustand
 * Mengelola state global aplikasi seperti total saldo dan riwayat transaksi terbaru.
 */
export const useAppStore = create((set, get) => ({
  totalBalance: 0,
  recentTransactions: [],
  isLoadingHome: false,

  /**
   * Action untuk merefresh data Beranda dari database lokal SQLite.
   * Mengambil total saldo aktif dan 5 transaksi terbaru.
   */
  refreshHomeData: async () => {
    try {
      set({ isLoadingHome: true });
      const data = await getHomeData();
      if (data) {
        set({
          totalBalance: Number(data.totalBalance) || 0,
          recentTransactions: Array.isArray(data.recentTransactions)
            ? data.recentTransactions
            : [],
        });
      }
    } catch (error) {
      console.error('[useAppStore] Gagal merefresh data beranda:', error);
    } finally {
      set({ isLoadingHome: false });
    }
  },
}));

export default useAppStore;
