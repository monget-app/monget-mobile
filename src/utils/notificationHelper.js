import { formatRupiah } from './formatters';
import {
  getCycleYearMonthForDate,
  normalizeCycleStartDay,
} from './period';
import { colors } from '../theme/colors';
import { CLOUD_SYNC_ENABLED } from '../constants';

/**
 * Helper untuk menghitung notifikasi lokal (computed alerts) berbasis data SQLite
 * @param {Object} params
 * @param {Array} params.daftarBudget - Daftar budget kategori dari getMonthlyBudgets
 * @param {boolean} params.isLoggedIn - Status login user
 * @param {number} params.unsyncedCount - Jumlah mutasi offline yang belum sync
 * @param {Array<string>} [params.readIds=[]] - ID notifikasi yang sudah ditandai dibaca
 * @returns {Array<Object>} Daftar notifikasi tersortir
 */
export const computeNotifications = ({
  daftarBudget = [],
  isLoggedIn = false,
  unsyncedCount = 0,
  readIds = [],
  cycleStartDay = 1,
}) => {
  const notifs = [];
  const now = new Date();
  const safeDay = normalizeCycleStartDay(cycleStartDay);
  const currentYM = getCycleYearMonthForDate(now, safeDay);
  const dayOfMonth = now.getDate();

  // 1. Notifikasi Budget Bulanan (Budget)
  if (Array.isArray(daftarBudget)) {
    daftarBudget.forEach((b) => {
      const budgetLimit = Number(b.budgetLimit) || 0;
      const spentAmount = Number(b.spentAmount) || 0;
      const ratio = budgetLimit > 0 ? (spentAmount / budgetLimit) * 100 : 0;

      if (ratio >= 100) {
        notifs.push({
          id: `budget_exceeded_${b.id}_${currentYM}`,
          type: 'budget',
          level: 'danger', // Merah / Boncos
          title: `Budget ${b.name} Melebihi Batas!`,
          message: `Pengeluaran ${b.name} sudah mencapai ${formatRupiah(spentAmount)} dari budget ${formatRupiah(budgetLimit)} (${Math.round(ratio)}%).`,
          category: 'Budget Bulanan',
          date: 'Hari ini',
          timestamp: Date.now() - 1000 * 60 * 15, // 15 menit lalu
          icon: 'alert-circle',
          iconColor: '#EF4444',
          iconBg: 'bg-rose-100',
        });
      } else if (ratio >= 80) {
        notifs.push({
          id: `budget_warning_${b.id}_${currentYM}`,
          type: 'budget',
          level: 'warning', // Kuning / Waspada
          title: `Budget ${b.name} Hampir Habis`,
          message: `Kamu sudah memakai ${Math.round(ratio)}% dari budget ${b.name}. Sisa budget: ${formatRupiah(budgetLimit - spentAmount)}.`,
          category: 'Budget Bulanan',
          date: 'Hari ini',
          timestamp: Date.now() - 1000 * 60 * 60 * 2, // 2 jam lalu
          icon: 'warning',
          iconColor: '#F59E0B',
          iconBg: 'bg-amber-100',
        });
      }
    });
  }

  // 2. Notifikasi Sinkronisasi Cloud (jika fitur aktif & user login tapi ada antrean sync)
  if (CLOUD_SYNC_ENABLED && isLoggedIn && unsyncedCount > 0) {
    notifs.push({
      id: `sync_pending_${unsyncedCount}`,
      type: 'sync',
      level: 'info',
      title: 'Perubahan Belum di-backup',
      message: `Ada ${unsyncedCount} perubahan data baru yang belum tersinkron ke cloud. Ketuk ikon awan untuk mem-backup.`,
      category: 'Sinkronisasi',
      date: 'Hari ini',
      timestamp: Date.now() - 1000 * 60 * 60 * 4,
      icon: 'cloud-upload',
      iconColor: colors.brand,
      iconBg: 'bg-emerald-100',
    });
  }

  // 3. Ringkasan Awal Bulan (muncul pada tanggal 1-7 setiap bulan)
  if (dayOfMonth <= 7) {
    const prevMonthName = new Date(now.getFullYear(), now.getMonth() - 1, 1).toLocaleDateString('id-ID', {
      month: 'long',
      year: 'numeric',
    });
    notifs.push({
      id: `monthly_summary_${currentYM}`,
      type: 'summary',
      level: 'info',
      title: `Laporan ${prevMonthName} Siap`,
      message: `Bulan baru telah tiba! Rekap transaksi bulan ${prevMonthName} sudah bisa kamu tinjau atau unduh di menu Profil.`,
      category: 'Laporan',
      date: 'Awal Bulan',
      timestamp: Date.now() - 1000 * 60 * 60 * 24,
      icon: 'document-text',
      iconColor: '#2563EB',
      iconBg: 'bg-blue-100',
    });
  }

  // Tandai apakah notifikasi sudah dibaca
  return notifs.map((n) => ({
    ...n,
    isRead: readIds.includes(n.id),
  }));
};
