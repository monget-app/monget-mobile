import * as SQLite from 'expo-sqlite';
import * as Crypto from 'expo-crypto';

/**
 * Nama file database lokal SQLite MonGet
 */
export const DATABASE_NAME = 'monget.db';

let dbInstance = null;
let dbPromise = null;

/**
 * Helper untuk generate UUID v4 string menggunakan library resmi rekomendasi Expo (expo-crypto).
 * @returns {string} UUID v4 string
 */
export const generateUUID = () => {
  return Crypto.randomUUID();
};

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
      const defaultWalletId = Crypto.randomUUID();
      await db.runAsync(
        'INSERT INTO wallets (id, name, balance, is_active, created_at) VALUES (?, ?, ?, ?, ?);',
        [defaultWalletId, 'Dompet Utama', 0, 1, now]
      );
      console.log('[SQLite Seed] Berhasil membuat dompet default: Dompet Utama');
    }

    // 2. Cek & Seed Categories (Jika COUNT = 0)
    const categoryCountRow = await db.getFirstAsync(
      'SELECT COUNT(*) as count FROM categories;'
    );
    if (categoryCountRow && categoryCountRow.count === 0) {
      const expenseCategoryId = Crypto.randomUUID();
      const incomeCategoryId = Crypto.randomUUID();

      await db.runAsync(
        'INSERT INTO categories (id, name, type, is_active, created_at) VALUES (?, ?, ?, ?, ?);',
        [expenseCategoryId, 'Makan', 'expense', 1, now]
      );
      await db.runAsync(
        'INSERT INTO categories (id, name, type, is_active, created_at) VALUES (?, ?, ?, ?, ?);',
        [incomeCategoryId, 'Pendapatan', 'income', 1, now]
      );
      console.log('[SQLite Seed] Berhasil membuat kategori default: Makan & Pendapatan');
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

        // 1. Wajib aktifkan PRAGMA Foreign Keys di SQLite
        await db.execAsync('PRAGMA foreign_keys = ON;');

        // 2. Eksekusi pembuatan skema 3 tabel
        await db.execAsync(`
          -- Tabel Wallets (Dompet / Akun Keuangan)
          CREATE TABLE IF NOT EXISTS wallets (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            balance INTEGER DEFAULT 0,
            is_active INTEGER DEFAULT 1,
            created_at TEXT NOT NULL
          );

          -- Tabel Categories (Kategori Transaksi)
          CREATE TABLE IF NOT EXISTS categories (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            type TEXT NOT NULL,
            is_active INTEGER DEFAULT 1,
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
            FOREIGN KEY (wallet_id) REFERENCES wallets (id) ON DELETE RESTRICT,
            FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL
          );

          -- Index performa query offline
          CREATE INDEX IF NOT EXISTS idx_transactions_wallet ON transactions (wallet_id);
          CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions (category_id);
          CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions (date);
          CREATE INDEX IF NOT EXISTS idx_wallets_active ON wallets (is_active);
          CREATE INDEX IF NOT EXISTS idx_categories_active ON categories (is_active);
        `);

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
  if (dbInstance) return dbInstance;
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
  return await db.runAsync(
    'UPDATE wallets SET is_active = 0 WHERE id = ?;',
    [walletId]
  );
};

/**
 * Memperbarui saldo dompet tertentu secara manual.
 * @param {string} walletId
 * @param {number} newBalance
 * @returns {Promise<SQLite.SQLiteRunResult>}
 */
export const updateWalletBalance = async (walletId, newBalance) => {
  const db = await getDatabase();
  return await db.runAsync(
    'UPDATE wallets SET balance = ? WHERE id = ?;',
    [Number(newBalance) || 0, walletId]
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
  return await db.runAsync(
    'UPDATE categories SET is_active = 0 WHERE id = ?;',
    [categoryId]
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
  const transactionId = Crypto.randomUUID();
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
  await db.withTransactionAsync(async () => {
    // 1. INSERT INTO transactions
    await db.runAsync(
      `INSERT INTO transactions (id, wallet_id, category_id, type, amount, note, date, sync_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0);`,
      [transactionId, walletId, categoryId, type, amount, note, date]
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
      if (payload.to_wallet_id) {
        let toWalletId = payload.to_wallet_id;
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
    sync_status: 0,
  };
};

/**
 * Mengambil data ringkasan untuk halaman Beranda dari SQLite:
 * 1. Total saldo dari semua dompet yang aktif (SELECT SUM(balance) FROM wallets WHERE is_active = 1)
 * 2. 5 transaksi terakhir dari tabel transactions yang di-JOIN dengan wallets dan categories
 *
 * @returns {Promise<{ totalBalance: number, recentTransactions: Array }>}
 */
export const getHomeData = async () => {
  const db = await getDatabase();

  // 1. Total saldo dari semua dompet yang aktif
  const balanceRow = await db.getFirstAsync(
    'SELECT COALESCE(SUM(balance), 0) as total_balance FROM wallets WHERE is_active = 1;'
  );
  const totalBalance = balanceRow ? Number(balanceRow.total_balance) : 0;

  // 2. 5 transaksi terakhir yang di-JOIN dengan tabel wallets & categories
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
      w.name AS wallet_name,
      c.name AS category_name
    FROM transactions t
    LEFT JOIN wallets w ON t.wallet_id = w.id
    LEFT JOIN categories c ON t.category_id = c.id
    ORDER BY t.date DESC
    LIMIT 5;
  `);

  return {
    totalBalance,
    recentTransactions,
  };
};

/**
 * Helper Debugger: Menampilkan seluruh isi tabel SQLite ke browser console.
 * Dapat dipanggil langsung dari Console DevTools: `dumpDB()` atau `queryDB('SELECT ...')`.
 */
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

