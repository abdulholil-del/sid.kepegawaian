# SID Kepegawaian

Sistem Informasi Manajemen Kepegawaian Sekolah (Web SPA — React, TypeScript, Vite, Tailwind CSS) dengan kontrol akses berbasis peran (**Super Admin**, **Admin TU**, dan **Pegawai / User**).

## Fitur Utama & Pemisahan Peran

| Peran | Akun Demo (Password: `123`) | Hak Akses |
| :--- | :--- | :--- |
| **Super Admin** | `superadmin` | Akses penuh seluruh modul, pengaturan sekolah & geofence, manajemen akun/peran/status, reset password, backup JSON, dan audit log |
| **Admin TU** | `admin.tu` | Kelola data induk guru & tendik (CRUD, impor/ekspor CSV, cetak kartu A4), verifikasi dokumen & usulan ubah data, persetujuan cuti, DUK/KGB/Pangkat, mutasi & pensiun, penilaian kinerja & kebutuhan guru, penerbitan SK/surat ber-QR, dan laporan F4 |
| **Pegawai (User)** | `197405121999032003` | Dashboard layanan mandiri, profil & kartu digital pribadi, ajukan perubahan data, unggah dokumen pribadi, presensi geofence pribadi, pengajuan cuti BKN pribadi & cetak surat izin cuti, peringkat DUK & KGB pribadi, nilai kinerja pribadi, arsip surat pribadi, serta pesan/pengumuman terkait |

## Pengembangan Lokal

```bash
npm install
npm run dev
```

Build produksi (typecheck + bundle):

```bash
npm run build
```

## Deploy ke GitHub Pages

Repositori sudah dilengkapi workflow [deploy.yml](.github/workflows/deploy.yml) yang otomatis membangun aplikasi (`npm ci && npm run build`) dan men-deploy folder `dist` ke GitHub Pages saat ada push ke branch `main`.

1. Pastikan di GitHub repository **Settings → Pages → Build and deployment → Source** dipilih **GitHub Actions**.
2. Commit dan push perubahan ke branch `main`.
