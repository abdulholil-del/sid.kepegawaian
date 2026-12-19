-- PostgreSQL / Supabase Migration Blueprint for sid.kepegawaian

create extension if not exists "pgcrypto";

create table users (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  password_hash text not null,
  role text not null check (role in ('super_admin', 'admin', 'user')),
  pegawai_id uuid,
  status text not null default 'aktif' check (status in ('aktif', 'nonaktif', 'terkunci')),
  wajib_ganti_password boolean not null default false,
  last_login timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table pegawai (
  id uuid primary key default gen_random_uuid(),
  nip text unique,
  nuptk text,
  nik text not null,
  nama text not null,
  gelar_depan text,
  gelar_belakang text,
  tempat_lahir text,
  tanggal_lahir date not null,
  jenis_kelamin text not null check (jenis_kelamin in ('L', 'P')),
  agama text,
  status_perkawinan text,
  status_kepegawaian text not null check (status_kepegawaian in ('PNS', 'CPNS', 'PPPK', 'GTY', 'GTT', 'PTT', 'Honorer')),
  jenis_ptk text not null check (jenis_ptk in ('guru', 'tendik', 'pendukung')),
  jabatan text not null,
  golongan_ruang text,
  tmt_cpns date,
  tmt_pns date,
  tmt_pangkat date,
  tmt_kgb_terakhir date,
  mapel_utama text,
  unit_kerja text,
  beban_mengajar_jp integer not null default 0,
  pendidikan_terakhir text,
  alamat text,
  no_hp text,
  email text,
  no_rekening text,
  bank text,
  npwp text,
  no_karpeg text,
  status_aktif text not null default 'aktif' check (status_aktif in ('aktif', 'pensiun', 'mutasi', 'nonaktif')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_pegawai_status on pegawai (status_kepegawaian, jenis_ptk, status_aktif);

create table dokumen (
  id uuid primary key default gen_random_uuid(),
  pegawai_id uuid not null references pegawai(id) on delete cascade,
  jenis_dokumen text not null,
  nomor_dokumen text,
  tanggal_dokumen date,
  tanggal_kedaluwarsa date,
  file_name text not null,
  status_verifikasi text not null default 'menunggu' check (status_verifikasi in ('menunggu', 'terverifikasi', 'ditolak')),
  catatan_verifikator text,
  created_at timestamptz not null default now()
);
create index idx_dokumen_pegawai on dokumen (pegawai_id, status_verifikasi);

create table presensi (
  id uuid primary key default gen_random_uuid(),
  pegawai_id uuid not null references pegawai(id) on delete cascade,
  tanggal date not null,
  jam_masuk time,
  jam_pulang time,
  lat_masuk double precision,
  lng_masuk double precision,
  jarak_meter integer,
  status text not null check (status in ('hadir', 'terlambat', 'izin', 'sakit', 'cuti', 'dinas_luar', 'tanpa_keterangan', 'libur')),
  menit_terlambat integer not null default 0,
  keterangan text,
  created_at timestamptz not null default now(),
  unique (pegawai_id, tanggal)
);
create index idx_presensi_tanggal on presensi (tanggal, status);

create table cuti (
  id uuid primary key default gen_random_uuid(),
  pegawai_id uuid not null references pegawai(id) on delete cascade,
  jenis_cuti text not null check (jenis_cuti in ('Tahunan', 'Besar', 'Sakit', 'Melahirkan', 'Alasan Penting', 'Bersama', 'Luar Tanggungan')),
  tanggal_mulai date not null,
  tanggal_selesai date not null,
  jumlah_hari_kerja integer not null check (jumlah_hari_kerja > 0),
  alasan text not null,
  status text not null default 'diajukan' check (status in ('diajukan', 'disetujui', 'ditolak', 'dibatalkan')),
  catatan_admin text,
  nomor_surat text,
  qr_token text,
  created_at timestamptz not null default now()
);
create index idx_cuti_pegawai on cuti (pegawai_id, status);

create table riwayat_karier (
  id uuid primary key default gen_random_uuid(),
  pegawai_id uuid not null references pegawai(id) on delete cascade,
  jenis text not null check (jenis in ('jabatan', 'pangkat', 'kgb', 'mutasi', 'pendidikan', 'diklat', 'penghargaan', 'disiplin')),
  judul text not null,
  nomor_sk text,
  tmt date not null,
  keterangan text,
  created_at timestamptz not null default now()
);
create index idx_riwayat_pegawai on riwayat_karier (pegawai_id, tmt desc);

create table surat_sk (
  id uuid primary key default gen_random_uuid(),
  nomor_surat text unique not null,
  jenis_surat text not null,
  perihal text not null,
  pegawai_id uuid references pegawai(id) on delete set null,
  tanggal_surat date not null,
  qr_token text unique not null,
  created_at timestamptz not null default now()
);

create table audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_username text not null,
  action text not null,
  target text not null,
  detail text,
  created_at timestamptz not null default now()
);
