import * as SQLite from 'expo-sqlite';
import * as Crypto from 'expo-crypto';
import { Platform } from 'react-native';
import {
  getPeriodRangeByYearMonth,
  getCycleYearMonthForDate,
  normalizeCycleStartDay,
} from '../utils/period';

const WALLET_TX_JOIN =
  "LEFT JOIN transactions t ON (w.id = t.wallet_id OR (t.type = 'transfer' AND w.id = t.to_wallet_id))";
const WALLET_BALANCE_SUM_EXPR =
  "COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount WHEN t.type = 'transfer' AND t.to_wallet_id = w.id THEN t.amount ELSE -t.amount END), 0)";

const buildCycleDateFilter = (alias, yearMonth = null, cycleStartDay = 1) => {
  const safeDay = normalizeCycleStartDay(cycleStartDay);
  const targetYM = yearMonth || getCycleYearMonthForDate(new Date(), safeDay);
  const range = getPeriodRangeByYearMonth(targetYM, safeDay);
  const col = alias ? `${alias}.date` : 'date';
  const clause = `((${col} LIKE '%T%' AND ${col} >= ? AND ${col} < ?) OR (${col} NOT LIKE '%T%' AND substr(${col}, 1, 10) >= ? AND substr(${col}, 1, 10) <= ?))`;
  return {
    targetYM,
    range,
    clause,
    params: [range.startISO, range.nextStartISO, range.startSQL, range.endSQL],
  };
};

/**
 * Daftar kategori sistem internal yang digunakan untuk otomatisasi saldo dompet.
 * Kategori ini tidak boleh dihapus atau diubah namanya oleh pengguna.
 */
export const SYSTEM_CATEGORY_NAMES = [
  'Saldo Awal',
  'Penyesuaian Saldo',
  'Penutupan Dompet',
  'Transfer Penutupan',
  'Tabungan Target',
];

/**
 * Nama file database lokal SQLite MonGet
 */
export const DATABASE_NAME = 'monget.db';

let dbInstance = null;
let dbPromise = null;

/**
 * Helper untuk generate UUID v4 string yang aman untuk semua platform (Native & Web)
 * Menggunakan crypto.randomUUID jika tersedia (HTTPS / Secure Context),
 * dan fallback otomatis berbasis Math.random() RFC4122 v4 jika di environment non-HTTPS.
 * @returns {string} UUID v4 string
 */
export const generateUUID = () => {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    if (Crypto && typeof Crypto.randomUUID === 'function') {
      return Crypto.randomUUID();
    }
  } catch {
    // Fallback jika tidak didukung
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

/**
 * Tema palet warna default untuk kartu dompet.
 * Disimpan permanen ke kolom color_hex di SQLite saat dompet dibuat.
 */
export const WALLET_THEMES = [
  '#1E252B', // Dark charcoal
  '#4E5D65', // Slate gray
  '#2C3E50', // Deep navy slate
  '#064E3B', // Forest emerald
  '#334155', // Dark slate cyan
];

/**
 * Fungsi seeding data awal jika tabel wallets atau categories masih kosong.
 * Berjalan otomatis tepat setelah DDL CREATE TABLE dieksekusi.
 * @param {SQLite.SQLiteDatabase} db
 */
export const seedInitialData = async (db) => {
  try {
    const now = new Date().toISOString();

    // 1. Cek & Seed Wallets (Jika COUNT = 0)
    const walletCountRow = await db.getFirstAsync(
      'SELECT COUNT(*) as count FROM wallets;'
    );
    if (walletCountRow && walletCountRow.count === 0) {
      const defaultWalletId = generateUUID();
      const bcaWalletId = generateUUID();
      const ovoWalletId = generateUUID();

      await db.execAsync(`
        INSERT INTO wallets (id, name, balance, color_hex, is_active, is_synced, created_at) VALUES 
        ('${defaultWalletId}', 'Dompet Utama', 0, '${WALLET_THEMES[0]}', 1, 1, '${now}'),
        ('${bcaWalletId}', 'BCA', 0, '${WALLET_THEMES[1]}', 1, 1, '${now}'),
        ('${ovoWalletId}', 'OVO', 0, '${WALLET_THEMES[2]}', 1, 1, '${now}');
      `);
      console.log('[SQLite Seed] Berhasil membuat dompet default: Dompet Utama, BCA, OVO');
    } else {
      // Backfill kolom color_hex jika ada dompet yang masih belum memiliki warna (misal dari versi sebelumnya)
      try {
        const walletsWithoutColor = await db.getAllAsync(
          'SELECT id FROM wallets WHERE color_hex IS NULL OR color_hex = "" ORDER BY created_at ASC;'
        );
        if (walletsWithoutColor && walletsWithoutColor.length > 0) {
          for (let i = 0; i < walletsWithoutColor.length; i++) {
            const color = WALLET_THEMES[i % WALLET_THEMES.length];
            await db.execAsync(
              `UPDATE wallets SET color_hex = '${color}' WHERE id = '${walletsWithoutColor[i].id}';`
            );
          }
          console.log(`[SQLite Seed] Berhasil backfill warna untuk ${walletsWithoutColor.length} dompet.`);
        }
      } catch (backfillErr) {
        console.warn('[SQLite Seed] Gagal backfill color_hex:', backfillErr);
      }
    }

    // 2. Cek & Seed Categories (Jika COUNT = 0)
    const categoryCountRow = await db.getFirstAsync(
      'SELECT COUNT(*) as count FROM categories;'
    );
    if (!categoryCountRow || categoryCountRow.count === 0) {
      await db.execAsync(`
        INSERT INTO categories (id, name, type, is_active, is_synced, created_at) VALUES 
        ('${generateUUID()}', 'Makan', 'expense', 1, 1, '${now}'),
        ('${generateUUID()}', 'Transport', 'expense', 1, 1, '${now}'),
        ('${generateUUID()}', 'Tagihan', 'expense', 1, 1, '${now}'),
        ('${generateUUID()}', 'Belanja', 'expense', 1, 1, '${now}'),
        ('${generateUUID()}', 'Kopi & Jajan', 'expense', 1, 1, '${now}'),
        ('${generateUUID()}', 'Hiburan', 'expense', 1, 1, '${now}'),
        ('${generateUUID()}', 'Kesehatan', 'expense', 1, 1, '${now}'),
        ('${generateUUID()}', 'Gaji', 'income', 1, 1, '${now}'),
        ('${generateUUID()}', 'Freelance', 'income', 1, 1, '${now}'),
        ('${generateUUID()}', 'Bonus', 'income', 1, 1, '${now}'),
        ('${generateUUID()}', 'Investasi', 'income', 1, 1, '${now}'),
        ('${generateUUID()}', 'Pendapatan Lain', 'income', 1, 1, '${now}');
      `);
      console.log('[SQLite Seed] Berhasil membuat kategori default: Pengeluaran & Pemasukan');
    } else {
      // Pastikan kategori standar tambahan sudah ada
      const hasTransport = await db.getFirstAsync(
        "SELECT id FROM categories WHERE name = 'Transport' LIMIT 1;"
      );
      if (!hasTransport) {
        const extraDefaults = [
          { name: 'Transport', type: 'expense' },
          { name: 'Tagihan', type: 'expense' },
          { name: 'Belanja', type: 'expense' },
          { name: 'Kopi & Jajan', type: 'expense' },
          { name: 'Hiburan', type: 'expense' },
          { name: 'Kesehatan', type: 'expense' },
          { name: 'Gaji', type: 'income' },
          { name: 'Freelance', type: 'income' },
          { name: 'Bonus', type: 'income' },
          { name: 'Investasi', type: 'income' },
          { name: 'Pendapatan Lain', type: 'income' },
        ];
        for (const cat of extraDefaults) {
          const exist = await db.getFirstAsync(
            'SELECT id FROM categories WHERE LOWER(name) = ? LIMIT 1;',
            [cat.name.toLowerCase()]
          );
          if (!exist) {
            const id = generateUUID();
            await db.execAsync(
              `INSERT INTO categories (id, name, type, is_active, is_synced, created_at) VALUES ('${id}', '${cat.name.replace(/'/g, "''")}', '${cat.type}', 1, 1, '${now}');`
            );
          }
        }
      }

      // Pastikan kategori default memiliki budget bulanan awal jika belum diatur sama sekali
      try {
        const budgetCount = await db.getFirstAsync(
          'SELECT COUNT(*) as count FROM categories WHERE monthly_budget > 0 AND is_active = 1;'
        );
        if (!budgetCount || Number(budgetCount.count) === 0) {
          await db.execAsync(`
            UPDATE categories SET monthly_budget = 1500000 WHERE LOWER(name) = 'makan';
            UPDATE categories SET monthly_budget = 500000 WHERE LOWER(name) = 'transport';
          `);
        }
      } catch (bErr) {
        console.warn('[SQLite Seed] Gagal setup default monthly_budget:', bErr);
      }
    }

    // 3. Cek & Seed Target Masa Depan (Goals) jika COUNT = 0
    try {
      const goalsCountRow = await db.getFirstAsync(
        'SELECT COUNT(*) as count FROM goals;'
      );
      if (!goalsCountRow || Number(goalsCountRow.count) === 0) {
        await db.execAsync(`
          INSERT INTO goals (id, name, target_amount, collected_amount, target_year, is_active, is_synced, created_at) VALUES
          ('${generateUUID()}', 'DP Rumah Tangerang', 100000000, 15000000, NULL, 1, 1, '2026-01-10T09:00:00.000Z'),
          ('${generateUUID()}', 'Dana Nikah 2036', 100000000, 5000000, '2036', 1, 1, '2026-02-10T09:00:00.000Z');
        `);
        console.log('[SQLite Seed] Berhasil membuat target masa depan default');
      }
    } catch (gErr) {
      console.warn('[SQLite Seed] Gagal setup default goals:', gErr);
    }
  } catch (seedError) {
    console.error('[SQLite Seed] Terjadi kesalahan saat seeding data:', seedError);
    throw seedError;
  }
};

/**
 * Inisialisasi koneksi database lokal MonGet menggunakan expo-sqlite.
 * Menggunakan Singleton Promise Mutex untuk mencegah 'NoModificationAllowedError' di Web OPFS
 * akibat panggilan bersamaan (concurrent initialization).
 *
 * @returns {Promise<SQLite.SQLiteDatabase>} Instance database SQLite yang siap digunakan.
 */
export const initDatabase = async () => {
  if (dbInstance) return dbInstance;
  if (dbPromise) return await dbPromise;

  dbPromise = (async () => {
    let retries = 3;
    let delay = 100;

    while (retries >= 0) {
      try {
        const db = await SQLite.openDatabaseAsync(DATABASE_NAME);

        // 1. Wajib aktifkan PRAGMA Foreign Keys & journal_mode di SQLite
        await db.execAsync('PRAGMA foreign_keys = ON;');
        if (Platform.OS === 'web') {
          await db.execAsync('PRAGMA journal_mode = MEMORY;');
        } else {
          await db.execAsync('PRAGMA journal_mode = WAL;');
        }
        await db.execAsync('PRAGMA synchronous = NORMAL;');

        // 2. Eksekusi pembuatan skema 3 tabel
        await db.execAsync(`
          -- Tabel Wallets (Dompet / Akun Keuangan)
          CREATE TABLE IF NOT EXISTS wallets (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            balance INTEGER DEFAULT 0,
            color_hex TEXT,
            is_active INTEGER DEFAULT 1,
            is_synced INTEGER DEFAULT 0,
            created_at TEXT NOT NULL
          );

          -- Tabel Categories (Kategori Transaksi)
          CREATE TABLE IF NOT EXISTS categories (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            type TEXT NOT NULL,
            monthly_budget INTEGER DEFAULT 0,
            is_active INTEGER DEFAULT 1,
            is_synced INTEGER DEFAULT 0,
            created_at TEXT NOT NULL
          );

          -- Tabel Transactions (Pencatatan Keuangan Offline)
          CREATE TABLE IF NOT EXISTS transactions (
            id TEXT PRIMARY KEY,
            wallet_id TEXT NOT NULL,
            category_id TEXT,
            type TEXT NOT NULL,
            amount INTEGER NOT NULL,
            note TEXT,
            date TEXT NOT NULL,
            sync_status INTEGER DEFAULT 0,
            is_synced INTEGER DEFAULT 0,
            to_wallet_id TEXT,
            FOREIGN KEY (wallet_id) REFERENCES wallets (id) ON DELETE RESTRICT,
            FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL
          );

          -- Tabel Sync Deletions (Pelacak penghapusan data saat offline)
          CREATE TABLE IF NOT EXISTS sync_deletions (
            id TEXT PRIMARY KEY,
            entity_type TEXT NOT NULL,
            entity_id TEXT NOT NULL,
            created_at TEXT NOT NULL
          );

          -- Tabel App Settings (Penyimpanan Permanen Pengaturan & Konfigurasi)
          CREATE TABLE IF NOT EXISTS app_settings (
            key TEXT PRIMARY KEY,
            value TEXT
          );

          -- Tabel Goals (Target Masa Depan)
          CREATE TABLE IF NOT EXISTS goals (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            target_amount INTEGER NOT NULL DEFAULT 0,
            collected_amount INTEGER NOT NULL DEFAULT 0,
            target_year TEXT,
            is_active INTEGER DEFAULT 1,
            is_synced INTEGER DEFAULT 0,
            created_at TEXT NOT NULL
          );

          -- Index performa query offline
          CREATE INDEX IF NOT EXISTS idx_transactions_wallet ON transactions (wallet_id);
          CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions (category_id);
          CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions (date);
          CREATE INDEX IF NOT EXISTS idx_wallets_active ON wallets (is_active);
          CREATE INDEX IF NOT EXISTS idx_categories_active ON categories (is_active);
          CREATE INDEX IF NOT EXISTS idx_goals_active ON goals (is_active);
        `);

        // 2b. Migrasi skema: Pastikan kolom color_hex tersedia pada tabel wallets
        try {
          await db.execAsync('ALTER TABLE wallets ADD COLUMN color_hex TEXT;');
        } catch {
          // Kolom sudah ada di skema, abaikan
        }

        // 2c. Migrasi skema: Pastikan kolom monthly_budget tersedia pada tabel categories
        try {
          await db.execAsync('ALTER TABLE categories ADD COLUMN monthly_budget INTEGER DEFAULT 0;');
        } catch {
          // Kolom sudah ada di skema, abaikan
        }

        // 2d. Migrasi skema: Pastikan kolom to_wallet_id tersedia pada tabel transactions
        try {
          await db.execAsync('ALTER TABLE transactions ADD COLUMN to_wallet_id TEXT;');
        } catch {
          // Kolom sudah ada di skema, abaikan
        }

        // 2e. Migrasi skema: Pastikan kolom is_synced tersedia pada ketiga tabel
        try {
          await db.execAsync('ALTER TABLE wallets ADD COLUMN is_synced INTEGER DEFAULT 1;');
        } catch {
          // Kolom sudah ada di skema, abaikan
        }

        try {
          await db.execAsync('ALTER TABLE categories ADD COLUMN is_synced INTEGER DEFAULT 1;');
        } catch {
          // Kolom sudah ada di skema, abaikan
        }

        try {
          await db.execAsync('ALTER TABLE transactions ADD COLUMN is_synced INTEGER DEFAULT 0;');
          // Sinkronkan is_synced dengan sync_status jika sebelumnya sudah ada data transaksi
          await db.execAsync('UPDATE transactions SET is_synced = sync_status WHERE is_synced IS NULL;');
        } catch {
          // Kolom sudah ada di skema, abaikan
        }

        // 2f. Migrasi skema: Pastikan tabel app_settings & goals tersedia
        try {
          await db.execAsync(`
            CREATE TABLE IF NOT EXISTS app_settings (
              key TEXT PRIMARY KEY,
              value TEXT
            );
            CREATE TABLE IF NOT EXISTS goals (
              id TEXT PRIMARY KEY,
              name TEXT NOT NULL,
              target_amount INTEGER NOT NULL DEFAULT 0,
              collected_amount INTEGER NOT NULL DEFAULT 0,
              target_year TEXT,
              is_active INTEGER DEFAULT 1,
              is_synced INTEGER DEFAULT 0,
              created_at TEXT NOT NULL
            );
          `);
        } catch {
          // Tabel sudah ada, abaikan
        }

        // 3. Eksekusi pengecekan & seeding data awal
        await seedInitialData(db);

        dbInstance = db;
        console.log('[SQLite] Database berhasil diinisialisasi & relasi Foreign Key aktif.');
        return db;
      } catch (error) {
        // Tangani kemungkinan file handle OPFS web yang belum dilepas dari hot-reload
        const isHandleLock =
          error?.message?.includes('Access Handle') ||
          error?.name === 'NoModificationAllowedError' ||
          error?.code === 14;

        if (retries > 0 && isHandleLock) {
          console.warn(`[SQLite] File handle terkunci sementara, mencoba ulang dalam ${delay}ms...`);
          await new Promise((res) => setTimeout(res, delay));
          delay *= 2;
          retries--;
        } else {
          dbPromise = null;
          console.error('[SQLite] Gagal menginisialisasi database:', error);
          throw error;
        }
      }
    }
  })();

  return await dbPromise;
};

/**
 * Mendapatkan instance database yang sudah terbuka (Singleton pattern).
 * Aman dipanggil kapan pun secara asynchronous tanpa bentrok handle.
 * @returns {Promise<SQLite.SQLiteDatabase>}
 */
export const getDatabase = async () => {
  if (dbInstance) {
    if (Platform.OS === 'web') {
      try {
        await dbInstance.execAsync('PRAGMA journal_mode = MEMORY;');
      } catch {
        // Abaikan jika sudah aktif
      }
    }
    return dbInstance;
  }
  return await initDatabase();
};

/* ==========================================================================
   FUNGSI HELPER SOFT DELETE & RETRIEVAL (IS_ACTIVE = 0)
   ========================================================================== */

/**
 * Soft delete untuk dompet (mengubah is_active = 0).
 * Menjaga integritas data historis pada tabel transactions.
 * @param {string} walletId
 * @returns {Promise<SQLite.SQLiteRunResult>}
 */
export const softDeleteWallet = async (walletId) => {
  const db = await getDatabase();
  await recordSyncDeletion('wallet', walletId);
  return await db.execAsync(
    `UPDATE wallets SET is_active = 0, is_synced = 0 WHERE id = '${walletId}';`
  );
};

/**
 * Menghapus dompet (soft delete) dengan penanganan saldo tersisa:
 * - Jika mode === 'transfer' dan ada targetWalletId:
 *   Sisa saldo dompet sumber ditransfer ke dompet tujuan dengan mencatat
 *   transaksi pengeluaran di dompet sumber dan transaksi pemasukan di dompet tujuan
 *   (kategori 'Transfer Penutupan'), lalu dompet sumber di-soft-delete.
 * - Jika mode === 'close':
 *   Sisa saldo dicatat sebagai pengeluaran dengan kategori 'Penutupan Dompet'
 *   dan note 'Penutupan dompet {walletName}', lalu dompet di-soft-delete.
 * - Jika saldo 0: langsung dilakukan soft delete.
 *
 * @param {string} walletId - ID dompet yang akan dihapus
 * @param {'transfer'|'close'} mode - Mode penutupan ('transfer' atau 'close')
 * @param {string|null} [targetWalletId=null] - ID dompet tujuan transfer jika mode === 'transfer'
 * @returns {Promise<{ walletId: string, mode: string, balance: number, transferred: boolean }>}
 */
export const deleteWalletWithBalance = async (walletId, mode, targetWalletId = null) => {
  const db = await getDatabase();
  const now = new Date().toISOString();

  // Helper lokal untuk memastikan kategori dengan tipe yang sesuai tersedia
  const ensureCategory = async (catName, catType) => {
    const catRow = await db.getFirstAsync(
      'SELECT id, is_active FROM categories WHERE name = ? AND type = ? LIMIT 1;',
      [catName, catType]
    );
    if (catRow && catRow.id) {
      if (!catRow.is_active) {
        await db.execAsync(`UPDATE categories SET is_active = 1 WHERE id = '${catRow.id}';`);
      }
      return catRow.id;
    }
    const newCatId = generateUUID();
    const escapedCatName = catName.replace(/'/g, "''");
    await db.execAsync(
      `INSERT INTO categories (id, name, type, is_active, created_at) VALUES ('${newCatId}', '${escapedCatName}', '${catType}', 1, '${now}');`
    );
    return newCatId;
  };

  // 1. Ambil data dompet dan kalkulasi saldo saat ini (termasuk transfer masuk via to_wallet_id)
  const walletRow = await db.getFirstAsync(
    `SELECT 
      w.id, 
      w.name, 
      ${WALLET_BALANCE_SUM_EXPR} AS balance
     FROM wallets w
     ${WALLET_TX_JOIN}
     WHERE w.id = ?
     GROUP BY w.id, w.name;`,
    [walletId]
  );

  if (!walletRow) {
    throw new Error('Dompet tidak ditemukan.');
  }

  const walletName = walletRow.name || '';
  const balance = Number(walletRow.balance) || 0;
  let transferred = false;

  if (mode === 'transfer' && targetWalletId) {
    if (balance > 0) {
      // Ambil nama dompet tujuan jika ada untuk deskripsi catatan
      let targetWalletName = '';
      const targetWalletRow = await db.getFirstAsync(
        'SELECT id, name FROM wallets WHERE id = ?;',
        [targetWalletId]
      );
      if (targetWalletRow && targetWalletRow.name) {
        targetWalletName = targetWalletRow.name;
      }

      // Pastikan kategori 'Transfer Penutupan' dengan tipe 'expense' ada
      const expenseCatId = await ensureCategory('Transfer Penutupan', 'expense');

      // Catat transaksi pengeluaran (outflow) dari dompet sumber
      const outflowTxId = generateUUID();
      const outflowNote = (
        targetWalletName
          ? `Transfer penutupan ke ${targetWalletName}`
          : `Transfer penutupan dompet ${walletName}`
      ).replace(/'/g, "''");

      await db.execAsync(
        `INSERT INTO transactions (id, wallet_id, category_id, type, amount, note, date, sync_status, is_synced)
         VALUES ('${outflowTxId}', '${walletId}', '${expenseCatId}', 'expense', ${balance}, '${outflowNote}', '${now}', 0, 0);`
      );

      // Pastikan kategori 'Transfer Penutupan' dengan tipe 'income' ada
      const incomeCatId = await ensureCategory('Transfer Penutupan', 'income');

      // Catat transaksi pemasukan (inflow) ke dompet tujuan
      const inflowTxId = generateUUID();
      const inflowNote = `Transfer penutupan dari ${walletName}`.replace(/'/g, "''");

      await db.execAsync(
        `INSERT INTO transactions (id, wallet_id, category_id, type, amount, note, date, sync_status, is_synced)
         VALUES ('${inflowTxId}', '${targetWalletId}', '${incomeCatId}', 'income', ${balance}, '${inflowNote}', '${now}', 0, 0);`
      );

      // Sinkronkan kolom balance pada tabel wallets
      await db.execAsync(
        `UPDATE wallets SET balance = balance + ${balance}, is_synced = 0 WHERE id = '${targetWalletId}';`
      );
      await db.execAsync(
        `UPDATE wallets SET balance = 0, is_synced = 0 WHERE id = '${walletId}';`
      );

      transferred = true;
    }

    // 4. Soft-delete dompet sumber (is_active = 0)
    await softDeleteWallet(walletId);
  } else if (mode === 'close') {
    if (balance > 0) {
      // Pastikan kategori 'Penutupan Dompet' dengan tipe 'expense' ada
      const closeCatId = await ensureCategory('Penutupan Dompet', 'expense');

      // Catat transaksi pengeluaran penutupan dompet
      const closeTxId = generateUUID();
      const closeNote = `Penutupan dompet ${walletName}`.replace(/'/g, "''");

      await db.execAsync(
        `INSERT INTO transactions (id, wallet_id, category_id, type, amount, note, date, sync_status, is_synced)
         VALUES ('${closeTxId}', '${walletId}', '${closeCatId}', 'expense', ${balance}, '${closeNote}', '${now}', 0, 0);`
      );

      // Sinkronkan kolom balance pada dompet yang ditutup ke 0
      await db.execAsync(
        `UPDATE wallets SET balance = 0, is_synced = 0 WHERE id = '${walletId}';`
      );
    }

    // 4. Soft-delete dompet
    await softDeleteWallet(walletId);
  } else {
    // Mode null atau saldo 0: langsung soft-delete
    await softDeleteWallet(walletId);
  }

  return {
    walletId,
    mode,
    balance,
    transferred,
  };
};

/**
 * Memperbarui saldo dompet tertentu secara manual.
 * @param {string} walletId
 * @param {number} newBalance
 * @returns {Promise<SQLite.SQLiteRunResult>}
 */
export const updateWalletBalance = async (walletId, newBalance) => {
  const db = await getDatabase();
  const bal = Number(newBalance) || 0;
  return await db.execAsync(
    `UPDATE wallets SET balance = ${bal}, is_synced = 0 WHERE id = '${walletId}';`
  );
};

/**
 * Soft delete untuk kategori (mengubah is_active = 0).
 * Menjaga integritas data historis pada tabel transactions.
 * @param {string} categoryId
 * @returns {Promise<SQLite.SQLiteRunResult>}
 */
export const softDeleteCategory = async (categoryId) => {
  const db = await getDatabase();
  const existing = await db.getFirstAsync('SELECT name FROM categories WHERE id = ?;', [categoryId]);
  if (existing && SYSTEM_CATEGORY_NAMES.includes(existing.name)) {
    throw new Error(`Kategori sistem "${existing.name}" tidak dapat dihapus.`);
  }
  await recordSyncDeletion('category', categoryId);
  return await db.execAsync(
    `UPDATE categories SET is_active = 0, is_synced = 0 WHERE id = '${categoryId}';`
  );
};

/**
 * Helper untuk mengambil daftar dompet yang aktif (is_active = 1).
 * @returns {Promise<Array>}
 */
export const getActiveWallets = async () => {
  const db = await getDatabase();
  return await db.getAllAsync(
    'SELECT * FROM wallets WHERE is_active = 1 ORDER BY created_at ASC;'
  );
};

let isAutoHealDone = false;

/**
 * Auto-heal untuk mendistribusikan warna tema unik ke seluruh dompet di SQLite:
 * Berjalan otomatis jika ada dompet dengan color_hex NULL, ATAU jika semua dompet
 * yang ada sebelumnya tidak sengaja memiliki warna identik yang sama (#1E252B).
 */
export const autoHealWalletColors = async (db) => {
  if (isAutoHealDone) return;
  try {
    try {
      await db.execAsync('ALTER TABLE wallets ADD COLUMN color_hex TEXT;');
    } catch {
      // Kolom sudah ada
    }

    const wallets = await db.getAllAsync(
      'SELECT id, color_hex FROM wallets WHERE is_active = 1 ORDER BY created_at ASC;'
    );

    if (wallets && wallets.length > 0) {
      const distinctColors = new Set(wallets.map((w) => w.color_hex).filter(Boolean));
      const hasMissingColor = wallets.some((w) => !w.color_hex);
      const isAllSameColor = wallets.length > 1 && distinctColors.size === 1;

      if (hasMissingColor || isAllSameColor) {
        for (let i = 0; i < wallets.length; i++) {
          const color = WALLET_THEMES[i % WALLET_THEMES.length];
          await db.execAsync(
            `UPDATE wallets SET color_hex = '${color}' WHERE id = '${wallets[i].id}';`
          );
        }
        console.log(`[SQLite Auto-Heal] Berhasil mendistribusikan ${wallets.length} warna dompet yang unik.`);
      }
    }
    isAutoHealDone = true;
  } catch (err) {
    console.warn('[SQLite Auto-Heal] Warning:', err);
  }
};

/**
 * Mengambil daftar seluruh dompet aktif beserta total saldonya
 * menggunakan kalkulasi agregasi GROUP BY terhadap tabel transactions.
 * Logika: Jika tipe transaksi 'income' maka ditambah, jika lainnya ('expense'/'transfer') dikurang.
 *
 * @returns {Promise<Array<{ id: string, name: string, balance: number, color_hex: string }>>}
 */
export const getWalletsWithBalance = async () => {
  const db = await getDatabase();
  await autoHealWalletColors(db);
  const rows = await db.getAllAsync(`
    SELECT 
      w.id AS wallet_id,
      w.name AS wallet_name,
      w.color_hex,
      ${WALLET_BALANCE_SUM_EXPR} AS balance
    FROM wallets w
    ${WALLET_TX_JOIN}
    WHERE w.is_active = 1
    GROUP BY w.id, w.name, w.color_hex, w.created_at
    ORDER BY w.created_at ASC;
  `);

  return rows.map((r, index) => ({
    id: r.wallet_id,
    wallet_id: r.wallet_id,
    name: r.wallet_name,
    wallet_name: r.wallet_name,
    balance: Number(r.balance) || 0,
    color_hex: r.color_hex || WALLET_THEMES[index % WALLET_THEMES.length],
  }));
};

/**
 * Menambahkan dompet baru ke dalam database SQLite beserta saldo awal (jika ada).
 * Jika dompet dengan nama yang sama pernah di-soft-delete, dompet diaktifkan kembali.
 * Jika initialBalance > 0, otomatis mencatat transaksi pemasukan dengan kategori 'Saldo Awal'.
 * Warna dompet (color_hex) disimpan permanen ke dalam SQLite.
 *
 * @param {string} name - Nama dompet baru
 * @param {number} [initialBalance=0] - Saldo awal saat dompet dibuat (default: 0)
 * @param {string|null} [colorHex=null] - Kode warna hex (opsional, auto-assign dari WALLET_THEMES jika null)
 * @returns {Promise<Object>} Data dompet yang baru dibuat
 */
export const insertWallet = async (name, initialBalance = 0, colorHex = null) => {
  const db = await getDatabase();
  const cleanName = name ? name.trim() : '';
  if (!cleanName) {
    throw new Error('Nama dompet tidak boleh kosong.');
  }

  const numericInitialBalance = Math.max(0, parseInt(initialBalance, 10) || 0);
  const now = new Date().toISOString();
  const escapedName = cleanName.replace(/'/g, "''");

  // Tentukan warna dompet: gunakan colorHex jika diberikan, atau hitung urutan dari dompet yang ada
  let assignedColor = colorHex;
  if (!assignedColor) {
    try {
      const allRows = await db.getAllAsync('SELECT id FROM wallets;');
      const totalWallets = allRows ? allRows.length : 0;
      assignedColor = WALLET_THEMES[totalWallets % WALLET_THEMES.length];
    } catch {
      assignedColor = WALLET_THEMES[0];
    }
  }

  // 1. Cek apakah dompet dengan nama ini sudah ada di database (aktif maupun nonaktif)
  let existingWallet = null;
  try {
    existingWallet = await db.getFirstAsync(
      'SELECT id, is_active FROM wallets WHERE LOWER(name) = ? LIMIT 1;',
      [cleanName.toLowerCase()]
    );
  } catch (err1) {
    console.error('[insertWallet Step 1 Failed]', err1);
    throw new Error(`[Step 1 Cek Dompet] ${err1.message}`);
  }

  let walletId;

  try {
    if (existingWallet && existingWallet.id) {
      walletId = existingWallet.id;
      // Jika ada di database, aktifkan kembali (is_active = 1) dan set saldo awal serta warna
      await db.execAsync(
        `UPDATE wallets SET is_active = 1, balance = ${numericInitialBalance}, color_hex = COALESCE(color_hex, '${assignedColor}'), is_synced = 0, created_at = '${now}' WHERE id = '${walletId}';`
      );
    } else {
      walletId = generateUUID();
      await db.execAsync(
        `INSERT INTO wallets (id, name, balance, color_hex, is_active, is_synced, created_at) VALUES ('${walletId}', '${escapedName}', ${numericInitialBalance}, '${assignedColor}', 1, 0, '${now}');`
      );
    }
  } catch (err2) {
    console.error('[insertWallet Step 2 Failed]', err2);
    throw new Error(`[Step 2 Simpan Dompet - ${existingWallet ? 'UPDATE' : 'INSERT'}] ${err2.message}`);
  }

  // 2. Jika ada saldo awal > 0, pastikan kategori 'Saldo Awal' sudah siap SEBELUM insert
  if (numericInitialBalance > 0) {
    let categoryId = null;
    try {
      const saldoAwalCat = await db.getFirstAsync(
        "SELECT id FROM categories WHERE name = 'Saldo Awal' AND is_active = 1 LIMIT 1;"
      );

      if (saldoAwalCat && saldoAwalCat.id) {
        categoryId = saldoAwalCat.id;
      } else {
        const catId = generateUUID();
        await db.execAsync(
          `INSERT INTO categories (id, name, type, is_active, created_at) VALUES ('${catId}', 'Saldo Awal', 'income', 1, '${now}');`
        );
        categoryId = catId;
      }
    } catch (catErr) {
      console.warn('[insertWallet Step 3 Warning]', catErr);
    }

    // 3. Catat transaksi pemasukan pembukaan
    try {
      const transactionId = generateUUID();
      const note = `Saldo awal dompet ${cleanName}`.replace(/'/g, "''");
      const catSqlValue = categoryId ? `'${categoryId}'` : 'NULL';

      await db.execAsync(
        `INSERT INTO transactions (id, wallet_id, category_id, type, amount, note, date, sync_status, is_synced) 
         VALUES ('${transactionId}', '${walletId}', ${catSqlValue}, 'income', ${numericInitialBalance}, '${note}', '${now}', 0, 0);`
      );
    } catch (err4) {
      console.error('[insertWallet Step 4 Failed]', err4);
      throw new Error(`[Step 4 Catat Transaksi] ${err4.message}`);
    }
  }

  return {
    id: walletId,
    name: cleanName,
    balance: numericInitialBalance,
    color_hex: assignedColor,
    is_active: 1,
    created_at: now,
  };
};

/**
 * Memperbarui data dompet (nama, nominal saldo, dan/atau warna).
 * Jika nominal saldo diubah:
 * - Menghitung selisih (delta = newBalance - currentBalance).
 * - Jika delta > 0, mencatat transaksi pemasukan dengan kategori 'Penyesuaian Saldo'.
 * - Jika delta < 0, mencatat transaksi pengeluaran dengan kategori 'Penyesuaian Saldo'.
 * - Memperbarui nama, kolom balance, dan/atau color_hex di tabel wallets.
 *
 * @param {string} id - ID dompet yang akan diubah
 * @param {string} newName - Nama baru dompet
 * @param {number|null} [newBalance=null] - Saldo baru dompet (opsional)
 * @param {string|null} [colorHex=null] - Warna tema baru (opsional)
 * @returns {Promise<Object>}
 */
export const updateWallet = async (id, newName, newBalance = null, colorHex = null) => {
  const db = await getDatabase();
  const cleanName = newName ? newName.trim() : '';
  if (!cleanName) {
    throw new Error('Nama dompet tidak boleh kosong.');
  }

  const now = new Date().toISOString();
  const escapedName = cleanName.replace(/'/g, "''");

  // 1. Ambil data saldo kalkulasi saat ini dari transactions (termasuk transfer masuk)
  const walletRow = await db.getFirstAsync(
    `SELECT 
      w.id, 
      w.name, 
      w.balance AS raw_balance,
      w.color_hex,
      ${WALLET_BALANCE_SUM_EXPR} AS calculated_balance
     FROM wallets w
     ${WALLET_TX_JOIN}
     WHERE w.id = ?
     GROUP BY w.id, w.name, w.color_hex;`,
    [id]
  );

  if (!walletRow) {
    throw new Error('Dompet tidak ditemukan.');
  }

  const currentBalance = Number(walletRow.calculated_balance) || 0;
  const finalColor = colorHex || walletRow.color_hex || WALLET_THEMES[0];

  // 2. Jika newBalance diisi
  if (newBalance !== null && newBalance !== undefined && !isNaN(newBalance)) {
    const targetBalance = Math.max(0, parseInt(newBalance, 10) || 0);
    const delta = targetBalance - currentBalance;

    if (delta !== 0) {
      const type = delta > 0 ? 'income' : 'expense';
      const absAmount = Math.abs(delta);
      const categoryName = 'Penyesuaian Saldo';

      // Pastikan kategori 'Penyesuaian Saldo' tersedia
      let categoryId = null;
      try {
        const catRow = await db.getFirstAsync(
          'SELECT id FROM categories WHERE name = ? AND type = ? AND is_active = 1 LIMIT 1;',
          [categoryName, type]
        );
        if (catRow && catRow.id) {
          categoryId = catRow.id;
        } else {
          const newCatId = generateUUID();
          await db.execAsync(
            `INSERT INTO categories (id, name, type, is_active, created_at) VALUES ('${newCatId}', '${categoryName}', '${type}', 1, '${now}');`
          );
          categoryId = newCatId;
        }
      } catch (catErr) {
        console.warn('[updateWallet] Gagal menyiapkan kategori Penyesuaian Saldo:', catErr);
      }

      // Catat transaksi penyesuaian
      const txId = generateUUID();
      const note = `Penyesuaian saldo dompet ${cleanName}`.replace(/'/g, "''");
      const catSqlValue = categoryId ? `'${categoryId}'` : 'NULL';

      await db.execAsync(
        `INSERT INTO transactions (id, wallet_id, category_id, type, amount, note, date, sync_status, is_synced)
         VALUES ('${txId}', '${id}', ${catSqlValue}, '${type}', ${absAmount}, '${note}', '${now}', 0, 0);`
      );
    }

    // Update nama, balance, dan color_hex pada tabel wallets
    let updateSql = `UPDATE wallets SET name = '${escapedName}', balance = ${targetBalance}, is_synced = 0`;
    if (colorHex) {
      updateSql += `, color_hex = '${colorHex}'`;
    }
    updateSql += ` WHERE id = '${id}';`;
    await db.execAsync(updateSql);

    return {
      id,
      name: cleanName,
      balance: targetBalance,
      color_hex: finalColor,
      delta,
    };
  } else {
    // Update nama dompet dan color_hex (jika ada)
    let updateSql = `UPDATE wallets SET name = '${escapedName}', is_synced = 0`;
    if (colorHex) {
      updateSql += `, color_hex = '${colorHex}'`;
    }
    updateSql += ` WHERE id = '${id}';`;
    await db.execAsync(updateSql);

    return {
      id,
      name: cleanName,
      balance: currentBalance,
      color_hex: finalColor,
      delta: 0,
    };
  }
};

/**
 * Memperbarui nama dompet tertentu (backward-compatibility wrapper).
 * @param {string} id - ID dompet yang akan diubah
 * @param {string} newName - Nama baru dompet
 * @returns {Promise<Object>}
 */
export const updateWalletName = async (id, newName) => {
  return await updateWallet(id, newName);
};

/**
 * Helper untuk mengambil daftar kategori yang aktif (is_active = 1).
 * @param {string|null} [type=null] - Filter 'expense' atau 'income' (opsional)
 * @returns {Promise<Array>}
 */
export const getActiveCategories = async (type = null) => {
  const db = await getDatabase();
  if (type) {
    return await db.getAllAsync(
      'SELECT * FROM categories WHERE is_active = 1 AND type = ? ORDER BY created_at ASC;',
      [type]
    );
  }
  return await db.getAllAsync(
    'SELECT * FROM categories WHERE is_active = 1 ORDER BY created_at ASC;'
  );
};

/**
 * Mengambil daftar kategori aktif beserta jumlah transaksi yang terkait dan limit budget bulanan.
 * @param {'expense'|'income'|null} [type=null] - Filter tipe kategori (opsional)
 * @returns {Promise<Array<{ id: string, name: string, type: string, monthly_budget: number, transaction_count: number }>>}
 */
export const getCategoriesWithCount = async (type = null) => {
  const db = await getDatabase();
  const typeFilter = type ? `AND c.type = '${type}'` : '';
  const rows = await db.getAllAsync(`
    SELECT 
      c.id,
      c.name,
      c.type,
      c.monthly_budget,
      c.created_at,
      COUNT(t.id) AS transaction_count
    FROM categories c
    LEFT JOIN transactions t ON c.id = t.category_id
    WHERE c.is_active = 1 ${typeFilter}
    GROUP BY c.id, c.name, c.type, c.monthly_budget, c.created_at
    ORDER BY c.created_at ASC;
  `);

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    type: r.type,
    monthly_budget: Number(r.monthly_budget) || 0,
    created_at: r.created_at,
    transaction_count: Number(r.transaction_count) || 0,
  }));
};

/**
 * Menambahkan kategori baru ke dalam database SQLite beserta budget bulanan (budget).
 * Jika kategori dengan nama dan tipe yang sama pernah di-soft-delete (is_active = 0),
 * kategori tersebut akan diaktifkan kembali (is_active = 1).
 *
 * @param {string} name - Nama kategori baru
 * @param {'expense'|'income'} [type='expense'] - Tipe kategori
 * @param {number} [monthlyBudget=0] - Limit budget bulanan dalam Rupiah (khusus expense)
 * @returns {Promise<Object>} Data kategori yang baru dibuat/diaktifkan
 */
export const insertCategory = async (name, type = 'expense', monthlyBudget = 0) => {
  const db = await getDatabase();
  const cleanName = name ? name.trim() : '';
  if (!cleanName) {
    throw new Error('Nama kategori tidak boleh kosong.');
  }

  const normalizedType = type === 'income' ? 'income' : 'expense';
  const budget = normalizedType === 'expense' ? Math.max(0, parseInt(monthlyBudget, 10) || 0) : 0;
  const now = new Date().toISOString();
  const escapedName = cleanName.replace(/'/g, "''");

  // 1. Cek apakah kategori dengan nama dan tipe yang sama sudah ada di DB
  const existingCategory = await db.getFirstAsync(
    'SELECT id, is_active FROM categories WHERE LOWER(name) = ? AND type = ? LIMIT 1;',
    [cleanName.toLowerCase(), normalizedType]
  );

  let categoryId;
  if (existingCategory && existingCategory.id) {
    if (existingCategory.is_active === 1) {
      throw new Error(
        `Kategori "${cleanName}" (${normalizedType === 'income' ? 'Pemasukan' : 'Pengeluaran'}) sudah ada.`
      );
    }
    // Jika pernah di-soft-delete, aktifkan kembali dan perbarui budget bulanan
    categoryId = existingCategory.id;
    await db.execAsync(
      `UPDATE categories SET is_active = 1, monthly_budget = ${budget}, is_synced = 0, created_at = '${now}' WHERE id = '${categoryId}';`
    );
  } else {
    categoryId = generateUUID();
    await db.execAsync(
      `INSERT INTO categories (id, name, type, monthly_budget, is_active, is_synced, created_at) VALUES ('${categoryId}', '${escapedName}', '${normalizedType}', ${budget}, 1, 0, '${now}');`
    );
  }

  return {
    id: categoryId,
    name: cleanName,
    type: normalizedType,
    monthly_budget: budget,
    is_active: 1,
    created_at: now,
  };
};

/**
 * Memperbarui nama, tipe, dan/atau budget bulanan (monthly_budget) kategori.
 * Memastikan tidak ada duplikasi nama kategori aktif pada tipe yang sama.
 *
 * @param {string} id - ID kategori yang akan diubah
 * @param {string} newName - Nama baru kategori
 * @param {'expense'|'income'|null} [newType=null] - Tipe baru kategori (opsional)
 * @param {number|null} [monthlyBudget=null] - Budget bulanan baru (opsional)
 * @returns {Promise<Object>}
 */
export const updateCategory = async (id, newName, newType = null, monthlyBudget = null) => {
  const db = await getDatabase();
  const cleanName = newName ? newName.trim() : '';
  if (!cleanName) {
    throw new Error('Nama kategori tidak boleh kosong.');
  }

  const escapedName = cleanName.replace(/'/g, "''");

  // 1. Cek data kategori saat ini
  const currentCategory = await db.getFirstAsync(
    'SELECT id, name, type, monthly_budget FROM categories WHERE id = ?;',
    [id]
  );
  if (!currentCategory) {
    throw new Error('Kategori tidak ditemukan.');
  }

  // Lindungi nama kategori sistem agar tidak diubah
  if (SYSTEM_CATEGORY_NAMES.includes(currentCategory.name) && currentCategory.name !== cleanName) {
    throw new Error(`Nama kategori sistem "${currentCategory.name}" tidak dapat diubah.`);
  }

  const targetType = newType
    ? newType === 'income'
      ? 'income'
      : 'expense'
    : currentCategory.type;

  // 2. Cek apakah ada kategori aktif lain dengan nama dan tipe yang sama
  const duplicate = await db.getFirstAsync(
    'SELECT id FROM categories WHERE LOWER(name) = ? AND type = ? AND id != ? AND is_active = 1 LIMIT 1;',
    [cleanName.toLowerCase(), targetType, id]
  );
  if (duplicate) {
    throw new Error(
      `Kategori "${cleanName}" untuk tipe ${targetType === 'income' ? 'Pemasukan' : 'Pengeluaran'} sudah ada.`
    );
  }

  const targetBudget =
    monthlyBudget !== null && monthlyBudget !== undefined
      ? targetType === 'expense'
        ? Math.max(0, parseInt(monthlyBudget, 10) || 0)
        : 0
      : targetType === 'expense'
      ? Number(currentCategory.monthly_budget) || 0
      : 0;

  await db.execAsync(
    `UPDATE categories SET name = '${escapedName}', type = '${targetType}', monthly_budget = ${targetBudget}, is_synced = 0 WHERE id = '${id}';`
  );

  return {
    id,
    name: cleanName,
    type: targetType,
    monthly_budget: targetBudget,
  };
};

/**
 * Mengambil daftar budget bulanan (monthly_budget > 0) untuk kartu "Budget Bulan Ini" di Beranda:
 * Menghitung akumulasi pengeluaran bulan berjalan, sisa anggaran, persentase rasio penggunaan,
 * serta menentukan indikator warna progress bar dinamis:
 * - Hijau (< 75%): Aman
 * - Amber/Kuning (75% - 99%): Waspada
 * - Merah (>= 100%): Boncos / Lewat Limit
 *
 * Diurutkan berdasarkan penggunaan paling kritis (persentase terbesar) di posisi paling atas.
 *
 * @param {string|null} [yearMonth=null] - Bulan filter (format 'YYYY-MM', default: bulan saat ini)
 * @returns {Promise<Array<{ id: string, name: string, budgetLimit: number, spentAmount: number, remaining: number, usageRatio: number, barColor: string }>>}
 */
export const getMonthlyBudgets = async (yearMonth = null, cycleStartDay = 1) => {
  const db = await getDatabase();
  const { clause, params } = buildCycleDateFilter('t', yearMonth, cycleStartDay);

  const budgetRows = await db.getAllAsync(
    `SELECT 
       c.id,
       c.name,
       c.monthly_budget AS budgetLimit,
       COALESCE(SUM(t.amount), 0) AS spentAmount
     FROM categories c
     LEFT JOIN transactions t 
       ON c.id = t.category_id 
       AND t.type = 'expense' 
       AND ${clause}
     WHERE c.is_active = 1 
       AND c.type = 'expense' 
       AND c.monthly_budget > 0
     GROUP BY c.id, c.name, c.monthly_budget
     ORDER BY (CAST(COALESCE(SUM(t.amount), 0) AS FLOAT) / c.monthly_budget) DESC;`,
    params
  );

  return budgetRows.map((item) => {
    const budgetLimit = Number(item.budgetLimit) || 0;
    const spentAmount = Number(item.spentAmount) || 0;
    const remaining = budgetLimit - spentAmount;
    const usageRatio =
      budgetLimit > 0 ? Math.round((spentAmount / budgetLimit) * 100) : 0;

    // Warna dinamis: Hijau (< 75%), Kuning/Amber (75-99%), Merah (>= 100%)
    let barColor = '#10B981'; // Emerald Green
    if (usageRatio >= 100) {
      barColor = '#EF4444'; // Red (Boncos)
    } else if (usageRatio >= 75) {
      barColor = '#F59E0B'; // Amber (Waspada)
    }

    return {
      id: item.id,
      name: item.name,
      budgetLimit,
      spentAmount,
      remaining,
      usageRatio,
      barColor,
    };
  });
};

/**
 * Mengambil daftar transaksi pengeluaran untuk kategori tertentu pada bulan tertentu (default bulan ini)
 * @param {string} categoryId - ID kategori
 * @param {string|null} [yearMonth=null] - Bulan filter 'YYYY-MM'
 * @param {number} [limit=20] - Batas jumlah transaksi yang diambil
 * @returns {Promise<Array>}
 */
export const getCategoryMonthlyTransactions = async (
  categoryId,
  yearMonth = null,
  limit = 20,
  cycleStartDay = 1
) => {
  if (!categoryId) return [];
  const db = await getDatabase();
  const { clause, params } = buildCycleDateFilter('t', yearMonth, cycleStartDay);

  const rows = await db.getAllAsync(
    `SELECT 
       t.id,
       t.type,
       t.amount,
       t.note,
       t.date,
       t.sync_status,
       t.wallet_id,
       t.category_id,
       w.name AS wallet_name,
       c.name AS category_name
     FROM transactions t
     LEFT JOIN wallets w ON t.wallet_id = w.id
     LEFT JOIN categories c ON t.category_id = c.id
     WHERE t.type = 'expense'
       AND t.category_id = ?
       AND ${clause}
     ORDER BY t.date DESC
     LIMIT ?;`,
    [categoryId, ...params, limit]
  );

  return rows || [];
};

/* ==========================================================================
   TRANSAKSI ATOMIC & QUERY HOME DATA
   ========================================================================== */

/**
 * Menyimpan transaksi baru dan mengupdate saldo dompet dalam 1 database transaction atomic.
 * Menjamin integritas data: jika salah satu query gagal, seluruh perubahan di-rollback.
 *
 * @param {Object} payload
 * @param {string} payload.type - 'expense' | 'income' | 'transfer'
 * @param {number} payload.amount - Nominal transaksi
 * @param {string} payload.wallet_id - ID dompet sumber
 * @param {string} [payload.category_id] - ID kategori (opsional untuk transfer)
 * @param {string} [payload.to_wallet_id] - ID dompet tujuan (khusus transfer)
 * @param {string} [payload.note] - Catatan transaksi
 * @param {string} [payload.date] - Tanggal ISO string
 * @returns {Promise<Object>} Objek transaksi yang berhasil disimpan
 */
export const insertTransaction = async (payload) => {
  const db = await getDatabase();
  const transactionId = generateUUID();
  const date = payload.date || new Date().toISOString();
  const note = payload.note ? payload.note.trim() : '';
  const amount = Math.abs(parseInt(payload.amount, 10)) || 0;
  const type = payload.type || 'expense';

  if (amount <= 0) {
    throw new Error('Nominal transaksi harus lebih dari 0.');
  }

  // Verifikasi atau arahkan ke wallet_id yang valid di DB
  let walletId = payload.wallet_id;
  const existingWallet = await db.getFirstAsync(
    'SELECT id FROM wallets WHERE id = ?;',
    [walletId]
  );
  if (!existingWallet) {
    // Jika ID dari mock belum ada di SQLite, arahkan ke dompet aktif pertama
    const defaultWallet = await db.getFirstAsync(
      'SELECT id FROM wallets WHERE is_active = 1 LIMIT 1;'
    );
    if (defaultWallet) {
      walletId = defaultWallet.id;
    } else {
      throw new Error('Tidak ditemukan dompet aktif di database.');
    }
  }

  // Verifikasi category_id jika bukan transfer
  let categoryId = payload.category_id || null;
  if (type !== 'transfer' && categoryId) {
    const existingCategory = await db.getFirstAsync(
      'SELECT id FROM categories WHERE id = ?;',
      [categoryId]
    );
    if (!existingCategory) {
      // Jika category ID mock belum ada di DB, arahkan ke kategori aktif pertama yang cocok
      const defaultCat = await db.getFirstAsync(
        'SELECT id FROM categories WHERE is_active = 1 AND type = ? LIMIT 1;',
        [type]
      );
      categoryId = defaultCat ? defaultCat.id : null;
    }
  }

  // Eksekusi dua query berurutan dalam satu database transaction atomic
  const toWalletId = payload.to_wallet_id || null;

  await db.withTransactionAsync(async () => {
    // 1. INSERT INTO transactions
    await db.runAsync(
      `INSERT INTO transactions (id, wallet_id, category_id, type, amount, note, date, sync_status, is_synced, to_wallet_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, ?);`,
      [transactionId, walletId, categoryId, type, amount, note, date, toWalletId]
    );

    // 2. UPDATE saldo dompet berdasarkan tipe transaksi
    if (type === 'expense') {
      await db.runAsync(
        'UPDATE wallets SET balance = balance - ? WHERE id = ?;',
        [amount, walletId]
      );
    } else if (type === 'income') {
      await db.runAsync(
        'UPDATE wallets SET balance = balance + ? WHERE id = ?;',
        [amount, walletId]
      );
    } else if (type === 'transfer') {
      // Potong saldo dompet asal
      await db.runAsync(
        'UPDATE wallets SET balance = balance - ? WHERE id = ?;',
        [amount, walletId]
      );
      // Tambah saldo dompet tujuan (jika to_wallet_id valid)
      if (toWalletId) {
        const existingToWallet = await db.getFirstAsync(
          'SELECT id FROM wallets WHERE id = ?;',
          [toWalletId]
        );
        if (existingToWallet) {
          await db.runAsync(
            'UPDATE wallets SET balance = balance + ? WHERE id = ?;',
            [amount, toWalletId]
          );
        }
      }
    }
  });

  return {
    id: transactionId,
    wallet_id: walletId,
    category_id: categoryId,
    type,
    amount,
    note,
    date,
    to_wallet_id: toWalletId,
    sync_status: 0,
    is_synced: 0,
  };
};

/**
 * Memperbarui transaksi yang sudah ada secara atomik:
 * 1. Mengembalikan (reverse) efek saldo transaksi lama pada dompet.
 * 2. Menerapkan efek saldo transaksi baru pada dompet.
 * 3. Memperbarui baris data di tabel transactions.
 *
 * @param {Object} oldTx - Objek transaksi lama
 * @param {Object} newPayload - Data baru
 * @returns {Promise<Object>}
 */
export const updateTransaction = async (oldTx, newPayload) => {
  const db = await getDatabase();
  const txId = oldTx.id;

  // Proteksi: Transaksi penutupan dompet tidak boleh diubah karena dompet sudah non-aktif
  const cat = oldTx.category_id
    ? await db.getFirstAsync('SELECT name FROM categories WHERE id = ?;', [oldTx.category_id])
    : null;
  const isClosure =
    (cat && (cat.name === 'Penutupan Dompet' || cat.name === 'Transfer Penutupan')) ||
    (oldTx.note &&
      (oldTx.note.toLowerCase().includes('penutupan dompet') ||
        oldTx.note.toLowerCase().includes('transfer penutupan')));

  if (isClosure) {
    throw new Error('Transaksi penutupan dompet tidak dapat diubah.');
  }

  const newAmount = Math.abs(parseInt(newPayload.amount, 10)) || 0;
  const newType = newPayload.type || oldTx.type || 'expense';
  const newWalletId = newPayload.wallet_id || oldTx.wallet_id;
  const newCategoryId = newPayload.category_id || null;
  const newNote = newPayload.note != null ? newPayload.note.trim() : (oldTx.note || '');
  const newDate = newPayload.date || oldTx.date || new Date().toISOString();
  const newToWalletId = newType === 'transfer' ? (newPayload.to_wallet_id || oldTx.to_wallet_id || null) : null;

  if (newAmount <= 0) {
    throw new Error('Nominal transaksi harus lebih dari 0.');
  }

  const oldAmount = Math.abs(parseInt(oldTx.amount, 10)) || 0;
  const oldType = oldTx.type;
  const oldWalletId = oldTx.wallet_id;
  const oldToWalletId = oldTx.to_wallet_id || null;

  await db.withTransactionAsync(async () => {
    // 1. REVERSE EFEK TRANSAKSI LAMA
    if (oldType === 'expense') {
      await db.runAsync('UPDATE wallets SET balance = balance + ? WHERE id = ?;', [oldAmount, oldWalletId]);
    } else if (oldType === 'income') {
      await db.runAsync('UPDATE wallets SET balance = balance - ? WHERE id = ?;', [oldAmount, oldWalletId]);
    } else if (oldType === 'transfer') {
      await db.runAsync('UPDATE wallets SET balance = balance + ? WHERE id = ?;', [oldAmount, oldWalletId]);
      if (oldToWalletId) {
        await db.runAsync('UPDATE wallets SET balance = balance - ? WHERE id = ?;', [oldAmount, oldToWalletId]);
      }
    }

    // 2. TERAPKAN EFEK TRANSAKSI BARU
    if (newType === 'expense') {
      await db.runAsync('UPDATE wallets SET balance = balance - ? WHERE id = ?;', [newAmount, newWalletId]);
    } else if (newType === 'income') {
      await db.runAsync('UPDATE wallets SET balance = balance + ? WHERE id = ?;', [newAmount, newWalletId]);
    } else if (newType === 'transfer') {
      await db.runAsync('UPDATE wallets SET balance = balance - ? WHERE id = ?;', [newAmount, newWalletId]);
      if (newToWalletId) {
        await db.runAsync('UPDATE wallets SET balance = balance + ? WHERE id = ?;', [newAmount, newToWalletId]);
      }
    }

    // 3. UPDATE ROW TRANSAKSI (Tandai sync_status = 0 & is_synced = 0 agar perubahan tercatat untuk sinkronisasi cloud)
    await db.runAsync(
      `UPDATE transactions
       SET amount = ?, type = ?, wallet_id = ?, category_id = ?, note = ?, date = ?, to_wallet_id = ?, sync_status = 0, is_synced = 0
       WHERE id = ?;`,
      [newAmount, newType, newWalletId, newCategoryId, newNote, newDate, newToWalletId, txId]
    );
  });

  return {
    id: txId,
    type: newType,
    amount: newAmount,
    wallet_id: newWalletId,
    category_id: newCategoryId,
    note: newNote,
    date: newDate,
    to_wallet_id: newToWalletId,
  };
};

/**
 * Menghapus transaksi dan mengembalikan saldo dompet secara atomik.
 *
 * @param {string} txId - ID transaksi yang akan dihapus
 * @returns {Promise<boolean>}
 */
export const deleteTransaction = async (txId) => {
  const db = await getDatabase();
  const tx = await db.getFirstAsync('SELECT * FROM transactions WHERE id = ?;', [txId]);
  if (!tx) {
    return false;
  }

  const amount = Math.abs(parseInt(tx.amount, 10)) || 0;
  const type = tx.type;
  const walletId = tx.wallet_id;
  const toWalletId = tx.to_wallet_id || null;

  // Cek apakah dompet sumber masih aktif (is_active = 1)
  const sourceWallet = await db.getFirstAsync('SELECT is_active FROM wallets WHERE id = ?;', [walletId]);
  const isSourceActive = sourceWallet ? sourceWallet.is_active === 1 : false;

  // Cek apakah transaksi ini merupakan penutupan dompet
  const cat = tx.category_id
    ? await db.getFirstAsync('SELECT name FROM categories WHERE id = ?;', [tx.category_id])
    : null;
  const isClosure =
    (cat && (cat.name === 'Penutupan Dompet' || cat.name === 'Transfer Penutupan')) ||
    (tx.note &&
      (tx.note.toLowerCase().includes('penutupan dompet') ||
        tx.note.toLowerCase().includes('transfer penutupan')));

  await db.withTransactionAsync(async () => {
    // 1. REVERSE EFEK TRANSAKSI PADA SALDO DOMPET
    // Hanya kembalikan saldo jika dompet masih aktif dan bukan transaksi penutupan dompet
    if (isSourceActive && !isClosure) {
      if (type === 'expense') {
        await db.runAsync('UPDATE wallets SET balance = balance + ? WHERE id = ?;', [amount, walletId]);
      } else if (type === 'income') {
        await db.runAsync('UPDATE wallets SET balance = balance - ? WHERE id = ?;', [amount, walletId]);
      } else if (type === 'transfer') {
        await db.runAsync('UPDATE wallets SET balance = balance + ? WHERE id = ?;', [amount, walletId]);
      }
    }

    if (type === 'transfer' && toWalletId && !isClosure) {
      const targetWallet = await db.getFirstAsync('SELECT is_active FROM wallets WHERE id = ?;', [toWalletId]);
      if (targetWallet && targetWallet.is_active === 1) {
        await db.runAsync('UPDATE wallets SET balance = balance - ? WHERE id = ?;', [amount, toWalletId]);
      }
    }

    // 2. HAPUS ROW TRANSAKSI & CATAT KE SYNC DELETIONS
    await db.runAsync('DELETE FROM transactions WHERE id = ?;', [txId]);
    await recordSyncDeletion('transaction', txId);
  });

  return true;
};

/**
 * Mengambil data ringkasan untuk halaman Beranda dari SQLite:
 * 1. Total saldo dari semua dompet yang aktif (SELECT SUM(balance) FROM wallets WHERE is_active = 1)
 * 2. Daftar transaksi dari tabel transactions yang di-JOIN dengan wallets dan categories
 *
 * @returns {Promise<{ totalBalance: number, recentTransactions: Array }>}
 */
export const getHomeData = async () => {
  const db = await getDatabase();

  // 1. Total saldo dari semua dompet yang aktif (konsisten dengan getWalletsWithBalance)
  const balanceRow = await db.getFirstAsync(`
    SELECT COALESCE(SUM(wallet_balance), 0) AS total_balance
    FROM (
      SELECT ${WALLET_BALANCE_SUM_EXPR} AS wallet_balance
      FROM wallets w
      ${WALLET_TX_JOIN}
      WHERE w.is_active = 1
      GROUP BY w.id
    );
  `);
  const totalBalance = balanceRow ? Number(balanceRow.total_balance) : 0;

  // 2. Transaksi yang di-JOIN dengan tabel wallets & categories
  const recentTransactions = await db.getAllAsync(`
    SELECT 
      t.id,
      t.type,
      t.amount,
      t.note,
      t.date,
      t.sync_status,
      t.wallet_id,
      t.category_id,
      t.to_wallet_id,
      w.name AS wallet_name,
      c.name AS category_name,
      w2.name AS to_wallet_name
    FROM transactions t
    LEFT JOIN wallets w ON t.wallet_id = w.id
    LEFT JOIN categories c ON t.category_id = c.id
    LEFT JOIN wallets w2 ON t.to_wallet_id = w2.id
    ORDER BY t.date DESC
    LIMIT 150;
  `);

  return {
    totalBalance,
    recentTransactions,
  };
};

const queryPeriodCashFlow = async (db, yearMonth = null, cycleStartDay = 1) => {
  const summaryFilter = buildCycleDateFilter('', yearMonth, cycleStartDay);
  const summary = await db.getFirstAsync(
    `SELECT 
       COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS totalIncome,
       COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS totalExpense
     FROM transactions
     WHERE ${summaryFilter.clause};`,
    summaryFilter.params
  );

  return {
    yearMonth: summaryFilter.targetYM,
    totalIncome: Number(summary?.totalIncome) || 0,
    totalExpense: Number(summary?.totalExpense) || 0,
  };
};

/**
 * Mengambil ringkasan total pemasukan & pengeluaran untuk siklus aktif saat ini di Beranda.
 */
export const getCycleCashFlowSummary = async (cycleStartDay = 1) => {
  const db = await getDatabase();
  return queryPeriodCashFlow(db, null, cycleStartDay);
};

/**
 * Mengambil data agregasi analitik pengeluaran & pemasukan per bulan dari SQLite:
 * 1. Menghitung totalIncome dan totalExpense untuk bulan tertentu (format 'YYYY-MM')
 * 2. Mengambil rincian pengeluaran per kategori beserta jumlah transaksi (COUNT)
 * 3. Membentuk chartData khusus Donut Chart (Maksimal 4 potong: Top 3 + 'Lainnya')
 * 4. Menyediakan categoryList lengkap untuk daftar rincian di bawah chart
 *
 * @param {string|null} [yearMonth=null] - Bulan filter format 'YYYY-MM' (contoh: '2026-10')
 * @returns {Promise<{ yearMonth: string, totalIncome: number, totalExpense: number, expenseRatio: number, chartData: Array, categoryList: Array }>}
 */
export const getAnalyticsData = async (yearMonth = null, cycleStartDay = 1) => {
  const db = await getDatabase();
  const { yearMonth: ym, totalIncome, totalExpense } = await queryPeriodCashFlow(
    db,
    yearMonth,
    cycleStartDay
  );
  const categoryFilter = buildCycleDateFilter('t', yearMonth, cycleStartDay);

  // 2. Ambil rincian kategori beserta JUMLAH TRANSAKSINYA (COUNT)
  const rows = await db.getAllAsync(
    `SELECT 
       COALESCE(c.id, 'uncategorized') AS id,
       COALESCE(c.name, 'Lain-lain') AS name,
       COUNT(t.id) AS transactionCount,
       COALESCE(SUM(t.amount), 0) AS totalAmount
     FROM transactions t
     LEFT JOIN categories c ON t.category_id = c.id
     WHERE t.type = 'expense'
       AND ${categoryFilter.clause}
     GROUP BY COALESCE(c.id, 'uncategorized'), COALESCE(c.name, 'Lain-lain')
     HAVING totalAmount > 0
     ORDER BY totalAmount DESC;`,
    categoryFilter.params
  );

  // Palet warna kontras tinggi: dirancang khusus agar irisan yang bersebelahan (adjacent)
  // memiliki rona (hue) dan temperatur warna yang sangat kontras (Emerald -> Amber -> Indigo -> Rose -> dst.)
  // sehingga mudah dibedakan secara visual sekilas mata.
  const HIGH_CONTRAST_COLORS = [
    '#059669', // 1. Emerald Green (Warna Utama MonGet)
    '#D97706', // 2. Warm Amber (Sangat kontras dengan hijau di sebelahnya)
    '#4F46E5', // 3. Royal Indigo (Sangat kontras dengan amber & hijau)
    '#E11D48', // 4. Rose Red (Sangat kontras dengan indigo & cyan)
    '#0891B2', // 5. Ocean Cyan
    '#7C3AED', // 6. Deep Violet
    '#EA580C', // 7. Burnt Orange
    '#0D9488', // 8. Persian Teal
  ];
  const COLOR_OTHERS = '#64748B'; // Slate Gray untuk kategori gabungan 'Lainnya'

  // 3. Format seluruh kategori untuk List Rincian di bawah
  const categoryList = rows.map((item, index) => {
    const amount = Number(item.totalAmount) || 0;
    const percentage =
      totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0;

    // Kategori berurutan mendapatkan warna kontras dari palet
    const color = HIGH_CONTRAST_COLORS[index % HIGH_CONTRAST_COLORS.length];

    return {
      id: item.id,
      name: item.name,
      transactionCount: Number(item.transactionCount) || 0,
      totalAmount: amount,
      percentage,
      color,
    };
  });

  // 4. Bentuk data khusus Donut Chart (Top 3 + grup "Lainnya" jika kategori > 3)
  let chartData = [];
  if (categoryList.length <= 3) {
    chartData = categoryList;
  } else {
    const top3 = categoryList.slice(0, 3);
    const others = categoryList.slice(3);

    const othersAmount = others.reduce((acc, cur) => acc + cur.totalAmount, 0);
    const othersPercentage =
      totalExpense > 0 ? Math.round((othersAmount / totalExpense) * 100) : 0;
    const othersTxCount = others.reduce((acc, cur) => acc + cur.transactionCount, 0);

    chartData = [
      ...top3,
      {
        id: 'others',
        name: 'Lainnya',
        transactionCount: othersTxCount,
        totalAmount: othersAmount,
        percentage: othersPercentage,
        color: COLOR_OTHERS, // Slate Gray
      },
    ];
  }

  const expenseRatio =
    totalIncome > 0 ? Math.round((totalExpense / totalIncome) * 100) : 0;

  return {
    yearMonth: ym,
    totalIncome,
    totalExpense,
    expenseRatio,
    chartData,
    categoryList,
  };
};

/**
 * Helper Debugger: Menampilkan seluruh isi tabel SQLite ke browser console.
 * Dapat dipanggil langsung dari Console DevTools: `dumpDB()` atau `queryDB('SELECT ...')`.
 */
/**
 * Mencatat entitas yang dihapus saat offline ke tabel sync_deletions
 * @param {'transaction'|'wallet'|'category'} entityType
 * @param {string} entityId
 */
export const recordSyncDeletion = async (entityType, entityId) => {
  try {
    const db = await getDatabase();
    const id = generateUUID();
    const now = new Date().toISOString();
    await db.runAsync(
      'INSERT OR REPLACE INTO sync_deletions (id, entity_type, entity_id, created_at) VALUES (?, ?, ?, ?);',
      [id, entityType, entityId, now]
    );
  } catch (err) {
    console.warn('[recordSyncDeletion] Gagal mencatat penghapusan:', err);
  }
};

/**
 * Menghitung status dan detail antrean sinkronisasi gabungan (Wallets, Categories, Transactions, Deletions)
 * Menggunakan pendekatan Opsi B ("Perubahan Data"):
 * - Jika hanya transaksi yang belum tersinkron -> "X Transaksi Belum Disinkron"
 * - Jika dompet atau kategori juga ada perubahan -> "X Perubahan Belum Disinkron"
 * - Jika semua aman -> "Semua Data Aman"
 *
 * @returns {Promise<{
 *   total: number,
 *   unsyncedWallets: number,
 *   unsyncedCategories: number,
 *   unsyncedTransactions: number,
 *   unsyncedDeletions: number,
 *   isOnlyTransactions: boolean,
 *   labelText: string
 * }>}
 */
export const getPendingSyncStatus = async () => {
  try {
    const db = await getDatabase();
    const unsyncedWalletsRow = await db.getFirstAsync(
      'SELECT COUNT(*) as count FROM wallets WHERE is_synced = 0;'
    );
    const unsyncedCategoriesRow = await db.getFirstAsync(
      'SELECT COUNT(*) as count FROM categories WHERE is_synced = 0;'
    );
    const unsyncedTxRow = await db.getFirstAsync(
      'SELECT COUNT(*) as count FROM transactions WHERE sync_status = 0 OR is_synced = 0;'
    );
    const deletedRows = await db.getFirstAsync(
      'SELECT COUNT(*) as count FROM sync_deletions;'
    );

    const unsyncedWallets = Number(unsyncedWalletsRow?.count) || 0;
    const unsyncedCategories = Number(unsyncedCategoriesRow?.count) || 0;
    const unsyncedTransactions = Number(unsyncedTxRow?.count) || 0;
    const unsyncedDeletions = Number(deletedRows?.count) || 0;

    const total = unsyncedWallets + unsyncedCategories + unsyncedTransactions + unsyncedDeletions;
    const isOnlyTransactions =
      unsyncedWallets === 0 &&
      unsyncedCategories === 0 &&
      (unsyncedTransactions > 0 || total === 0);

    let labelText = 'Semua Data Aman';
    if (total > 0) {
      if (isOnlyTransactions) {
        labelText = `${total} Transaksi Belum Disinkron`;
      } else {
        labelText = `${total} Perubahan Belum Disinkron`;
      }
    }

    return {
      total,
      unsyncedWallets,
      unsyncedCategories,
      unsyncedTransactions,
      unsyncedDeletions,
      isOnlyTransactions,
      labelText,
    };
  } catch (err) {
    console.warn('[getPendingSyncStatus] Gagal menghitung status sync:', err);
    return {
      total: 0,
      unsyncedWallets: 0,
      unsyncedCategories: 0,
      unsyncedTransactions: 0,
      unsyncedDeletions: 0,
      isOnlyTransactions: true,
      labelText: 'Semua Data Aman',
    };
  }
};

/**
 * Menghitung total mutasi (gabungan wallets + categories + transactions + deletions) yang belum disinkronkan ke server
 * @returns {Promise<number>}
 */
export const getPendingSyncCount = async () => {
  const status = await getPendingSyncStatus();
  return status.total;
};

/**
 * Menandai seluruh data lokal (wallets -> categories -> transactions -> sync_deletions) menjadi tersinkron ke cloud.
 * Eksekusi dilakukan secara berurutan demi integritas Foreign Key di database server:
 * 1. Sync wallets (is_synced = 0) -> tandai is_synced = 1
 * 2. Sync categories (is_synced = 0) -> tandai is_synced = 1
 * 3. Sync transactions (is_synced = 0 & sync_deletions) -> tandai is_synced = 1, sync_status = 1 & bersihkan sync_deletions
 *
 * @param {Function|null} [syncApiHandler=null] - Handler callback API opsional
 * @returns {Promise<boolean>}
 */
export const syncAllData = async (syncApiHandler = null) => {
  const db = await getDatabase();

  if (typeof syncApiHandler === 'function') {
    // 1. Eksekusi urutan 1: WALLETS
    const unsyncedWallets = await db.getAllAsync('SELECT * FROM wallets WHERE is_synced = 0;');
    if (unsyncedWallets && unsyncedWallets.length > 0) {
      await syncApiHandler('wallets', unsyncedWallets);
      await db.execAsync('UPDATE wallets SET is_synced = 1 WHERE is_synced = 0;');
    }

    // 2. Eksekusi urutan 2: CATEGORIES
    const unsyncedCategories = await db.getAllAsync('SELECT * FROM categories WHERE is_synced = 0;');
    if (unsyncedCategories && unsyncedCategories.length > 0) {
      await syncApiHandler('categories', unsyncedCategories);
      await db.execAsync('UPDATE categories SET is_synced = 1 WHERE is_synced = 0;');
    }

    // 3. Eksekusi urutan 3: TRANSACTIONS & DELETIONS
    const unsyncedTx = await db.getAllAsync(
      'SELECT * FROM transactions WHERE sync_status = 0 OR is_synced = 0;'
    );
    const deletions = await db.getAllAsync('SELECT * FROM sync_deletions;');
    if ((unsyncedTx && unsyncedTx.length > 0) || (deletions && deletions.length > 0)) {
      await syncApiHandler('transactions', { upserts: unsyncedTx, deletions });
      await db.execAsync(`
        UPDATE transactions SET sync_status = 1, is_synced = 1 WHERE sync_status = 0 OR is_synced = 0;
        DELETE FROM sync_deletions;
      `);
    }
  } else {
    // Eksekusi berurutan langsung di SQLite lokal
    // Urutan 1: Wallets
    await db.execAsync('UPDATE wallets SET is_synced = 1 WHERE is_synced = 0;');
    // Urutan 2: Categories
    await db.execAsync('UPDATE categories SET is_synced = 1 WHERE is_synced = 0;');
    // Urutan 3: Transactions & Deletions
    await db.execAsync(`
      UPDATE transactions SET sync_status = 1, is_synced = 1 WHERE sync_status = 0 OR is_synced = 0;
      DELETE FROM sync_deletions;
    `);
  }

  return true;
};

/**
 * Backward-compatibility wrapper untuk syncAllData
 */
export const syncAllTransactions = async (syncApiHandler = null) => {
  return await syncAllData(syncApiHandler);
};

/**
 * Mengambil data transaksi untuk diekspor ke file CSV/PDF Laporan.
 * Mendukung filter per bulan 'YYYY-MM', rentang tanggal kustom (startDate & endDate), atau 'all'.
 * @param {string} [yearMonth='all'] - Filter bulan 'YYYY-MM' atau 'all'
 * @param {string|null} [startDate=null] - Format 'YYYY-MM-DD'
 * @param {string|null} [endDate=null] - Format 'YYYY-MM-DD'
 * @returns {Promise<Array>}
 */
export const getTransactionsForExport = async (
  yearMonth = 'all',
  startDate = null,
  endDate = null
) => {
  const db = await getDatabase();
  let query = `
    SELECT 
      t.date,
      t.type,
      t.amount,
      COALESCE(c.name, 'Umum') AS category,
      COALESCE(w.name, 'Dompet') AS wallet,
      w2.name AS to_wallet,
      t.note
    FROM transactions t
    LEFT JOIN categories c ON t.category_id = c.id
    LEFT JOIN wallets w ON t.wallet_id = w.id
    LEFT JOIN wallets w2 ON t.to_wallet_id = w2.id
  `;

  if (startDate && endDate) {
    const escStart = startDate.replace(/'/g, "''");
    const escEnd = endDate.replace(/'/g, "''");
    query += ` WHERE substr(t.date, 1, 10) >= '${escStart}' AND substr(t.date, 1, 10) <= '${escEnd}' `;
  } else if (yearMonth && yearMonth !== 'all') {
    const escapedYM = yearMonth.replace(/'/g, "''");
    query += ` WHERE t.date LIKE '${escapedYM}%' `;
  }

  query += ` ORDER BY t.date DESC;`;

  return await db.getAllAsync(query);
};

/**
 * Menghitung cepat jumlah transaksi untuk preview ekspor laporan (real-time).
 * @param {string} [yearMonth='all'] - Filter bulan 'YYYY-MM' atau 'all'
 * @param {string|null} [startDate=null] - Format 'YYYY-MM-DD'
 * @param {string|null} [endDate=null] - Format 'YYYY-MM-DD'
 * @returns {Promise<number>}
 */
export const getTransactionCountForExport = async (
  yearMonth = 'all',
  startDate = null,
  endDate = null
) => {
  const db = await getDatabase();
  let query = `SELECT COUNT(*) AS total FROM transactions t`;

  if (startDate && endDate) {
    const escStart = startDate.replace(/'/g, "''");
    const escEnd = endDate.replace(/'/g, "''");
    query += ` WHERE substr(t.date, 1, 10) >= '${escStart}' AND substr(t.date, 1, 10) <= '${escEnd}'`;
  } else if (yearMonth && yearMonth !== 'all') {
    const escapedYM = yearMonth.replace(/'/g, "''");
    query += ` WHERE t.date LIKE '${escapedYM}%'`;
  }

  const res = await db.getFirstAsync(query);
  return Number(res?.total) || 0;
};

/* ==========================================================================
   FUNGSI PERSISTENSI APP SETTINGS (PENGATURAN APLIKASI PERMANEN)
   ========================================================================== */

/**
 * Menyimpan nilai pengaturan ke tabel app_settings (otomatis serialisasi JSON jika bukan string)
 * @param {string} key - Kunci pengaturan (misal: 'preferences', 'authUser', 'syncConfig')
 * @param {any} value - Nilai yang disimpan
 * @returns {Promise<void>}
 */
export const saveAppSetting = async (key, value) => {
  try {
    const db = await getDatabase();
    const strVal = typeof value === 'string' ? value : JSON.stringify(value);
    await db.runAsync(
      `INSERT INTO app_settings (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value;`,
      [key, strVal]
    );
  } catch (err) {
    console.warn('[saveAppSetting] Gagal menyimpan pengaturan:', key, err);
  }
};

/**
 * Mengambil nilai pengaturan tertentu dari tabel app_settings
 * @param {string} key - Kunci pengaturan
 * @param {any} [defaultValue=null] - Nilai default jika tidak ditemukan
 * @returns {Promise<any>}
 */
export const getAppSetting = async (key, defaultValue = null) => {
  try {
    const db = await getDatabase();
    const row = await db.getFirstAsync(
      'SELECT value FROM app_settings WHERE key = ?;',
      [key]
    );
    if (!row || row.value === undefined || row.value === null) {
      return defaultValue;
    }
    try {
      return JSON.parse(row.value);
    } catch {
      return row.value;
    }
  } catch (err) {
    console.warn('[getAppSetting] Gagal mengambil pengaturan:', key, err);
    return defaultValue;
  }
};

/**
 * Membaca semua pengaturan aplikasi dari tabel app_settings
 * @returns {Promise<Object>} Map key-value pengaturan
 */
export const loadAllSettings = async () => {
  try {
    const db = await getDatabase();
    const rows = await db.getAllAsync('SELECT key, value FROM app_settings;');
    const settingsMap = {};
    if (Array.isArray(rows)) {
      rows.forEach((row) => {
        try {
          settingsMap[row.key] = JSON.parse(row.value);
        } catch {
          settingsMap[row.key] = row.value;
        }
      });
    }
    return settingsMap;
  } catch (err) {
    console.warn('[loadAllSettings] Gagal memuat semua pengaturan:', err);
    return {};
  }
};

/* ==========================================================================
   TARGET MASA DEPAN (GOALS CRUD & ALOKASI DANA)
   ========================================================================== */

/**
 * Mengambil seluruh daftar target masa depan aktif dari SQLite
 * @returns {Promise<Array>}
 */
export const getGoals = async () => {
  const db = await getDatabase();
  const rows = await db.getAllAsync(
    'SELECT * FROM goals WHERE is_active = 1 ORDER BY created_at ASC;'
  );

  return (rows || []).map((row) => {
    const targetAmount = Number(row.target_amount) || 0;
    const collectedAmount = Number(row.collected_amount) || 0;
    const remainingAmount = Math.max(0, targetAmount - collectedAmount);
    const percentage =
      targetAmount > 0
        ? Math.min(100, Math.round((collectedAmount / targetAmount) * 100))
        : 0;

    return {
      id: row.id,
      name: row.name,
      title: row.name,
      targetAmount,
      collectedAmount,
      remainingAmount,
      percentage,
      targetYear: row.target_year || null,
      isCompleted: targetAmount > 0 && collectedAmount >= targetAmount,
      createdAt: row.created_at,
    };
  });
};

/**
 * Membuat target masa depan baru
 */
export const insertGoal = async ({
  name,
  targetAmount,
  collectedAmount = 0,
  targetYear = null,
}) => {
  const cleanName = name ? String(name).trim() : '';
  const targetVal = Math.max(0, parseInt(targetAmount, 10) || 0);
  const collectedVal = Math.max(0, parseInt(collectedAmount, 10) || 0);
  const cleanYear = targetYear ? String(targetYear).trim() : null;

  if (!cleanName) {
    throw new Error('Nama goal tidak boleh kosong.');
  }
  if (targetVal <= 0) {
    throw new Error('Nominal target harus lebih dari Rp 0.');
  }
  if (collectedVal > targetVal) {
    throw new Error('Dana awal tidak boleh melebihi nominal target.');
  }

  const db = await getDatabase();
  const id = generateUUID();
  const now = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO goals (id, name, target_amount, collected_amount, target_year, is_active, is_synced, created_at)
     VALUES (?, ?, ?, ?, ?, 1, 0, ?);`,
    [id, cleanName, targetVal, collectedVal, cleanYear, now]
  );

  return {
    id,
    name: cleanName,
    title: cleanName,
    targetAmount: targetVal,
    collectedAmount: collectedVal,
    remainingAmount: Math.max(0, targetVal - collectedVal),
    percentage: Math.min(100, Math.round((collectedVal / targetVal) * 100)),
    targetYear: cleanYear,
    isCompleted: collectedVal >= targetVal,
    createdAt: now,
  };
};

/**
 * Memperbarui informasi target masa depan (nama, nominal target, tahun target)
 * tanpa menyentuh nominal dana terkumpul jika tidak dikirim.
 */
export const updateGoal = async (
  id,
  { name, targetAmount, collectedAmount, targetYear = null }
) => {
  const cleanName = name ? String(name).trim() : '';
  const targetVal = Math.max(0, parseInt(targetAmount, 10) || 0);
  const cleanYear = targetYear ? String(targetYear).trim() : null;

  if (!cleanName) {
    throw new Error('Nama goal tidak boleh kosong.');
  }
  if (targetVal <= 0) {
    throw new Error('Nominal target harus lebih dari Rp 0.');
  }

  const db = await getDatabase();
  if (collectedAmount !== undefined && collectedAmount !== null) {
    const collectedVal = Math.max(0, parseInt(collectedAmount, 10) || 0);
    if (targetVal < collectedVal) {
      throw new Error('Nominal target tidak boleh lebih kecil dari dana terkumpul.');
    }
    await db.runAsync(
      `UPDATE goals
       SET name = ?, target_amount = ?, collected_amount = ?, target_year = ?, is_synced = 0
       WHERE id = ?;`,
      [cleanName, targetVal, collectedVal, cleanYear, id]
    );
  } else {
    const existingRow = await db.getFirstAsync(
      'SELECT collected_amount FROM goals WHERE id = ?;',
      [id]
    );
    const currentCollected = Number(existingRow?.collected_amount) || 0;
    if (targetVal < currentCollected) {
      throw new Error('Nominal target tidak boleh lebih kecil dari dana terkumpul saat ini.');
    }
    await db.runAsync(
      `UPDATE goals
       SET name = ?, target_amount = ?, target_year = ?, is_synced = 0
       WHERE id = ?;`,
      [cleanName, targetVal, cleanYear, id]
    );
  }

  return true;
};

/**
 * Menghapus target masa depan secara aman (soft delete)
 */
export const deleteGoal = async (id) => {
  const db = await getDatabase();
  await db.runAsync('UPDATE goals SET is_active = 0, is_synced = 0 WHERE id = ?;', [
    id,
  ]);
  return true;
};

/**
 * Menambah (deposit) atau menarik (withdraw) dana pada target masa depan.
 * Mendukung pencatatan langsung di target saja (walletId = null) atau memotong/menambah
 * saldo dompet harian secara atomik di SQLite.
 */
export const mutateGoalFunds = async (
  goalId,
  { type = 'deposit', amount = 0, walletId = null }
) => {
  const db = await getDatabase();
  const numericAmount = Math.abs(parseInt(amount, 10)) || 0;

  if (numericAmount <= 0) {
    throw new Error('Nominal dana harus lebih dari Rp 0.');
  }

  const goalRow = await db.getFirstAsync(
    'SELECT * FROM goals WHERE id = ? AND is_active = 1;',
    [goalId]
  );
  if (!goalRow) {
    throw new Error('Goal tidak ditemukan.');
  }

  const currentCollected = Number(goalRow.collected_amount) || 0;
  if (type === 'withdraw' && numericAmount > currentCollected) {
    throw new Error('Nominal melebihi dana yang sudah terkumpul.');
  }

  const newCollected =
    type === 'withdraw'
      ? Math.max(0, currentCollected - numericAmount)
      : currentCollected + numericAmount;

  const now = new Date().toISOString();

  // Jika menggunakan dompet harian, verifikasi saldo dompet & siapkan kategori sistem
  let systemCatId = null;
  if (walletId) {
    const walletRow = await db.getFirstAsync(
      `SELECT w.id, w.name,
         COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE -t.amount END), 0) AS calc_bal
       FROM wallets w
       LEFT JOIN transactions t ON w.id = t.wallet_id
       WHERE w.id = ? AND w.is_active = 1
       GROUP BY w.id, w.name;`,
      [walletId]
    );
    if (!walletRow) {
      throw new Error('Dompet yang dipilih tidak ditemukan.');
    }

    if (type === 'deposit') {
      const walletBal = Number(walletRow.calc_bal) || 0;
      if (walletBal < numericAmount) {
        throw new Error(`Saldo dompet ${walletRow.name} tidak mencukupi.`);
      }
    }

    const txType = type === 'deposit' ? 'expense' : 'income';
    const catName = 'Tabungan Target';
    const existingCat = await db.getFirstAsync(
      'SELECT id FROM categories WHERE name = ? AND type = ? AND is_active = 1 LIMIT 1;',
      [catName, txType]
    );
    if (existingCat && existingCat.id) {
      systemCatId = existingCat.id;
    } else {
      systemCatId = generateUUID();
      await db.runAsync(
        `INSERT INTO categories (id, name, type, is_active, is_synced, created_at)
         VALUES (?, ?, ?, 1, 0, ?);`,
        [systemCatId, catName, txType, now]
      );
    }
  }

  await db.withTransactionAsync(async () => {
    // 1. Update jumlah terkumpul pada target
    await db.runAsync(
      'UPDATE goals SET collected_amount = ?, is_synced = 0 WHERE id = ?;',
      [newCollected, goalId]
    );

    // 2. Jika terhubung dengan dompet, catat mutasi & update saldo dompet
    if (walletId) {
      const txId = generateUUID();
      const txType = type === 'deposit' ? 'expense' : 'income';
      const note =
        type === 'deposit'
          ? `Dana masuk goal: ${goalRow.name}`
          : `Dana keluar goal: ${goalRow.name}`;

      await db.runAsync(
        `INSERT INTO transactions (id, wallet_id, category_id, type, amount, note, date, sync_status, is_synced)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0);`,
        [txId, walletId, systemCatId, txType, numericAmount, note, now]
      );

      if (type === 'deposit') {
        await db.runAsync(
          'UPDATE wallets SET balance = balance - ? WHERE id = ?;',
          [numericAmount, walletId]
        );
      } else {
        await db.runAsync(
          'UPDATE wallets SET balance = balance + ? WHERE id = ?;',
          [numericAmount, walletId]
        );
      }
    }
  });

  return {
    goalId,
    collectedAmount: newCollected,
  };
};

export const dumpDatabase = async () => {
  const db = await getDatabase();
  const wallets = await db.getAllAsync('SELECT * FROM wallets;');
  const categories = await db.getAllAsync('SELECT * FROM categories;');
  const transactions = await db.getAllAsync('SELECT * FROM transactions;');

  console.log('%c=== [DUMP DATABASE MONGET (SQLite)] ===', 'color: #059669; font-weight: bold; font-size: 14px;');
  console.log(`%c1. Tabel Wallets (${wallets.length} baris):`, 'color: #2563EB; font-weight: bold;');
  console.table(wallets);
  console.log(`%c2. Tabel Categories (${categories.length} baris):`, 'color: #2563EB; font-weight: bold;');
  console.table(categories);
  console.log(`%c3. Tabel Transactions (${transactions.length} baris):`, 'color: #2563EB; font-weight: bold;');
  console.table(transactions);

  return { wallets, categories, transactions };
};

// Daftarkan ke global window untuk debugging instan di browser
if (typeof window !== 'undefined') {
  window.dumpDB = dumpDatabase;
  window.queryDB = async (sql, params = []) => {
    try {
      const db = await getDatabase();
      const res = await db.getAllAsync(sql, params);
      console.log(`%c[SQL Query Result] (${res.length} baris):`, 'color: #059669; font-weight: bold;');
      console.table(res);
      return res;
    } catch (err) {
      console.error('[SQL Query Error]', err);
    }
  };
}

