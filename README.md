# SIS-DAYA SUSILA — Starter Project

Starter aplikasi Sistem Informasi SD Daya Susila:
- Frontend statis: GitHub Pages
- Backend/API: Google Apps Script
- Database: Google Sheets

## Struktur folder

```text
sis-dayasusila/
├── index.html
├── assets/
│   ├── style.css
│   ├── app.js
│   └── config.js
├── backend/
│   └── Code.gs
└── README.md
```

## A. Siapkan Google Sheets
1. Buat satu Google Spreadsheet bernama `DATABASE SIS DAYA SUSILA`.
2. Salin ID spreadsheet dari URL: bagian di antara `/d/` dan `/edit`.
3. Buka Extensions > Apps Script.
4. Salin isi `backend/Code.gs` ke file `Code.gs`.
5. Ganti `ISI_ID_GOOGLE_SHEETS_DI_SINI` pada `CONFIG.SPREADSHEET_ID` dengan ID spreadsheet.
6. Simpan, pilih fungsi `setupDatabase`, lalu klik Run dan berikan izin yang diminta.
7. Setelah semua sheet dibuat, jalankan `createInitialAdmin` satu kali. Akun awal: `admin`, password sementara `GANTI-SEGERA-2026`. Segera ganti password sementara sebelum penggunaan nyata. Jangan membagikan spreadsheet kepada publik.

## B. Deploy Apps Script
1. Klik Deploy > New deployment.
2. Pilih jenis Web app.
3. Execute as: Me.
4. Who has access: pilih opsi yang paling terbatas dan sesuai kebijakan akun sekolah. Untuk uji coba, ikuti kebijakan Google Workspace/akun yang digunakan.
5. Deploy dan salin URL Web app yang berakhiran `/exec`.
6. Catat URL tersebut. Uji endpoint dengan membuka URL di browser; respons harus menyatakan backend aktif.

## C. Hubungkan frontend
1. Buka `assets/config.js`.
2. Isi `API_URL` dengan URL Web app `/exec`.
3. Simpan perubahan dan unggah seluruh isi folder ke repository GitHub.
4. Aktifkan GitHub Pages dari Settings > Pages > Deploy from a branch > main > /(root).
5. Buka URL GitHub Pages.

## D. Penting tentang keamanan dan koneksi
- Starter ini belum layak dipakai untuk data pribadi siswa sungguhan sebelum audit keamanan dan pengujian.
- Apps Script Web App dan GitHub Pages berada pada origin berbeda. Browser dapat menerapkan pembatasan CORS/redirect pada respons Apps Script. Uji login dari URL GitHub Pages; bila diblokir, kita perlu menyesuaikan pola API atau menempatkan frontend melalui Apps Script HTML Service. Jangan menaruh password atau token rahasia di kode frontend.
- Password disimpan sebagai SHA-256 untuk starter. Untuk produksi, gunakan mekanisme autentikasi yang lebih kuat, salt per pengguna, pembatasan percobaan login, rotasi sesi, dan pengelolaan rahasia.
- CacheService dipakai sebagai sesi prototipe; sesi dapat hilang saat cache dibersihkan. Tahap produksi perlu penyimpanan sesi yang lebih andal.
- Jangan gunakan data siswa asli saat uji coba. Gunakan data dummy.
- Terapkan pembatasan akses spreadsheet hanya kepada petugas yang berwenang dan lakukan pencadangan berkala.

## E. Tahapan pengembangan berikutnya
1. Perbaikan autentikasi dan uji koneksi API.
2. Manajemen pengguna, role, dan reset password.
3. CRUD data siswa, guru, dan kelas.
4. Presensi dan rekap.
5. Akademik, asesmen, dan rapor.
6. PPDB, keuangan, inventaris, laporan.
