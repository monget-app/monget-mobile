import * as Print from 'expo-print';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { getTransactionsForExport } from '../database';
import { colors } from '../theme/colors';

// Helper format Rupiah
const formatRp = (num) => 'Rp ' + Number(num || 0).toLocaleString('id-ID');

/**
 * Generator Ekspor Laporan Keuangan (CSV & PDF) 100% Offline
 * Mendukung mobile (iOS, Android) via expo-print, expo-file-system, expo-sharing,
 * serta web browser via print dialog dan Blob download.
 *
 * @param {Object} params
 * @param {'csv'|'pdf'} [params.format='csv'] - Format file
 * @param {string} [params.yearMonth='all'] - Format 'YYYY-MM' atau 'all'
 * @param {string|null} [params.startDate=null] - Format 'YYYY-MM-DD'
 * @param {string|null} [params.endDate=null] - Format 'YYYY-MM-DD'
 * @param {string} [params.periodLabel='Semua Riwayat'] - Label periode
 * @returns {Promise<{success: boolean, message?: string, count?: number}>}
 */
export const handleExportReport = async ({
  format = 'csv',
  yearMonth = 'all',
  startDate = null,
  endDate = null,
  periodLabel = 'Semua Riwayat',
}) => {
  try {
    // 1. Query data dari SQLite lokal
    const rows = await getTransactionsForExport(yearMonth, startDate, endDate);

    if (!rows || rows.length === 0) {
      return {
        success: false,
        message: 'Belum ada data transaksi pada periode yang dipilih.',
      };
    }

    // 2. Hitung Ringkasan Total Pemasukan & Pengeluaran
    let totalIncome = 0;
    let totalExpense = 0;
    rows.forEach((r) => {
      const amt = Math.abs(Number(r.amount)) || 0;
      if (r.type === 'income') totalIncome += amt;
      if (r.type === 'expense') totalExpense += amt;
    });
    const netBalance = totalIncome - totalExpense;
    const cleanLabel = (periodLabel || 'Laporan')
      .replace(/\s+/g, '_')
      .replace(/[^a-zA-Z0-9_-]/g, '');

    // ==========================================
    // CABANG A: EKSPOR FORMAT CSV (EXCEL / SPREADSHEET)
    // ==========================================
    if (format === 'csv') {
      const header = 'Tanggal,Waktu,Tipe,Kategori,Sumber Dana / Dompet,Nominal (Rp),Catatan\n';
      const csvBody = rows
        .map((r) => {
          const rawDate = r.date || '';
          const datePart = rawDate.slice(0, 10);
          const timePart = rawDate.length >= 16 ? rawDate.slice(11, 16) : '00:00';
          const tipeLabel =
            r.type === 'income'
              ? 'Pemasukan'
              : r.type === 'expense'
              ? 'Pengeluaran'
              : 'Transfer';

          let walletDisplay = r.wallet_name || r.wallet || 'Dompet';
          if (r.type === 'transfer') {
            const fromW = r.wallet_name || r.wallet || 'Dompet Asal';
            const toW = r.to_wallet_name || r.to_wallet || 'Dompet Tujuan';
            walletDisplay = `${fromW} ➔ ${toW}`;
          }

          const safeNotes = `"${(r.note || r.notes || '').replace(/"/g, '""')}"`;
          const safeCat = `"${(r.category_name || r.category || (r.type === 'transfer' ? 'Transfer Dana' : 'Umum')).replace(/"/g, '""')}"`;
          const safeWallet = `"${walletDisplay.replace(/"/g, '""')}"`;

          return `${datePart},${timePart},${tipeLabel},${safeCat},${safeWallet},${r.amount},${safeNotes}`;
        })
        .join('\n');

      const csvString = header + csvBody;
      const fileName = `Laporan_MonGet_${cleanLabel}.csv`;

      // Fallback untuk Web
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

      // Native Mobile (iOS / Android)
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(fileUri, csvString, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/csv',
          dialogTitle: `Ekspor CSV MonGet - ${periodLabel}`,
          UTI: 'public.comma-separated-values-text',
        });
        return { success: true, count: rows.length };
      } else {
        return {
          success: false,
          message: 'Fitur berbagi file tidak didukung pada perangkat ini.',
        };
      }
    }

    // ==========================================
    // CABANG B: EKSPOR FORMAT PDF RINGKAS
    // ==========================================
    if (format === 'pdf') {
      const tableRowsHtml = rows
        .map((r) => {
          const rawDate = r.date || '';
          let dateStr = rawDate.slice(0, 10);
          try {
            const d = new Date(rawDate);
            if (!isNaN(d.getTime())) {
              dateStr = d.toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              });
            }
          } catch {
            // Gunakan slice
          }

          const isIncome = r.type === 'income';
          const isExpense = r.type === 'expense';
          const isTransfer = r.type === 'transfer';

          const color = isIncome ? colors.primary : isExpense ? '#E11D48' : '#2563EB';
          const prefix = isIncome ? '+' : isExpense ? '-' : '⇄';

          let detailsText = r.category_name || r.category || 'Umum';
          let subText = r.wallet_name || r.wallet || 'Dompet';
          if (isTransfer) {
            detailsText = 'Transfer Dana';
            subText = `${r.wallet_name || r.wallet || 'Asal'} ➔ ${r.to_wallet_name || r.to_wallet || 'Tujuan'}`;
          }

          const noteText = r.note || r.notes;

          return `
            <tr>
              <td>${dateStr}</td>
              <td>
                <div style="font-weight: 600; color: #1E293B;">${noteText || detailsText}</div>
                <div style="color: #64748B; font-size: 11px; margin-top: 2px;">${detailsText} • ${subText}</div>
              </td>
              <td style="text-align: right; font-weight: bold; color: ${color}; white-space: nowrap;">
                ${prefix}${formatRp(r.amount)}
              </td>
            </tr>
          `;
        })
        .join('');

      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8" />
            <title>Laporan Keuangan MonGet - ${periodLabel}</title>
            <style>
              @page { margin: 16mm; size: A4 portrait; }
              * { box-sizing: border-box; }
              body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                color: #0F172A;
                padding: 12px;
                margin: 0;
                line-height: 1.4;
              }
              .header {
                display: flex;
                justify-content: space-between;
                align-items: flex-end;
                border-bottom: 3px solid #006A4E;
                padding-bottom: 14px;
                margin-bottom: 22px;
              }
              .brand {
                font-size: 24px;
                font-weight: 800;
                color: #006A4E;
                letter-spacing: -0.5px;
              }
              .brand-sub {
                font-size: 11px;
                color: #64748B;
                margin-top: 2px;
              }
              .period-badge {
                font-size: 12px;
                font-weight: 600;
                color: #006A4E;
                background: #ECFDF5;
                padding: 6px 12px;
                border-radius: 8px;
                border: 1px solid #A7F3D0;
              }
              .summary-box {
                display: flex;
                gap: 12px;
                margin-bottom: 24px;
              }
              .card {
                flex: 1;
                padding: 14px 16px;
                border-radius: 12px;
                background: #F8FAFC;
                border: 1px solid #E2E8F0;
              }
              .card-label {
                font-size: 11px;
                color: #64748B;
                text-transform: uppercase;
                letter-spacing: 0.5px;
                font-weight: 600;
                margin-bottom: 4px;
              }
              .card-val {
                font-size: 18px;
                font-weight: 800;
              }
              .table-title {
                font-size: 13px;
                font-weight: 700;
                color: #334155;
                text-transform: uppercase;
                letter-spacing: 0.5px;
                margin-bottom: 8px;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                font-size: 12px;
              }
              th {
                text-align: left;
                padding: 10px 12px;
                background: #F1F5F9;
                color: #475569;
                font-size: 11px;
                text-transform: uppercase;
                letter-spacing: 0.5px;
                border-bottom: 1px solid #CBD5E1;
              }
              td {
                padding: 10px 12px;
                border-bottom: 1px solid #F1F5F9;
                vertical-align: middle;
              }
              tr:nth-child(even) td {
                background: #FAFAFA;
              }
              .footer {
                margin-top: 28px;
                padding-top: 12px;
                border-top: 1px solid #E2E8F0;
                display: flex;
                justify-content: space-between;
                font-size: 10.5px;
                color: #94A3B8;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <div>
                <div class="brand">MonGet</div>
                <div class="brand-sub">Catat Sat-set, Dompet Selamet • Laporan Keuangan</div>
              </div>
              <div class="period-badge">
                ${periodLabel}
              </div>
            </div>

            <div class="summary-box">
              <div class="card">
                <div class="card-label">Total Pemasukan</div>
                <div class="card-val" style="color: #059669;">+${formatRp(totalIncome)}</div>
              </div>
              <div class="card">
                <div class="card-label">Total Pengeluaran</div>
                <div class="card-val" style="color: #E11D48;">-${formatRp(totalExpense)}</div>
              </div>
              <div class="card">
                <div class="card-label">Arus Kas Bersih</div>
                <div class="card-val" style="color: ${netBalance >= 0 ? colors.brand : '#E11D48'};">
                  ${netBalance >= 0 ? '+' : ''}${formatRp(netBalance)}
                </div>
              </div>
            </div>

            <div class="table-title">Daftar Mutasi Transaksi (${rows.length} Catatan)</div>
            <table>
              <thead>
                <tr>
                  <th style="width: 20%;">Tanggal</th>
                  <th style="width: 52%;">Rincian & Kategori</th>
                  <th style="width: 28%; text-align: right;">Nominal</th>
                </tr>
              </thead>
              <tbody>
                ${tableRowsHtml}
              </tbody>
            </table>

            <div class="footer">
              <div>Dicetak otomatis dari Aplikasi MonGet</div>
              <div>Tanggal Pembuatan: ${new Date().toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}</div>
            </div>
          </body>
        </html>
      `;

      // Web Browser print dialog
      if (Platform.OS === 'web') {
        await Print.printAsync({ html: htmlContent });
        return { success: true, count: rows.length };
      }

      // Native Mobile (iOS / Android)
      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      const newPdfUri = `${FileSystem.documentDirectory}Laporan_MonGet_${cleanLabel}.pdf`;
      await FileSystem.moveAsync({ from: uri, to: newPdfUri });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(newPdfUri, {
          mimeType: 'application/pdf',
          dialogTitle: `Ekspor PDF MonGet - ${periodLabel}`,
          UTI: 'com.adobe.pdf',
        });
        return { success: true, count: rows.length };
      } else {
        return {
          success: false,
          message: 'Fitur berbagi file tidak didukung pada perangkat ini.',
        };
      }
    }

    return { success: false, message: 'Format laporan tidak valid.' };
  } catch (error) {
    console.error('[Export Report Error]', error);
    return {
      success: false,
      message: error?.message || 'Terjadi kesalahan saat menyusun file laporan.',
    };
  }
};

export default handleExportReport;
