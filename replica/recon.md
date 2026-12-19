# Recon map: sid.kepegawaian (Web PWA)

Scope: Full core SIM Kepegawaian Sekolah slice — Autentikasi & RBAC (Super Admin, Admin, User), Dashboard per peran, Data Induk Guru & Tendik (CRUD, filter, impor/ekspor, kartu digital ber-QR), Profil Detail Pegawai, Riwayat Kepangkatan/KGB/DUK, Dokumen & Arsip Digital, Presensi Geofence & Disiplin, Cuti/Izin/Dinas Luar, Mutasi & Pensiun, Penilaian Kinerja (SKP/PKG) & Analisis Kebutuhan Guru (M13), Surat/SK Ber-QR & Laporan Resmi.
For: Aplikasi `sid.kepegawaian` (Sistem Informasi Kepegawaian Sekolah)
Date: 2026-12-17

## Sources

| # | source | URL / path | notes |
| --- | --- | --- | --- |
| 1 | Target reference link | `https://abdulholil-del.github.io/SIM-Kepegawaian/` | User-requested target app |
| 2 | PRD Final | `stitch_design_reference_hub/prd_final_sim_kepegawaian_sekolah.md` | 26 functional modules (M01–M27), 3 roles, 45-sheet data model |
| 3 | Design System | `stitch_design_reference_hub/sim_kepegawaian_smkn_3_tangerang/DESIGN.md` | Colors, typography (Poppins/Inter), spacing, elevation, components |
| 4 | Reference Screenshots | `replica/screens/*.png` | 20 visual reference screens (Login, Dashboard, Pegawai, Presensi, DUK, KGB, Mutasi/Pensiun, Cetak Kartu/F4) |

## Core loop

Admin dan pegawai mengelola seluruh siklus administrasi kepegawaian sekolah secara digital: pegawai melakukan presensi geofence & pengajuan mandiri (cuti, perubahan data, unggah dokumen), sementara Admin/Super Admin memverifikasi berkas, menyetujui pengajuan, memantau jatuh tempo KGB/pangkat/pensiun, dan menerbitkan SK/laporan resmi ber-QR.

## Screens

| ID | screen | route / how to reach | purpose | key components | states seen |
| --- | --- | --- | --- | --- | --- |
| S01 | Layar Login | `/login` | Autentikasi NIP/NUPTK/Username + role switcher (Pegawai / Admin) | Split hero (fitur cards), role tabs, input NIP/password, info pegawai baru | default, error, loading |
| S02 | Dashboard Utama Admin | `/dashboard` | Ringkasan eksekutif kepegawaian, tren kehadiran, jatuh tempo KGB/pangkat, antrean verifikasi | Welcome banner (tanggal Masehi & Hijriah), 4 KPI cards, charts, daftar jatuh tempo, antrean persetujuan | filled, loading, empty |
| S03 | Dashboard Utama Super Admin | `/dashboard` (role: super_admin) | Monitoring sistem, audit log ringkas, kualitas data, kontrol akun & pengaturan | Welcome banner, KPI cards, chart statistik, panel audit & status sistem | filled |
| S04 | Dashboard User (Pegawai) | `/dashboard` (role: user) | Layanan mandiri pegawai: presensi hari ini, sisa cuti, pengumuman, tugas menunggu | Kartu presensi cepat, saldo cuti, pengumuman, kelengkapan data diri | filled, already clocked-in |
| S05 | Data Guru & Tendik | `/pegawai` | Daftar nominatif pegawai dengan filter bertingkat, impor/ekspor, pratinjau kartu & validasi berkas | Filter bar, 4 KPI ringkas, tabel nominatif paginated, aksi massal, pratinjau kartu & antrean verifikasi | filled, filtered, empty |
| S06 | Modal Tambah / Edit Pegawai | Modal dari S05 | Input/edit data induk pegawai standar BKN/Dapodik | Multi-section form (Identitas, Kepegawaian, Kontak/Rekening), validasi NIP 18 digit & NIK 16 digit | default, validation error, saving |
| S07 | Modal Pratinjau Lengkap & Kartu Pegawai | Modal dari S05 | Pratinjau data pegawai sebelum simpan/cetak + sukses simpan & cetak kartu digital | Summary card, kartu pegawai digital ber-QR HMAC, tombol Cetak CR-80 / A4 | filled, success |
| S08 | Detail Profil Pegawai | `/pegawai/:id` | Profil lengkap pegawai bertab + kartu digital + kelengkapan dokumen + pengingat karier | Hero banner profil, 5+ tabs (Identitas, Kepegawaian, Pangkat & KGB, Pendidikan, Dokumen), sidebar kartu & pengingat | filled |
| S09 | Riwayat Kepangkatan, DUK & Formasi KGB | `/karier/duk-kgb` | Daftar Urut Kepangkatan (DUK) otomatis, jadwal jatuh tempo KGB 2 tahun & pangkat 4 tahun | Tabel DUK terurut golongan/TMT, tab KGB & Pangkat, tombol proses SK & pratinjau F4 | filled, filtered |
| S10 | Riwayat Kepangkatan & KGB Personal | `/pegawai/:id?tab=karier` | Lini masa pangkat, KGB, dan mutasi milik satu pegawai | Timeline vertikal, detail SK, status jatuh tempo berikutnya | filled |
| S11 | Dokumen & Arsip Digital | `/dokumen` | Repositori SK/ijazah/sertifikat dengan alur verifikasi Admin & peringatan kedaluwarsa | Filter jenis/status, tabel dokumen, modal verifikasi (terverifikasi/ditolak + catatan) | filled, pending, verified, rejected |
| S12 | Rekap Presensi GPS & Jam Kerja | `/presensi` | Monitoring kehadiran real-time, radar geofence 50m, durasi efektif, peringatan akumulasi terlambat | 6 KPI presensi, filter unit/status/tanggal, tabel log masuk/pulang, radar geofence & grafik kepatuhan | filled, out-of-radius, mobile clock-in |
| S13 | Jadwal & Kalender Kerja | `/jadwal` | Pengaturan jam kerja, hari libur nasional/sekolah, jadwal periode khusus | Kalender bulanan, daftar hari libur, form jam kerja per kelompok | filled |
| S14 | Pengajuan Cuti, Izin & Dinas Luar | `/layanan/cuti` | Pengajuan mandiri cuti BKN (tahunan, besar, sakit, melahirkan, dll.) & antrean persetujuan Admin | Indikator kuota cuti, form pengajuan + hitung hari kerja efektif, tabel status, tombol Setujui/Tolak | filled, quota-exceeded, approved |
| S15 | Usulan Mutasi & Administrasi Pensiun | `/karier/mutasi-pensiun` | Pemantauan BUP pensiun, checklist berkas usulan pensiun & mutasi masuk/keluar | Daftar calon pensiun, checklist berkas, form usulan mutasi | filled |
| S16 | Penilaian Kinerja (SKP & PKG) & Kompetensi | `/kinerja` | Input/rekap nilai SKP, PKG, diklat/sertifikasi, dan bobot disiplin vs kinerja | Tabel penilaian, predikat, rekap jam pelatihan | filled |
| S17 | Analisis Kebutuhan Guru (M13) | `/laporan/kebutuhan-guru` | Perhitungan kebutuhan guru vs guru tersedia per mapel/jurusan berdasarkan rombel & JP | Tabel mapel/jurusan, indikator kelebihan/kekurangan (+/-), grafik perbandingan, ekspor | filled |
| S18 | Rekapitulasi Laporan & Cetak Resmi (F4 / A4) | `/laporan` | Pusat laporan (Nominatif, DUK, Presensi, Disiplin, Cuti, KGB) + pratinjau cetak F4/A4 ber-QR | Pemilih jenis laporan, pratinjau dokumen berkop sekolah + QR verifikasi, ekspor Excel/PDF | preview, print-ready |
| S19 | Arsip SK, Surat Ber-QR & Perpesanan | `/surat` & `/pesan` | Penomoran surat otomatis, template SK, verifikasi QR publik, serta pengumuman/pesan internal | Generator nomor surat, daftar arsip SK, kotak masuk pesan & pengumuman | filled |
| S20 | Pengaturan Sistem & Manajemen Akun | `/pengaturan` | Konfigurasi identitas sekolah, penandatangan, geofence, kuota cuti, akun & audit log (Super Admin) | Tab pengaturan terstruktur, manajemen user/reset password, audit log | filled |

## Flows

```
F01 Autentikasi & Masuk ke Workspace
    S01 (pilih role tab, isi NIP/Username & password) -> S02/S03/S04 (Dashboard sesuai peran)
    happy path clicks: 3
    edge: password salah (peringatan), akun terkunci setelah 5x gagal, wajib ganti password login pertama

F02 Tambah Pegawai Baru & Cetak Kartu Digital
    S05 (klik + Tambah Pegawai) -> S06 (isi form & validasi NIP/NIK) -> S07 (Pratinjau & Simpan -> Sukses & Kartu Digital QR)
    happy path clicks: 5
    edge: NIP/NIK duplikat atau panjang salah, foto terlalu besar, batal sebelum simpan

F03 Verifikasi Dokumen & Perubahan Data
    S08/S11 (User unggah dokumen / ajukan ubah data) -> S05/S11 (Admin buka antrean verifikasi -> Setujui / Tolak + catatan)
    happy path clicks: 3
    edge: berkas ditolak wajib isi catatan, dokumen mendekati tanggal kedaluwarsa

F04 Presensi Geofence Harian (User) & Monitoring (Admin)
    S04/S12 (klik Presensi Masuk -> cek koordinat GPS & radius geofence -> konfirmasi) -> S12 (tampil di Log Kehadiran)
    happy path clicks: 2
    edge: di luar radius sekolah, hari libur / sedang cuti (tombol nonaktif), terlambat (hitung menit terlambat)

F05 Pengajuan & Persetujuan Cuti BKN
    S14 (User pilih jenis cuti, tanggal -> hitung hari kerja efektif & cek kuota -> Ajukan) -> S14 (Admin Setujui -> Surat Cuti QR & presensi otomatis berstatus cuti)
    happy path clicks: 4
    edge: saldo cuti tidak cukup, tanggal tumpang tindih dengan pengajuan lain, hari libur tidak dihitung

F06 Monitoring DUK, KGB & Cetak Laporan Resmi F4
    S09 (filter/urut DUK & cek jatuh tempo KGB) -> S18 (Pratinjau dokumen resmi kop sekolah + QR -> Cetak / Ekspor Excel)
    happy path clicks: 3
    edge: tidak ada pegawai jatuh tempo pada periode dipilih
```

## Components

| component | variants | states | used on |
| --- | --- | --- | --- |
| SidebarShell | dark navy + geometric filigree, mobile drawer + bottom nav | expanded, collapsed/mobile | S02–S20 |
| TopHeaderBar | search global, status API badge, quick action, notifications, profile menu | default, notification open | S02–S20 |
| WelcomeBanner | gradient `#083A75`→`#0B4F9E`, Gregorian + Hijri date pill, action buttons | default | S02–S05, S09, S12 |
| MetricCard | white 12px card, icon badge (blue/green/gold/red), stat-display, trend pill | default, loading | S02–S05, S12 |
| DataTable | sortable, filterable, paginated, row selection, sticky header | filled, empty, loading | S05, S09, S11, S12, S14–S19 |
| StatusBadge | pill (hadir/green, pending/gold, ditolak/red, dinas/blue) | static | all |
| Button | primary (`#0B4F9E`), secondary (`#1E9E5A`), accent (`#F2B705`), outline, danger | default, hover, active, disabled | all |
| ModalDialog | centered overlay, scrollable body, footer actions | open, closed, submitting | S06, S07, S11, S14, S18 |
| DigitalIdCard | CR-80 card front/back, photo, NIP, HMAC QR code | preview, print A4 (4-up) | S07, S08 |
| GeofenceRadar | circular radar ring, coordinate readout, in-radius / out-of-radius pill | valid, invalid, checking | S12, S04 |
| PrintPreviewSheet | F4/A4 paper frame, school kop, official table, signature block, QR code | preview, print | S09, S17, S18 |

## Inferred data model

```
User        id, username, password_hash, role (super_admin|admin|user), pegawai_id, status, last_login
            evidence: PRD 5.3, S01
            confidence: high

Pegawai     id, nip, nuptk, nik, nama, gelar_depan, gelar_belakang, tempat_lahir, tanggal_lahir,
            jenis_kelamin, agama, status_perkawinan, status_kepegawaian, jenis_ptk, jabatan,
            golongan_ruang, tmt_cpns, tmt_pns, tmt_pangkat, tmt_kgb_terakhir, mapel_utama,
            unit_kerja, beban_mengajar_jp, alamat, no_hp, email, no_rekening, bank, npwp,
            no_karpeg, status_aktif, tanggal_pensiun, kelengkapan_skor
            evidence: PRD 5.3, S05, S06, S08
            confidence: high

Dokumen     id, pegawai_id, jenis_dokumen, nomor_dokumen, tanggal_dokumen, tanggal_kedaluwarsa,
            file_name, status_verifikasi (menunggu|terverifikasi|ditolak), catatan_verifikator
            evidence: PRD 5.3, S05, S08, S11
            confidence: high

Presensi    id, pegawai_id, tanggal, jam_masuk, jam_pulang, lat_masuk, lng_masuk, jarak_meter,
            status (hadir|terlambat|izin|sakit|cuti|dinas_luar|tanpa_keterangan|libur),
            menit_terlambat, durasi_menit, keterangan
            evidence: PRD 5.3, S12
            confidence: high

Cuti        id, pegawai_id, jenis_cuti, tanggal_mulai, tanggal_selesai, jumlah_hari_kerja, alasan,
            status (diajukan|disetujui|ditolak|dibatalkan), diproses_oleh, catatan, nomor_surat, qr_token
            evidence: PRD 5.3, S14
            confidence: high

RiwayatKarier id, pegawai_id, jenis (jabatan|pangkat|kgb|mutasi|pendidikan), judul, nomor_sk, tmt, keterangan
            evidence: PRD 5.2, S08, S09, S10
            confidence: high

PengajuanPensiunMutasi id, pegawai_id, tipe (pensiun|mutasi), jenis, tanggal_efektif, status_berkas, checklist_json
            evidence: PRD 5.3, S15
            confidence: high

KebutuhanGuru id, mapel_jurusan, rombel, jam_per_minggu, guru_tersedia, guru_dibutuhkan, selisih
            evidence: PRD M13, S17
            confidence: high

SuratSK     id, nomor_surat, jenis_surat, perihal, pegawai_id, tanggal_surat, qr_token, status
            evidence: PRD M14, S19
            confidence: high

PengumumanPesan id, tipe (pengumuman|pesan), pengirim, penerima_grup, judul, isi, tanggal, dibaca
            evidence: PRD M15, S19
            confidence: high

Pengaturan  nama_sekolah, npsn, alamat, kepala_sekolah_nama, kepala_sekolah_nip, jam_masuk, jam_pulang,
            toleransi_menit, radius_geofence_meter, lat_sekolah, lng_sekolah, tahun_ajaran
            evidence: PRD 5.3, S20
            confidence: high
```

Relationships: `User 1-1 Pegawai`, `Pegawai 1-n Dokumen`, `Pegawai 1-n Presensi`, `Pegawai 1-n Cuti`, `Pegawai 1-n RiwayatKarier`, `Pegawai 1-n PengajuanPensiunMutasi`, `Pegawai 1-n SuratSK`.

## Feature matrix

See `features.csv`. Must: 18, should: 10, could: 4, skip: 3.

## Out of scope (cannot or should not be cloned)

- Integrasi langsung dengan server pusat pemerintah (SIASN BKN / Dapodik Kemendikbudristek / Dukcapil)
- Integrasi mesin absen fingerprint hardware fisik dan notifikasi WhatsApp gateway berbayar
- Penggajian / slip gaji dan tunjangan kinerja (di luar cakupan PRD 10.4)

## Size

Screens 20, flows 6, entities 11. Hard parts: RBAC lintas 3 peran, perhitungan hari kerja efektif cuti & DUK/KGB/BUP otomatis, radar geofence & simulasi presensi GPS, pratinjau cetak dokumen resmi F4 & kartu digital A4 (4-up) ber-QR. Size: M (aplikasi web SPA lengkap dengan state persistensi lokal + data demo realistis).
