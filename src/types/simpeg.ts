export type UserRole = 'super_admin' | 'admin' | 'user';

export interface UserAccount {
  id: string;
  username: string;
  password: string;
  role: UserRole;
  pegawaiId?: string;
  namaTampilan: string;
  status: 'aktif' | 'nonaktif' | 'terkunci';
  lastLogin: string;
}

export type StatusKepegawaian = 'PNS' | 'CPNS' | 'PPPK' | 'GTY' | 'GTT' | 'PTT' | 'Honorer';
export type JenisPtk = 'guru' | 'tendik' | 'pendukung';

export interface Pegawai {
  id: string;
  nip: string;
  nuptk: string;
  nik: string;
  nama: string;
  gelarDepan: string;
  gelarBelakang: string;
  tempatLahir: string;
  tanggalLahir: string;
  jenisKelamin: 'L' | 'P';
  agama: string;
  statusPerkawinan: string;
  statusKepegawaian: StatusKepegawaian;
  jenisPtk: JenisPtk;
  jabatan: string;
  golonganRuang: string;
  tmtCpns: string;
  tmtPns: string;
  tmtPangkat: string;
  tmtKgbTerakhir: string;
  mapelUtama: string;
  unitKerja: string;
  bebanMengajarJp: number;
  pendidikanTerakhir: string;
  alamat: string;
  noHp: string;
  email: string;
  noRekening: string;
  bank: string;
  npwp: string;
  noKarpeg: string;
  statusAktif: 'aktif' | 'pensiun' | 'mutasi' | 'nonaktif';
}

export interface DokumenPegawai {
  id: string;
  pegawaiId: string;
  jenisDokumen: string;
  nomorDokumen: string;
  tanggalDokumen: string;
  tanggalKedaluwarsa?: string;
  fileName: string;
  fileId?: string;
  fileUrl?: string;
  statusVerifikasi: 'menunggu' | 'terverifikasi' | 'ditolak';
  catatanVerifikator?: string;
  uploadedAt: string;
}

export type PresensiStatus =
  | 'hadir'
  | 'terlambat'
  | 'izin'
  | 'sakit'
  | 'cuti'
  | 'dinas_luar'
  | 'tanpa_keterangan'
  | 'libur';

export interface PresensiRecord {
  id: string;
  pegawaiId: string;
  tanggal: string;
  jamMasuk?: string;
  jamPulang?: string;
  latMasuk?: number;
  lngMasuk?: number;
  jarakMeter?: number;
  status: PresensiStatus;
  menitTerlambat: number;
  keterangan?: string;
}

export type JenisCuti =
  | 'Tahunan'
  | 'Besar'
  | 'Sakit'
  | 'Melahirkan'
  | 'Alasan Penting'
  | 'Bersama'
  | 'Luar Tanggungan';

export interface CutiRequest {
  id: string;
  pegawaiId: string;
  jenisCuti: JenisCuti;
  tanggalMulai: string;
  tanggalSelesai: string;
  jumlahHariKerja: number;
  alasan: string;
  alamatSelamaCuti: string;
  status: 'diajukan' | 'disetujui' | 'ditolak' | 'dibatalkan';
  catatanAdmin?: string;
  nomorSurat?: string;
  qrToken?: string;
  createdAt: string;
}

export interface RiwayatKarier {
  id: string;
  pegawaiId: string;
  jenis: 'jabatan' | 'pangkat' | 'kgb' | 'mutasi' | 'pendidikan' | 'diklat' | 'penghargaan' | 'disiplin';
  judul: string;
  nomorSk: string;
  tmt: string;
  keterangan: string;
}

export interface PengajuanPensiunMutasi {
  id: string;
  pegawaiId: string;
  tipe: 'pensiun' | 'mutasi';
  jenis: string;
  tanggalEfektif: string;
  statusBerkas: 'persiapan' | 'verifikasi' | 'disetujui' | 'selesai';
  checklist: { label: string; done: boolean }[];
  catatan: string;
}

export interface PenilaianKinerja {
  id: string;
  pegawaiId: string;
  tahun: number;
  nilaiSkp: number;
  nilaiPkg: number;
  nilaiDisiplin: number;
  nilaiAkhir: number;
  predikat: 'Sangat Baik' | 'Baik' | 'Cukup' | 'Kurang';
  jamDiklat: number;
}

export interface KebutuhanGuruRow {
  id: string;
  mapelJurusan: string;
  rombel: number;
  jamPerMinggu: number;
  guruTersedia: number;
}

export interface SuratSK {
  id: string;
  nomorSurat: string;
  jenisSurat: string;
  perihal: string;
  pegawaiId?: string;
  tanggalSurat: string;
  qrToken: string;
  penandatangan: string;
}

export interface PengumumanPesan {
  id: string;
  tipe: 'pengumuman' | 'pesan';
  pengirim: string;
  penerimaGrup: string;
  judul: string;
  isi: string;
  tanggal: string;
  dibaca: boolean;
}

export interface PerubahanDataRequest {
  id: string;
  pegawaiId: string;
  field: keyof Pegawai;
  fieldLabel: string;
  nilaiLama: string;
  nilaiBaru: string;
  status: 'menunggu' | 'disetujui' | 'ditolak';
  catatan?: string;
  createdAt: string;
}

export interface HariLibur {
  id: string;
  tanggal: string;
  keterangan: string;
  jenis: 'nasional' | 'sekolah';
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  detail: string;
}

export interface SchoolSettings {
  namaSekolah: string;
  npsn: string;
  alamatSekolah: string;
  kota: string;
  kepalaSekolahNama: string;
  kepalaSekolahNip: string;
  tahunAjaran: string;
  jamMasuk: string;
  jamPulang: string;
  toleransiMenit: number;
  radiusGeofenceMeter: number;
  latSekolah: number;
  lngSekolah: number;
  kuotaCutiTahunan: number;
}
