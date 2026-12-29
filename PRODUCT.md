# Product

## Platform

adaptive

## Users
Semua pengguna pribadi di Indonesia yang mengelola keuangan harian lintas beberapa dompet (uang tunai/Cash, rekening bank, dan e-wallet) secara mandiri dan offline. Pengguna ingin mencatat pemasukan, pengeluaran, dan transfer dengan cepat setiap hari, memantau sisa saldo per dompet secara akurat, serta menjaga pengeluaran sesuai siklus keuangan masing-masing.

## Product Purpose
MonGet adalah aplikasi pencatatan keuangan pribadi dan budgeting berbasis mobile yang membantu pengguna mengetahui posisi uang tersedia secara real-time, mengontrol batas pengeluaran per kategori dalam siklus bulanan, melacak target tabungan (Goals), dan mengekspor laporan mutasi tanpa bergantung pada koneksi internet. Keberhasilan berarti pengguna dapat mencatat transaksi dalam hitungan detik tanpa gesekan, tidak kaget di akhir periode, dan memiliki data keuangan yang privat serta selalu tersedia.

## Positioning
- **100% Offline-first (SQLite lokal):** Seluruh data tersimpan privat di perangkat dan seluruh fitur inti (catat transaksi, dompet, budget, analitik, goals, ekspor laporan) tetap berjalan penuh tanpa internet.
- **Siklus bulanan fleksibel (tanggal 1–31) + batas aman harian otomatis:** Periode budget, arus kas, riwayat, dan analitik mengikuti tanggal mulai pilihan pengguna (bukan terpaku tanggal 1 kalender), lengkap dengan perhitungan batas aman harian yang disesuaikan otomatis untuk bulan pendek.
- **Pencatatan tanpa gesekan & ekspor siap pakai:** Input nominal langsung lewat numpad kustom + chip cepat tanpa popup wajib saat onboarding, serta ekspor laporan mutasi ke CSV dan PDF langsung dari perangkat.

## Operating Context
- Digunakan sehari-hari pada ponsel Android dan iOS (dengan pratinjau web saat pengembangan), sering kali dalam kondisi bergerak atau malam hari (mendukung pengingat harian lokal sesuai jam perangkat dan mode terang/gelap/sistem).
- Mata uang utama Indonesian Rupiah (`IDR` / `Rp`) dengan bahasa antarmuka Bahasa Indonesia.
- Pengguna dapat menyembunyikan nominal saldo di tempat umum (sensor saldo manual maupun otomatis saat aplikasi dibuka).

## Capabilities and Constraints
- **Fitur aktif:** Beranda ringkasan saldo & arus kas periode, manajemen multi-dompet (tambah, ubah saldo dengan penyesuaian otomatis, hapus dengan opsi transfer/penutupan), pencatatan Pengeluaran/Pemasukan/Transfer via numpad dengan pemilih tanggal, Kategori & Budget bulanan dengan batas aman harian, Riwayat tervirtualisasi (default siklus berjalan) dengan pencarian & filter lanjutan, Analitik pengeluaran per kategori, Target tabungan (Goals) dengan opsi memotong dompet atau catat manual, Notifikasi in-app, Pengingat Harian lokal (`expo-notifications`), Ekspor laporan (`.CSV` dan `.PDF`), serta pengaturan Siklus Bulanan & Tema Tampilan (`Sistem`/`Terang`/`Gelap`) persisten di SQLite.
- **Kendala teknis:** Dibangun dengan Expo SDK 57 / React Native / Expo Router (`src/app/`), SQLite lokal (`expo-sqlite`), dan state global Zustand. Folder native (`ios/`, `android/`) dikelola lewat Continuous Native Generation (`app.json` + EAS).
- **Keputusan terbuka / belum diputuskan:** Integrasi backend sinkronisasi cloud (Google + server backend), email dukungan resmi (saat ini dummy `support@monget.app`), serta detail paket/monetisasi `PRO`.

## Brand Commitments
- **Nama produk:** MonGet
- **Jargon resmi:** *"Aman Sampai Akhir Bulan, Tenang Buat Masa Depan"*
- **Bahasa & nada suara:** Bahasa Indonesia yang santai, jelas, menenangkan, dan ramah pengguna awam (menghindari jargon teknis seperti *soft delete* di UI).
- **Aset merek:** Logo resmi MonGet (`src/components/common/branding/MonGetLogoFull.jsx`, `MonGetLogoIcon.jsx`, `MonGetLogoText.jsx`) harus selalu mempertahankan warna merek aslinya tanpa modifikasi kontras internal.

## Evidence on Hand
- Kode sumber aplikasi Expo/React Native lengkap di `src/` beserta dokumentasi sistem desain di `DESIGN.md` dan aset branding di `src/components/common/branding/`.
- Belum ada testimoni pengguna publik, studi kasus, angka pengguna aktif, maupun harga paket resmi — jangan pernah mengarang klaim tersebut.

## Product Principles
1. **Offline-first & privat secara default:** Data lokal di perangkat adalah sumber kebenaran utama; login atau koneksi internet tidak boleh menghalangi pencatatan harian.
2. **Cepat tanpa gesekan:** Alur paling sering (mencatat transaksi) harus bisa diselesaikan dalam beberapa ketukan tanpa popup memblokir atau setup wajib di awal.
3. **Satu jendela waktu yang konsisten:** Perubahan tanggal Siklus Bulanan langsung menyelaraskan Beranda, Detail Budget, Riwayat, Analitik, dan Ekspor secara retroaktif tanpa menghapus atau menduplikasi data transaksi.
4. **Transparan terhadap saldo:** Setiap penyesuaian saldo dompet, penutupan dompet bersaldo, dan alokasi dana goal yang memotong dompet selalu tercatat jelas di riwayat.

## Accessibility & Inclusion
- Mendukung teks minimal `11px` di seluruh layar, kontras teks yang terbaca baik di mode terang maupun gelap, label/role/state aksesibilitas pada kontrol interaktif, preferensi *Reduce Motion* pada transisi modal & animasi, serta tata letak adaptif untuk layar ponsel hingga tablet.
