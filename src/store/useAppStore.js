import { create } from 'zustand';
import { getHomeData } from '../database';

/**
 * Global App Store menggunakan Zustand
 * Mengelola state global aplikasi seperti saldoUtama dan riwayatTransaksi terbaru dari SQLite.
 */
export const useAppStore = create((set, get) => ({
  // State utama untuk konsumsi UI (sesuai spesifikasi)
  saldoUtama: 0,
  riwayatTransaksi: [],

  // Alias untuk kompatibilitas
  totalBalance: 0,
  recentTransactions: [],
  isLoadingHome: false,
  isDataReady: false,

  /**
   * Action khusus untuk merefresh data Beranda & Riwayat dari database lokal SQLite.
   * Tugasnya murni melakukan query SELECT ke SQLite untuk mengambil total saldo terbaru
   * dan daftar transaksi terakhir, lalu menyuntikkannya ke state saldoUtama dan riwayatTransaksi.
   */
  refreshHomeData: async () => {
    // Hindari eksekusi paralel yang bertabrakan
    if (get().isLoadingHome) {
      return;
    }

    try {
      set({ isLoadingHome: true });
      const data = await getHomeData();
      if (data) {
        const balance = Number(data.totalBalance) || 0;
        const txList = Array.isArray(data.recentTransactions)
          ? data.recentTransactions
          : [];

        set({
          saldoUtama: balance,
          riwayatTransaksi: txList,
          totalBalance: balance,
          recentTransactions: txList,
          isDataReady: true,
        });
      } else {
        set({ isDataReady: true });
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
