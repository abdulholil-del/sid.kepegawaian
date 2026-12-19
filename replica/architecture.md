# Architecture: sid.kepegawaian (Web PWA)

## 1. Stack

| layer | choice | why |
| --- | --- | --- |
| web app | Vite + React + TypeScript | SPA cepat, mudah di-deploy ke GitHub Pages / Vercel, type-safe |
| styling | Tailwind CSS + CSS Variables (`tokens.css`) | Konsisten dengan token desain, utility-first, dukungan `@media print` untuk F4/A4 |
| icons | Lucide React (MIT) | Ikon garis bersih, ringan, open-source |
| fonts | Poppins + Inter (Google Fonts) | Tipografi modern & angka tabular (`tabular-nums`) untuk NIP/waktu |
| state & persistence | React Context + LocalStorage reactive store + Seed Data | Berjalan instan tanpa setup backend, mendukung multi-peran & persistensi lokal |
| database blueprint | PostgreSQL schema (`replica/schema.sql`) | Skema relasional siap migrasi ke Supabase / Postgres kapan saja |
| export & print | Native CSV/Excel BOM exporter + Browser Print API (`@page` F4/A4) + SVG QR | Zero-dependency berat, hasil cetak resmi akurat |

## 2. Role-Based Access Control (RBAC)

- **Super Admin**: Akses penuh ke seluruh modul, manajemen akun & reset password semua user, pengaturan sistem, audit log, dan backup/restore JSON.
- **Admin (Operator TU/Kepegawaian)**: Kelola data induk pegawai, verifikasi dokumen & perubahan data, persetujuan cuti/izin, DUK/KGB/Pangkat/Pensiun, rekap presensi, surat/SK, laporan.
- **User (Guru/Tendik)**: Lihat profil & riwayat sendiri, presensi geofence mandiri, unggah dokumen, ajukan perubahan data, ajukan cuti/izin, cetak kartu digital & surat milik sendiri.

## 3. Routes & Flows

| route | screen | flow | access |
| --- | --- | --- | --- |
| `/login` | S01 Layar Login | F01 | Public |
| `/dashboard` | S02/S03/S04 Dashboard | F01, F04 | All authenticated |
| `/pegawai` | S05 Data Guru & Tendik | F02, F03 | Admin, Super Admin |
| `/pegawai/:id` | S08 Detail Profil Pegawai | F02, F03 | Admin, Super Admin, Self |
| `/dokumen` | S11 Dokumen & Arsip Digital | F03 | All (filtered for User) |
| `/presensi` | S12 Rekap Presensi GPS | F04 | All (self vs all) |
| `/jadwal` | S13 Jadwal & Kalender Kerja | F04 | All (edit: Admin+) |
| `/layanan/cuti` | S14 Cuti, Izin & Dinas Luar | F05 | All (approve: Admin+) |
| `/karier/duk-kgb` | S09 DUK, KGB & Pangkat | F06 | All (process: Admin+) |
| `/karier/mutasi-pensiun` | S15 Mutasi & Pensiun | F06 | Admin, Super Admin |
| `/kinerja` | S16 Penilaian Kinerja & Diklat | - | All (grade: Admin+) |
| `/laporan` | S17/S18 Laporan & Kebutuhan Guru | F06 | Admin, Super Admin |
| `/surat` | S19 Arsip SK & Surat Ber-QR | F05, F06 | All (create: Admin+) |
| `/pesan` | S19 Perpesanan & Pengumuman | - | All |
| `/pengaturan` | S20 Pengaturan & Audit Log | - | Super Admin |
| `/verify/:token` | Verifikasi QR Publik | F05, F06 | Public |

## 4. Parts That Bite

- **Zona waktu**: Semua tanggal disimpan ISO `YYYY-MM-DD` (WIB / `Asia/Jakarta`).
- **Perhitungan hari kerja cuti**: Mengecualikan Sabtu/Minggu dan daftar `HariLibur` sekolah; mencegah tanggal tumpang tindih.
- **Perhitungan DUK, KGB & BUP**: DUK diurutkan berdasarkan golongan (IV/e → I/a), TMT pangkat, masa kerja, dan usia; KGB otomatis +2 tahun dari TMT KGB terakhir; Pensiun otomatis BUP (60 tahun untuk Guru, 58 tahun untuk Tendik).
- **Geofence & Anti-Error**: Jika browser menolak GPS atau berjalan di desktop, sediakan mode simulasi koordinat kampus untuk demo/pengujian yang transparan.
- **Print F4 & Kartu CR-80**: CSS `@media print` terisolasi agar sidebar/header tersembunyi saat mencetak dokumen resmi atau kartu pegawai.
