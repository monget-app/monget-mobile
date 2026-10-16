import * as SQLite from 'expo-sqlite';
import * as Crypto from 'expo-crypto';
import { Platform } from 'react-native';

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
        INSERT INTO wallets (id, name, balance, is_active, created_at) VALUES 
        ('${defaultWalletId}', 'Dompet Utama', 0, 1, '${now}'),
        ('${bcaWalletId}', 'BCA', 0, 1, '${now}'),
        ('${ovoWalletId}', 'OVO', 0, 1, '${now}');
      `);
      console.log('[SQLite Seed] Berhasil membuat dompet default: Dompet Utama, BCA, OVO');
    }

    // 2. Cek & Seed Categories (Jika COUNT = 0)
    const categoryCountRow = await db.getFirstAsync(
      'SELECT COUNT(*) as count FROM categories;'
    );
    if (!categoryCountRow || categoryCountRow.count === 0) {
      await db.execAsync(`
        INSERT INTO categories (id, name, type, is_active, created_at) VALUES 
        ('${generateUUID()}', 'Makan', 'expense', 1, '${now}'),
        ('${generateUUID()}', 'Transport', 'expense', 1, '${now}'),
        ('${generateUUID()}', 'Tagihan', 'expense', 1, '${now}'),
        ('${generateUUID()}', 'Belanja', 'expense', 1, '${now}'),
        ('${generateUUID()}', 'Kopi & Jajan', 'expense', 1, '${now}'),
        ('${generateUUID()}', 'Hiburan', 'expense', 1, '${now}'),
        ('${generateUUID()}', 'Kesehatan', 'expense', 1, '${now}'),
        ('${generateUUID()}', 'Gaji', 'income', 1, '${now}'),
        ('${generateUUID()}', 'Freelance', 'income', 1, '${now}'),
        ('${generateUUID()}', 'Bonus', 'income', 1, '${now}'),
        ('${generateUUID()}', 'Investasi', 'income', 1, '${now}'),
        ('${generateUUID()}', 'Pendapatan Lain', 'income', 1, '${now}');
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
              `INSERT INTO categories (id, name, type, is_active, created_at) VALUES ('${id}', '${cat.name.replace(/'/g, "''")}', '${cat.type}', 1, '${now}');`
            );
          }
        }
      }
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
  return await db.execAsync(
    `UPDATE wallets SET is_active = 0 WHERE id = '${walletId}';`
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

  // 1. Ambil data dompet dan kalkulasi saldo saat ini menggunakan pola GROUP BY getWalletsWithBalance
  const walletRow = await db.getFirstAsync(
    `SELECT 
      w.id, 
      w.name, 
      COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE -t.amount END), 0) AS balance
     FROM wallets w
     LEFT JOIN transactions t ON w.id = t.wallet_id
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
        `INSERT INTO transactions (id, wallet_id, category_id, type, amount, note, date, sync_status)
         VALUES ('${outflowTxId}', '${walletId}', '${expenseCatId}', 'expense', ${balance}, '${outflowNote}', '${now}', 0);`
      );

      // Pastikan kategori 'Transfer Penutupan' dengan tipe 'income' ada
      const incomeCatId = await ensureCategory('Transfer Penutupan', 'income');

      // Catat transaksi pemasukan (inflow) ke dompet tujuan
      const inflowTxId = generateUUID();
      const inflowNote = `Transfer penutupan dari ${walletName}`.replace(/'/g, "''");

      await db.execAsync(
        `INSERT INTO transactions (id, wallet_id, category_id, type, amount, note, date, sync_status)
         VALUES ('${inflowTxId}', '${targetWalletId}', '${incomeCatId}', 'income', ${balance}, '${inflowNote}', '${now}', 0);`
      );

      // Sinkronkan kolom balance pada tabel wallets
      await db.execAsync(
        `UPDATE wallets SET balance = balance + ${balance} WHERE id = '${targetWalletId}';`
      );
      await db.execAsync(
        `UPDATE wallets SET balance = 0 WHERE id = '${walletId}';`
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
        `INSERT INTO transactions (id, wallet_id, category_id, type, amount, note, date, sync_status)
         VALUES ('${closeTxId}', '${walletId}', '${closeCatId}', 'expense', ${balance}, '${closeNote}', '${now}', 0);`
      );

      // Sinkronkan kolom balance pada dompet yang ditutup ke 0
      await db.execAsync(
        `UPDATE wallets SET balance = 0 WHERE id = '${walletId}';`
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
    `UPDATE wallets SET balance = ${bal} WHERE id = '${walletId}';`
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
  return await db.execAsync(
    `UPDATE categories SET is_active = 0 WHERE id = '${categoryId}';`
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
 * Mengambil daftar seluruh dompet aktif beserta total saldonya
 * menggunakan kalkulasi agregasi GROUP BY terhadap tabel transactions.
 * Logika: Jika tipe transaksi 'income' maka ditambah, jika lainnya ('expense'/'transfer') dikurang.
 *
 * @returns {Promise<Array<{ id: string, name: string, balance: number }>>}
 */
export const getWalletsWithBalance = async () => {
  const db = await getDatabase();
  const rows = await db.getAllAsync(`
    SELECT 
      w.id AS wallet_id,
      w.name AS wallet_name,
      COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE -t.amount END), 0) AS balance
    FROM wallets w
    LEFT JOIN transactions t ON w.id = t.wallet_id
    WHERE w.is_active = 1
    GROUP BY w.id, w.name, w.created_at
    ORDER BY w.created_at ASC;
  `);

  return rows.map((r) => ({
    id: r.wallet_id,
    wallet_id: r.wallet_id,
    name: r.wallet_name,
    wallet_name: r.wallet_name,
    balance: Number(r.balance) || 0,
  }));
};

/**
 * Menambahkan dompet baru ke dalam database SQLite beserta saldo awal (jika ada).
 * Jika dompet dengan nama yang sama pernah di-soft-delete, dompet diaktifkan kembali.
 * Jika initialBalance > 0, otomatis mencatat transaksi pemasukan dengan kategori 'Saldo Awal'.
 *
 * @param {string} name - Nama dompet baru
 * @param {number} [initialBalance=0] - Saldo awal saat dompet dibuat (default: 0)
 * @returns {Promise<Object>} Data dompet yang baru dibuat
 */
export const insertWallet = async (name, initialBalance = 0) => {
  const db = await getDatabase();
  const cleanName = name ? name.trim() : '';
  if (!cleanName) {
    throw new Error('Nama dompet tidak boleh kosong.');
  }

  const numericInitialBalance = Math.max(0, parseInt(initialBalance, 10) || 0);
  const now = new Date().toISOString();
  const escapedName = cleanName.replace(/'/g, "''");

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
      // Jika ada di database, aktifkan kembali (is_active = 1) dan set saldo awal
      await db.execAsync(
        `UPDATE wallets SET is_active = 1, balance = ${numericInitialBalance}, created_at = '${now}' WHERE id = '${walletId}';`
      );
    } else {
      walletId = generateUUID();
      await db.execAsync(
        `INSERT INTO wallets (id, name, balance, is_active, created_at) VALUES ('${walletId}', '${escapedName}', ${numericInitialBalance}, 1, '${now}');`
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
        `INSERT INTO transactions (id, wallet_id, category_id, type, amount, note, date, sync_status) 
         VALUES ('${transactionId}', '${walletId}', ${catSqlValue}, 'income', ${numericInitialBalance}, '${note}', '${now}', 0);`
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
    is_active: 1,
    created_at: now,
  };
};

/**
 * Memperbarui data dompet (nama dan/atau nominal saldo).
 * Jika nominal saldo diubah:
 * - Menghitung selisih (delta = newBalance - currentBalance).
 * - Jika delta > 0, mencatat transaksi pemasukan dengan kategori 'Penyesuaian Saldo'.
 * - Jika delta < 0, mencatat transaksi pengeluaran dengan kategori 'Penyesuaian Saldo'.
 * - Memperbarui nama dan kolom balance di tabel wallets.
 *
 * @param {string} id - ID dompet yang akan diubah
 * @param {string} newName - Nama baru dompet
 * @param {number|null} [newBalance=null] - Saldo baru dompet (opsional)
 * @returns {Promise<Object>}
 */
export const updateWallet = async (id, newName, newBalance = null) => {
  const db = await getDatabase();
  const cleanName = newName ? newName.trim() : '';
  if (!cleanName) {
    throw new Error('Nama dompet tidak boleh kosong.');
  }

  const now = new Date().toISOString();
  const escapedName = cleanName.replace(/'/g, "''");

  // 1. Ambil data saldo kalkulasi saat ini dari transactions
  const walletRow = await db.getFirstAsync(
    `SELECT 
      w.id, 
      w.name, 
      w.balance AS raw_balance,
      COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE -t.amount END), 0) AS calculated_balance
     FROM wallets w
     LEFT JOIN transactions t ON w.id = t.wallet_id
     WHERE w.id = ?
     GROUP BY w.id, w.name;`,
    [id]
  );

  if (!walletRow) {
    throw new Error('Dompet tidak ditemukan.');
  }

  const currentBalance = Number(walletRow.calculated_balance) || 0;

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
        `INSERT INTO transactions (id, wallet_id, category_id, type, amount, note, date, sync_status)
         VALUES ('${txId}', '${id}', ${catSqlValue}, '${type}', ${absAmount}, '${note}', '${now}', 0);`
      );
    }

    // Update nama dan balance pada tabel wallets
    await db.execAsync(
      `UPDATE wallets SET name = '${escapedName}', balance = ${targetBalance} WHERE id = '${id}';`
    );

    return {
      id,
      name: cleanName,
      balance: targetBalance,
      delta,
    };
  } else {
    // Hanya update nama dompet
    await db.execAsync(
      `UPDATE wallets SET name = '${escapedName}' WHERE id = '${id}';`
    );

    return {
      id,
      name: cleanName,
      balance: currentBalance,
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
 * Mengambil daftar kategori aktif beserta jumlah transaksi yang terkait.
 * @param {'expense'|'income'|null} [type=null] - Filter tipe kategori (opsional)
 * @returns {Promise<Array<{ id: string, name: string, type: string, transaction_count: number }>>}
 */
export const getCategoriesWithCount = async (type = null) => {
  const db = await getDatabase();
  const typeFilter = type ? `AND c.type = '${type}'` : '';
  const rows = await db.getAllAsync(`
    SELECT 
      c.id,
      c.name,
      c.type,
      c.created_at,
      COUNT(t.id) AS transaction_count
    FROM categories c
    LEFT JOIN transactions t ON c.id = t.category_id
    WHERE c.is_active = 1 ${typeFilter}
    GROUP BY c.id, c.name, c.type, c.created_at
    ORDER BY c.created_at ASC;
  `);

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    type: r.type,
    created_at: r.created_at,
    transaction_count: Number(r.transaction_count) || 0,
  }));
};

/**
 * Menambahkan kategori baru ke dalam database SQLite.
 * Jika kategori dengan nama dan tipe yang sama pernah di-soft-delete (is_active = 0),
 * kategori tersebut akan diaktifkan kembali (is_active = 1).
 *
 * @param {string} name - Nama kategori baru
 * @param {'expense'|'income'} [type='expense'] - Tipe kategori
 * @returns {Promise<Object>} Data kategori yang baru dibuat/diaktifkan
 */
export const insertCategory = async (name, type = 'expense') => {
  const db = await getDatabase();
  const cleanName = name ? name.trim() : '';
  if (!cleanName) {
    throw new Error('Nama kategori tidak boleh kosong.');
  }

  const normalizedType = type === 'income' ? 'income' : 'expense';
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
    // Jika pernah di-soft-delete, aktifkan kembali
    categoryId = existingCategory.id;
    await db.execAsync(
      `UPDATE categories SET is_active = 1, created_at = '${now}' WHERE id = '${categoryId}';`
    );
  } else {
    categoryId = generateUUID();
    await db.execAsync(
      `INSERT INTO categories (id, name, type, is_active, created_at) VALUES ('${categoryId}', '${escapedName}', '${normalizedType}', 1, '${now}');`
    );
  }

  return {
    id: categoryId,
    name: cleanName,
    type: normalizedType,
    is_active: 1,
    created_at: now,
  };
};

/**
 * Memperbarui nama dan/atau tipe kategori.
 * Memastikan tidak ada duplikasi nama kategori aktif pada tipe yang sama.
 *
 * @param {string} id - ID kategori yang akan diubah
 * @param {string} newName - Nama baru kategori
 * @param {'expense'|'income'|null} [newType=null] - Tipe baru kategori (opsional)
 * @returns {Promise<Object>}
 */
export const updateCategory = async (id, newName, newType = null) => {
  const db = await getDatabase();
  const cleanName = newName ? newName.trim() : '';
  if (!cleanName) {
    throw new Error('Nama kategori tidak boleh kosong.');
  }

  const escapedName = cleanName.replace(/'/g, "''");

  // 1. Cek data kategori saat ini
  const currentCategory = await db.getFirstAsync(
    'SELECT id, name, type FROM categories WHERE id = ?;',
    [id]
  );
  if (!currentCategory) {
    throw new Error('Kategori tidak ditemukan.');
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

  await db.execAsync(
    `UPDATE categories SET name = '${escapedName}', type = '${targetType}' WHERE id = '${id}';`
  );

  return {
    id,
    name: cleanName,
    type: targetType,
  };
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

