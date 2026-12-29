import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { getTransactionsForExport } from '../database';

/**
 * Utilitas untuk mengekspor data transaksi ke file CSV dan membagikannya via sistem dialog perangkat.
 * Mendukung mobile (iOS, Android) via expo-file-system & expo-sharing,
 * serta web browser via Blob download fallback.
 *
 * @param {string} [yearMonth='all'] - Format 'YYYY-MM' atau 'all'
 * @param {string} [periodLabel='Semua Periode'] - Label periode untuk dialog sharing
 * @returns {Promise<{success: boolean, message?: string, count?: number}>}
 */
export const exportTransactionsToCSV = async (
  yearMonth = 'all',
  periodLabel = 'Semua Periode'
) => {
  try {
    // 1. Ambil data dari SQLite
    const rows = await getTransactionsForExport(yearMonth);

    if (!rows || rows.length === 0) {
      return {
        success: false,
        message: 'Tidak ada transaksi pada periode ini untuk diekspor.',
      };
    }

    // 2. Susun format header & baris CSV
    const csvHeader = 'Tanggal,Tipe,Nominal (Rp),Kategori,Sumber Dana / Dompet,Catatan\n';
    const csvRows = rows
      .map((r) => {
        const typeLabel =
          r.type === 'expense'
            ? 'Pengeluaran'
            : r.type === 'income'
            ? 'Pemasukan'
            : 'Transfer';

        let walletDisplay = r.wallet || 'Dompet';
        if (r.type === 'transfer') {
          const fromW = r.wallet || 'Dompet Asal';
          const toW = r.to_wallet || 'Dompet Tujuan';
          walletDisplay = `${fromW} ➔ ${toW}`;
        }

        const cleanNotes = `"${(r.note || '').replace(/"/g, '""')}"`;
        const cleanCat = `"${(r.category || 'Umum').replace(/"/g, '""')}"`;
        const cleanWallet = `"${walletDisplay.replace(/"/g, '""')}"`;

        return `${r.date},${typeLabel},${r.amount},${cleanCat},${cleanWallet},${cleanNotes}`;
      })
      .join('\n');

    const csvString = csvHeader + csvRows;
    const safePeriodStr = (yearMonth === 'all' ? 'Semua_Periode' : yearMonth).replace(
      /[^a-zA-Z0-9_-]/g,
      '_'
    );
    const fileName = `MonGet_Laporan_${safePeriodStr}.csv`;

    // 3. Fallback Web Browser
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && typeof document !== 'undefined') {
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        return { success: true, count: rows.length };
      }
    }

    // 4. Native Mobile (iOS / Android)
    const fileUri = `${FileSystem.documentDirectory}${fileName}`;
    await FileSystem.writeAsStringAsync(fileUri, csvString, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/csv',
        dialogTitle: `Ekspor Laporan MonGet - ${periodLabel}`,
        UTI: 'public.comma-separated-values-text',
      });
      return { success: true, count: rows.length };
    } else {
      return {
        success: false,
        message: 'Fitur berbagi file tidak didukung pada perangkat ini.',
      };
    }
  } catch (err) {
    console.error('[Export CSV Error]', err);
    return {
      success: false,
      message: err.message || 'Terjadi kesalahan saat mengekspor data.',
    };
  }
};

export default exportTransactionsToCSV;
