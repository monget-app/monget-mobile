import { create } from 'zustand';
import { Linking } from 'react-native';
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
  getCycleCashFlowSummary,
  getMonthlyBudgets,
  updateTransaction as dbUpdateTransaction,
  deleteTransaction as dbDeleteTransaction,
  syncAllData,
  getPendingSyncStatus,
  saveAppSetting,
  loadAllSettings,
  getGoals,
  insertGoal,
  updateGoal,
  deleteGoal,
  mutateGoalFunds as dbMutateGoalFunds,
  reorderWalletsOrder,
  reorderCategoriesOrder,
  reorderGoalsOrder,
} from '../database';
import { normalizeCycleStartDay } from '../utils/period';
import {
  normalizeReminderTime,
  formatReminderTime,
  requestAndScheduleDailyReminder,
  cancelDailyReminder,
} from '../utils/dailyReminder';

let toastTimer = null;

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
  goals: [],
  editingTransaction: null, // Berisi object transaksi jika sedang mode Edit, atau null jika mode Tambah Baru

  // State teragregasi khusus layar Analitik (diambil dari SQLite)
  analyticsData: {
    totalIncome: 0,
    totalExpense: 0,
    expenseRatio: 0,
    chartData: [],     // Maksimal 4 item (Top 3 + Lainnya) khusus untuk Donut Chart & Legend
    categoryList: [],  // Semua kategori aktif yang ada pengeluarannya untuk list di bawah
  },

  // Ringkasan arus kas siklus aktif saat ini untuk strip kartu saldo di Beranda
  activeCycleSummary: {
    yearMonth: null,
    totalIncome: 0,
    totalExpense: 0,
  },

  // Alias untuk kompatibilitas
  totalBalance: 0,
  recentTransactions: [],
  isLoadingHome: false,
  isDataReady: false,

  // State Pengaturan Aplikasi & Privasi (Persisten di SQLite app_settings)
  preferences: {
    hideBalanceOnLaunch: false, // Default: saldo terlihat
    nightReminder: true,        // Default: pengingat harian aktif
    reminderHour: 20,           // Default: 20:00 waktu lokal perangkat
    reminderMinute: 0,
    cycleStartDay: 1,           // Default: siklus kalender (tanggal 1)
    themeMode: 'system',        // 'system' | 'light' | 'dark'
  },
  // Setelan bersama untuk Target Masa Depan (Pay Yourself First: default ON & ingat dompet terakhir)
  goalFundPref: {
    useWallet: true,
    lastWalletId: null,
  },
  isBalanceHidden: false, // State aktif sensor saldo (tombol mata 👁️ di Beranda)
  isSettingsHydrated: false,

  // State Autentikasi & Sinkronisasi Cloud
  isLoggedIn: false,
  user: null, // { id: 'usr_local_pro', name: 'Si Paling Hemat', email: 'sipalinghemat@gmail.com' }
  syncFrequency: 'auto', // 'auto' | 'daily' | 'weekly' | 'manual'
  lastSyncTime: null,
  isSyncing: false,
  pendingSyncCount: 0,
  pendingSyncStatus: null, // { total, unsyncedWallets, unsyncedCategories, unsyncedTransactions, isOnlyTransactions, labelText }

  // State Notifikasi (Daftar ID notifikasi yang sudah dibaca)
  readNotificationIds: [],

  // Global Navigation & Modal Triggers (untuk deep-linking antar layar / notifikasi)
  activeTab: 'beranda',
  isManageCategoriesModalOpen: false,
  isSyncModalOpen: false,
  toast: null, // { id, message, type, action }
  setActiveTab: (tab) => set({ activeTab: tab }),
  setIsManageCategoriesModalOpen: (isOpen) => set({ isManageCategoriesModalOpen: isOpen }),
  setIsSyncModalOpen: (isOpen) => set({ isSyncModalOpen: isOpen }),
  showToast: (message, optionsOrType = {}) => {
    if (!message) return;
    if (toastTimer) {
      clearTimeout(toastTimer);
    }

    let type = 'info';
    let duration = 2600;
    let action = null;

    if (typeof optionsOrType === 'number') {
      duration = optionsOrType;
    } else if (typeof optionsOrType === 'string') {
      if (['success', 'error', 'info'].includes(optionsOrType)) {
        type = optionsOrType;
      }
    } else if (optionsOrType && typeof optionsOrType === 'object') {
      if (['success', 'error', 'info'].includes(optionsOrType.type)) {
        type = optionsOrType.type;
      }
      if (typeof optionsOrType.duration === 'number') {
        duration = optionsOrType.duration;
      }
      if (optionsOrType.action && typeof optionsOrType.action.onPress === 'function') {
        action = optionsOrType.action;
      }
    }

    const id = Date.now();
    set({ toast: { id, message, type, action } });
    toastTimer = setTimeout(() => {
      if (get().toast?.id === id) {
        set({ toast: null });
      }
    }, duration);
  },
  hideToast: () => {
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    set({ toast: null });
  },

  /**
   * Memuat semua pengaturan aplikasi dari tabel app_settings di SQLite saat aplikasi start
   */
  hydrateSettingsFromDB: async () => {
    try {
      const saved = await loadAllSettings();
      const defaultPrefs = {
        hideBalanceOnLaunch: false,
        nightReminder: true,
        reminderHour: 20,
        reminderMinute: 0,
        cycleStartDay: 1,
        themeMode: 'system',
      };
      const prefs = saved.preferences
        ? { ...defaultPrefs, ...saved.preferences }
        : defaultPrefs;
      const normalizedTime = normalizeReminderTime(prefs.reminderHour, prefs.reminderMinute);
      prefs.reminderHour = normalizedTime.hour;
      prefs.reminderMinute = normalizedTime.minute;
      prefs.cycleStartDay = normalizeCycleStartDay(prefs.cycleStartDay);
      if (!['system', 'light', 'dark'].includes(prefs.themeMode)) {
        prefs.themeMode = 'system';
      }

      const defaultGoalFundPref = { useWallet: true, lastWalletId: null };
      const goalFundPref =
        saved.goalFundPref && typeof saved.goalFundPref === 'object'
          ? { ...defaultGoalFundPref, ...saved.goalFundPref }
          : defaultGoalFundPref;

      const isLoggedIn = Boolean(saved.isLoggedIn);
      const user = saved.user || null;
      const syncFrequency = saved.syncFrequency || 'auto';
      const lastSyncTime = saved.lastSyncTime || null;
      const readNotifs = Array.isArray(saved.readNotificationIds)
        ? saved.readNotificationIds
        : [];

      set({
        preferences: prefs,
        goalFundPref,
        // Jika "Sembunyikan Saldo Saat Dibuka" aktif, langsung sensor saldo Beranda saat start!
        isBalanceHidden: Boolean(prefs.hideBalanceOnLaunch),
        isLoggedIn,
        user,
        syncFrequency,
        lastSyncTime,
        readNotificationIds: readNotifs,
        isSettingsHydrated: true,
      });
    } catch (err) {
      console.warn('[hydrateSettingsFromDB] Gagal memuat pengaturan:', err);
      set({ isSettingsHydrated: true });
    }
  },

  /**
   * Memperbarui & menyimpan preferensi sumber/tujuan dompet pada Target Masa Depan ke SQLite
   */
  setGoalFundPref: async (partialPref) => {
    const updated = { ...get().goalFundPref, ...partialPref };
    set({ goalFundPref: updated });
    try {
      await saveAppSetting('goalFundPref', updated);
    } catch (err) {
      console.warn('[setGoalFundPref] Gagal menyimpan preferensi:', err);
    }
  },

  /**
   * Mengubah status toggle preferensi & menyimpannya permanen ke SQLite
   */
  togglePreference: async (key) => {
    const currentPrefs = get().preferences;
    const updatedPrefs = { ...currentPrefs, [key]: !currentPrefs[key] };

    set({ preferences: updatedPrefs });
    await saveAppSetting('preferences', updatedPrefs);

    // Jika yang diubah adalah hideBalanceOnLaunch, langsung terapkan ke state sensor saldo saat ini
    if (key === 'hideBalanceOnLaunch') {
      set({ isBalanceHidden: updatedPrefs.hideBalanceOnLaunch });
    }
  },

  /**
   * Mengatur mode tema aplikasi ('system' | 'light' | 'dark') & menyimpannya ke SQLite
   */
  setThemeMode: async (mode) => {
    const safeMode = ['system', 'light', 'dark'].includes(mode) ? mode : 'system';
    const updatedPrefs = { ...get().preferences, themeMode: safeMode };
    set({ preferences: updatedPrefs });
    await saveAppSetting('preferences', updatedPrefs);
  },

  /**
   * Mengaktifkan atau mematikan pengingat harian lokal (OS notification).
   * Jika izin OS ditolak, toggle dikembalikan ke OFF dengan pintasan ke pengaturan perangkat.
   */
  setDailyReminderEnabled: async (enabled) => {
    const currentPrefs = get().preferences;
    const { hour, minute } = normalizeReminderTime(
      currentPrefs?.reminderHour,
      currentPrefs?.reminderMinute
    );

    if (!enabled) {
      await cancelDailyReminder();
      const updatedPrefs = { ...currentPrefs, nightReminder: false };
      set({ preferences: updatedPrefs });
      await saveAppSetting('preferences', updatedPrefs);
      get().showToast('Pengingat harian dimatikan', 'info');
      return false;
    }

    const res = await requestAndScheduleDailyReminder(hour, minute);
    if (res.status === 'denied') {
      const updatedPrefs = { ...currentPrefs, nightReminder: false };
      set({ preferences: updatedPrefs });
      await saveAppSetting('preferences', updatedPrefs);
      get().showToast('Izin notifikasi ditolak di perangkatmu', {
        type: 'error',
        duration: 4500,
        action: {
          label: 'Buka Pengaturan',
          onPress: () => {
            Linking.openSettings().catch(() => {});
          },
        },
      });
      return false;
    }

    const updatedPrefs = {
      ...currentPrefs,
      nightReminder: true,
      reminderHour: hour,
      reminderMinute: minute,
    };
    set({ preferences: updatedPrefs });
    await saveAppSetting('preferences', updatedPrefs);

    if (res.status === 'web_unsupported') {
      get().showToast(
        `Pengingat pukul ${formatReminderTime(hour, minute)} disimpan (aktif di Android/iOS)`,
        'info'
      );
    } else {
      get().showToast(
        `Pengingat harian aktif pukul ${formatReminderTime(hour, minute)}`,
        'success'
      );
    }
    return true;
  },

  /**
   * Mengubah jam pengingat harian dan menjadwalkan ulang notifikasi lokal jika sedang aktif.
   */
  setDailyReminderTime: async (hour, minute) => {
    const currentPrefs = get().preferences;
    const { hour: safeHour, minute: safeMinute } = normalizeReminderTime(hour, minute);
    const updatedPrefs = {
      ...currentPrefs,
      reminderHour: safeHour,
      reminderMinute: safeMinute,
    };
    set({ preferences: updatedPrefs });
    await saveAppSetting('preferences', updatedPrefs);

    const formatted = formatReminderTime(safeHour, safeMinute);
    if (currentPrefs?.nightReminder) {
      const res = await requestAndScheduleDailyReminder(safeHour, safeMinute);
      if (res.status === 'denied') {
        const revertedPrefs = { ...updatedPrefs, nightReminder: false };
        set({ preferences: revertedPrefs });
        await saveAppSetting('preferences', revertedPrefs);
        get().showToast('Izin notifikasi ditolak di perangkatmu', {
          type: 'error',
          duration: 4500,
          action: {
            label: 'Buka Pengaturan',
            onPress: () => {
              Linking.openSettings().catch(() => {});
            },
          },
        });
        return false;
      }
      if (res.status === 'web_unsupported') {
        get().showToast(`Pengingat diatur ke pukul ${formatted} (aktif di Android/iOS)`, 'info');
      } else {
        get().showToast(`Pengingat harian diatur ke pukul ${formatted}`, 'success');
      }
      return true;
    }

    get().showToast(`Jam pengingat disimpan (${formatted})`, 'success');
    return true;
  },

  /**
   * Mengatur tanggal awal siklus bulanan (1..31), menyimpan permanen ke SQLite,
   * lalu menyegarkan ulang Budget dan Analitik agar langsung selaras.
   */
  setCycleStartDay: async (day) => {
    const safeDay = normalizeCycleStartDay(day);
    const updatedPrefs = { ...get().preferences, cycleStartDay: safeDay };
    set({
      preferences: updatedPrefs,
      analyticsData: {
        ...get().analyticsData,
        yearMonth: null,
      },
    });
    await saveAppSetting('preferences', updatedPrefs);
    await get().refreshHomeData();
    get().showToast(`Siklus bulanan diatur mulai tanggal ${safeDay}`, 'success');
  },

  /**
   * Mengubah visibilitas sensor saldo secara manual (saat ikon mata 👁️ ditekan di Beranda)
   */
  toggleBalanceVisibility: () => {
    set((state) => ({ isBalanceHidden: !state.isBalanceHidden }));
  },

  loginUser: async (userData = null) => {
    const user = userData || {
      id: 'usr_local_pro',
      name: 'Si Paling Hemat',
      email: 'sipalinghemat@gmail.com',
    };
    set({
      isLoggedIn: true,
      user,
    });
    await saveAppSetting('isLoggedIn', true);
    await saveAppSetting('user', user);
    await get().triggerSync();
  },

  logoutUser: async () => {
    set({
      isLoggedIn: false,
      user: null,
    });
    await saveAppSetting('isLoggedIn', false);
    await saveAppSetting('user', null);
  },

  setSyncFrequency: async (freq) => {
    set({ syncFrequency: freq });
    await saveAppSetting('syncFrequency', freq);
  },

  triggerSync: async (syncApiHandler = null) => {
    try {
      set({ isSyncing: true });
      // Mengirimkan perubahan data berurutan: wallets -> categories -> transactions
      await syncAllData(syncApiHandler);
      const nowFormatted =
        new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
      set({ lastSyncTime: nowFormatted });
      await saveAppSetting('lastSyncTime', nowFormatted);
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
   * Menandai satu notifikasi telah dibaca
   */
  markNotificationAsRead: async (notifId) => {
    const current = get().readNotificationIds || [];
    if (!current.includes(notifId)) {
      const updated = [...current, notifId];
      set({ readNotificationIds: updated });
      await saveAppSetting('readNotificationIds', updated);
    }
  },

  /**
   * Menandai semua notifikasi telah dibaca
   */
  markAllNotificationsAsRead: async (notifIds) => {
    const current = get().readNotificationIds || [];
    const uniqueIds = Array.from(new Set([...current, ...notifIds]));
    set({ readNotificationIds: uniqueIds });
    await saveAppSetting('readNotificationIds', uniqueIds);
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
   * Menambahkan kategori baru ke database SQLite beserta budget bulanan (monthly_budget).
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
   * Memperbarui nama, tipe, dan/atau budget bulanan (monthly_budget) kategori di SQLite.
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
      const cycleStartDay = normalizeCycleStartDay(get().preferences?.cycleStartDay);
      const data = await getAnalyticsData(yearMonth, cycleStartDay);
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
      if (!get().isSettingsHydrated) {
        await get().hydrateSettingsFromDB();
      }
      const cycleStartDay = normalizeCycleStartDay(get().preferences?.cycleStartDay);
      // Eksekusi berurutan (sequential) untuk mencegah tabrakan prepared statement di SQLite Web Worker
      const data = await getHomeData();
      const walletList = await getWalletsWithBalance();
      const categoryList = await getCategoriesWithCount();
      const budgetList = await getMonthlyBudgets(null, cycleStartDay);
      const goalList = await getGoals();
      const currentYM = get().analyticsData?.yearMonth || null;
      const analyticsRes = await getAnalyticsData(currentYM, cycleStartDay);
      const cycleSummaryRes = await getCycleCashFlowSummary(cycleStartDay);
      const syncStatus = await getPendingSyncStatus();
      const pendingCount = syncStatus?.total || 0;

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
          goals: Array.isArray(goalList) ? goalList : [],
          analyticsData: analyticsRes || get().analyticsData,
          activeCycleSummary: cycleSummaryRes || get().activeCycleSummary,
          pendingSyncCount: pendingCount,
          pendingSyncStatus: syncStatus,
          totalBalance: balance,
          recentTransactions: txList,
          isDataReady: true,
        });
      } else {
        set({
          wallets: Array.isArray(walletList) ? walletList : [],
          categories: Array.isArray(categoryList) ? categoryList : [],
          daftarBudget: Array.isArray(budgetList) ? budgetList : [],
          goals: Array.isArray(goalList) ? goalList : [],
          analyticsData: analyticsRes || get().analyticsData,
          activeCycleSummary: cycleSummaryRes || get().activeCycleSummary,
          pendingSyncCount: pendingCount,
          pendingSyncStatus: syncStatus,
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

  /**
   * Actions khusus untuk manajemen Target Masa Depan (Goals)
   */
  fetchGoals: async () => {
    try {
      const goalList = await getGoals();
      set({ goals: Array.isArray(goalList) ? goalList : [] });
      return goalList;
    } catch (error) {
      console.error('[useAppStore] Gagal memuat target:', error);
      return [];
    }
  },

  addGoal: async (payload) => {
    const newGoal = await insertGoal(payload);
    await get().fetchGoals();
    return newGoal;
  },

  editGoal: async (id, payload) => {
    await updateGoal(id, payload);
    await get().fetchGoals();
    return true;
  },

  removeGoal: async (id) => {
    await deleteGoal(id);
    await get().fetchGoals();
    return true;
  },

  mutateGoalFunds: async (goalId, payload) => {
    const res = await dbMutateGoalFunds(goalId, payload);
    await get().refreshHomeData();
    if (payload?.walletId) {
      get().checkAutoSync();
    }
    return res;
  },

  /**
   * Reorder helpers (persisted via sort_order in SQLite)
   */
  reorderWallets: async (orderedIds) => {
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) return false;
    const prev = get().wallets || [];
    const byId = new Map(prev.map((item) => [item.id, item]));
    const reordered = orderedIds.map((id) => byId.get(id)).filter(Boolean);
    const remaining = prev.filter((item) => !orderedIds.includes(item.id));
    set({ wallets: [...reordered, ...remaining] });
    try {
      await reorderWalletsOrder(orderedIds);
      return true;
    } catch (error) {
      console.error('[useAppStore] Gagal menyimpan urutan dompet:', error);
      set({ wallets: prev });
      return false;
    }
  },

  reorderCategories: async (orderedIds) => {
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) return false;
    const prev = get().categories || [];
    const idSet = new Set(orderedIds);
    const byId = new Map(prev.map((item) => [item.id, item]));
    const reordered = orderedIds.map((id) => byId.get(id)).filter(Boolean);
    const others = prev.filter((item) => !idSet.has(item.id));
    set({ categories: [...reordered, ...others] });
    try {
      await reorderCategoriesOrder(orderedIds);
      return true;
    } catch (error) {
      console.error('[useAppStore] Gagal menyimpan urutan kategori:', error);
      set({ categories: prev });
      return false;
    }
  },

  reorderGoals: async (orderedIds) => {
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) return false;
    const prev = get().goals || [];
    const idSet = new Set(orderedIds);
    const byId = new Map(prev.map((item) => [item.id, item]));
    const reordered = orderedIds.map((id) => byId.get(id)).filter(Boolean);
    const others = prev.filter((item) => !idSet.has(item.id));
    set({ goals: [...reordered, ...others] });
    try {
      await reorderGoalsOrder(orderedIds);
      return true;
    } catch (error) {
      console.error('[useAppStore] Gagal menyimpan urutan goal:', error);
      set({ goals: prev });
      return false;
    }
  },
}));

export default useAppStore;
