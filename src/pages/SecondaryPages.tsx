import React, { useState } from 'react';
import {
  CalendarDays,
  CheckSquare,
  HelpCircle,
  Plus,
  Printer,
  Square,
  Trash2,
} from 'lucide-react';
import { useSimpeg } from '../context/SimpegContext';
import { QrCodeSvg, StatusBadge } from '../components/ui/Primitives';
import {
  exportToCsv,
  formatNamaLengkap,
  formatTanggalId,
  hitungBupTanggal,
} from '../utils/kepegawaian';

export const JadwalPage: React.FC = () => {
  const { currentUser, hariLibur, settings, addHariLibur, removeHariLibur } = useSimpeg();
  const isAdmin = currentUser?.role !== 'user';
  const [tanggal, setTanggal] = useState('2027-01-27');
  const [ket, setKet] = useState('');

  return (
    <div className="space-y-6">
      <div className="banner-gradient rounded-2xl p-6 text-white">
        <div className="text-xs font-semibold text-[#F2B705] uppercase tracking-wider mb-1">
          Presensi & Waktu Kerja
        </div>
        <h1 className="font-display text-2xl font-bold">Jadwal Kerja & Kalender Hari Libur</h1>
        <p className="text-xs text-blue-100 mt-1">
          Jam kerja standar: Senin–Jumat {settings.jamMasuk} – {settings.jamPulang} WIB (toleransi {settings.toleransiMenit} menit).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card-elevated p-5 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#1F2A37] flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-[#0B4F9E]" />
            <span>Daftar Hari Libur Nasional & Sekolah</span>
          </h2>
          <div className="divide-y divide-[#E2E8F0]">
            {hariLibur.map((h) => (
              <div key={h.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-[#1F2A37]">{h.keterangan}</div>
                  <div className="text-xs text-[#5B6B7C]">{formatTanggalId(h.tanggal)}</div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge tone={h.jenis === 'nasional' ? 'danger' : 'info'}>{h.jenis}</StatusBadge>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => removeHariLibur(h.id)}
                      className="p-1.5 rounded text-[#C53030] hover:bg-[#FDECEC]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {isAdmin && (
          <div className="lg:col-span-5 card-elevated p-5 space-y-4 h-fit">
            <h3 className="font-display text-sm font-semibold text-[#1F2A37]">Tambah Hari Libur</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!ket.trim()) return;
                addHariLibur({ tanggal, keterangan: ket, jenis: 'sekolah' });
                setKet('');
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-semibold mb-1">Tanggal</label>
                <input
                  type="date"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Keterangan</label>
                <input
                  type="text"
                  required
                  value={ket}
                  onChange={(e) => setKet(e.target.value)}
                  placeholder="Contoh: Rapat Kerja Awal Semester"
                  className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#0B4F9E] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Simpan Hari Libur</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export const MutasiPensiunPage: React.FC = () => {
  const { pegawai, pensiunMutasi, toggleChecklistPensiun } = useSimpeg();

  return (
    <div className="space-y-6">
      <div className="banner-gradient rounded-2xl p-6 text-white">
        <div className="text-xs font-semibold text-[#F2B705] uppercase tracking-wider mb-1">
          Layanan Karier • BUP & Mutasi
        </div>
        <h1 className="font-display text-2xl font-bold">Administrasi Pensiun & Usulan Mutasi</h1>
        <p className="text-xs text-blue-100 mt-1">
          Pemantauan Batas Usia Pensiun (BUP) otomatis dan checklist kelengkapan berkas usulan BKN.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {pensiunMutasi.map((pm) => {
          const pg = pegawai.find((p) => p.id === pm.pegawaiId);
          const doneCount = pm.checklist.filter((c) => c.done).length;
          return (
            <div key={pm.id} className="card-elevated p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <StatusBadge tone="info">{pm.tipe.toUpperCase()}</StatusBadge>
                  <h2 className="font-display text-base font-bold text-[#1F2A37] mt-1.5">
                    {pg ? formatNamaLengkap(pg) : pm.pegawaiId}
                  </h2>
                  <p className="text-xs text-[#5B6B7C]">
                    {pm.jenis} • TMT Efektif: {formatTanggalId(pm.tanggalEfektif)}
                  </p>
                </div>
                <StatusBadge tone={doneCount === pm.checklist.length ? 'success' : 'warning'}>
                  {doneCount}/{pm.checklist.length} Berkas
                </StatusBadge>
              </div>

              <div className="space-y-2 border-t border-[#E2E8F0] pt-3">
                {pm.checklist.map((item, idx) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => toggleChecklistPensiun(pm.id, idx)}
                    className="w-full flex items-center gap-2.5 text-left text-xs py-1 hover:text-[#0B4F9E]"
                  >
                    {item.done ? (
                      <CheckSquare className="w-4 h-4 text-[#1E9E5A] shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-[#5B6B7C] shrink-0" />
                    )}
                    <span className={item.done ? 'line-through text-[#5B6B7C]' : 'text-[#1F2A37]'}>
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
              <div className="text-[11px] text-[#5B6B7C] bg-[#F8FAFC] p-2.5 rounded-lg">
                Catatan: {pm.catatan}
              </div>
            </div>
          );
        })}
      </div>

      <div className="card-elevated overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0]">
          <h3 className="font-display text-base font-semibold text-[#1F2A37]">
            Proyeksi Batas Usia Pensiun (BUP) Pegawai
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#5B6B7C] uppercase">
                <th className="py-3 px-4">Nama Pegawai</th>
                <th className="py-3 px-4">Tanggal Lahir</th>
                <th className="py-3 px-4">Jenis PTK (Usia BUP)</th>
                <th className="py-3 px-4">Estimasi Tanggal Pensiun</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-xs">
              {pegawai.slice(0, 6).map((p) => (
                <tr key={p.id}>
                  <td className="py-3 px-4 font-semibold">{formatNamaLengkap(p)}</td>
                  <td className="py-3 px-4">{formatTanggalId(p.tanggalLahir)}</td>
                  <td className="py-3 px-4">{p.jenisPtk === 'guru' ? 'Guru (60 Thn)' : 'Tendik (58 Thn)'}</td>
                  <td className="py-3 px-4 font-semibold text-[#0B4F9E]">
                    {formatTanggalId(hitungBupTanggal(p))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const KinerjaKebutuhanPage: React.FC = () => {
  const { currentUser, currentPegawai, pegawai, kinerja, kebutuhanGuru } = useSimpeg();
  const isAdmin = currentUser?.role !== 'user';
  const visibleKinerja = isAdmin
    ? kinerja
    : kinerja.filter((k) => currentPegawai && k.pegawaiId === currentPegawai.id);

  return (
    <div className="space-y-6">
      <div className="banner-gradient rounded-2xl p-6 text-white">
        <div className="text-xs font-semibold text-[#F2B705] uppercase tracking-wider mb-1">
          {isAdmin ? 'Kinerja & Analisis Kebutuhan (M10 & M13)' : 'Evaluasi Kinerja Pribadi (M10)'}
        </div>
        <h1 className="font-display text-2xl font-bold">
          {isAdmin
            ? 'Penilaian Kinerja (SKP/PKG) & Kebutuhan Guru'
            : 'Penilaian Kinerja (SKP/PKG) & Jam Diklat Saya'}
        </h1>
        <p className="text-xs text-blue-100 mt-1">
          {isAdmin
            ? 'Rekap nilai SKP/PKG/Disiplin serta analisis rasio kebutuhan guru per mata pelajaran kejuruan.'
            : 'Rekap hasil penilaian SKP, PKG, kedisiplinan, serta capaian jam pelatihan pribadi.'}
        </p>
      </div>

      <div className="card-elevated overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0]">
          <h2 className="font-display text-base font-semibold text-[#1F2A37]">
            Rekapitulasi Penilaian Kinerja {isAdmin ? 'Pegawai' : 'Saya'} (Tahun 2025)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#5B6B7C] uppercase">
                <th className="py-3 px-4">Pegawai</th>
                <th className="py-3 px-4">SKP</th>
                <th className="py-3 px-4">PKG</th>
                <th className="py-3 px-4">Disiplin</th>
                <th className="py-3 px-4">Nilai Akhir</th>
                <th className="py-3 px-4">Jam Diklat</th>
                <th className="py-3 px-4">Predikat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-xs">
              {visibleKinerja.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#5B6B7C]">
                    Belum ada data penilaian kinerja untuk akun ini.
                  </td>
                </tr>
              ) : (
                visibleKinerja.map((k) => {
                  const pg = pegawai.find((p) => p.id === k.pegawaiId);
                  return (
                    <tr key={k.id}>
                      <td className="py-3 px-4 font-semibold">{pg ? formatNamaLengkap(pg) : k.pegawaiId}</td>
                      <td className="py-3 px-4 tabular-nums">{k.nilaiSkp}</td>
                      <td className="py-3 px-4 tabular-nums">{k.nilaiPkg}</td>
                      <td className="py-3 px-4 tabular-nums">{k.nilaiDisiplin}</td>
                      <td className="py-3 px-4 font-bold text-[#0B4F9E] tabular-nums">{k.nilaiAkhir}</td>
                      <td className="py-3 px-4 tabular-nums">{k.jamDiklat} JP</td>
                      <td className="py-3 px-4">
                        <StatusBadge tone={k.predikat === 'Sangat Baik' ? 'success' : 'info'}>
                          {k.predikat}
                        </StatusBadge>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isAdmin && (
        <div className="card-elevated overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-[#1F2A37]">
                Analisis Kebutuhan Guru Produktif & Umum (M13)
              </h2>
              <p className="text-xs text-[#5B6B7C]">Perhitungan otomatis berdasarkan rombel × jam per minggu ÷ 24 JP</p>
            </div>
            <button
              type="button"
              onClick={() =>
                exportToCsv(
                  'analisis_kebutuhan_guru.csv',
                  ['Mapel/Jurusan', 'Rombel', 'Jam/Minggu', 'Guru Dibutuhkan', 'Guru Tersedia', 'Selisih'],
                  kebutuhanGuru.map((r) => {
                    const butuh = Math.ceil((r.rombel * r.jamPerMinggu) / 24);
                    return [r.mapelJurusan, r.rombel, r.jamPerMinggu, butuh, r.guruTersedia, r.guruTersedia - butuh];
                  })
                )
              }
              className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#0B4F9E]"
            >
              Ekspor CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#5B6B7C] uppercase">
                  <th className="py-3 px-4">Mapel / Program Keahlian</th>
                  <th className="py-3 px-4">Rombel</th>
                  <th className="py-3 px-4">Total JP</th>
                  <th className="py-3 px-4">Dibutuhkan (24 JP)</th>
                  <th className="py-3 px-4">Tersedia</th>
                  <th className="py-3 px-4">Status Formasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-xs">
                {kebutuhanGuru.map((row) => {
                  const totalJp = row.rombel * row.jamPerMinggu;
                  const butuh = Math.ceil(totalJp / 24);
                  const selisih = row.guruTersedia - butuh;
                  return (
                    <tr key={row.id}>
                      <td className="py-3 px-4 font-semibold text-[#1F2A37]">{row.mapelJurusan}</td>
                      <td className="py-3 px-4 tabular-nums">{row.rombel}</td>
                      <td className="py-3 px-4 tabular-nums">{totalJp} JP</td>
                      <td className="py-3 px-4 font-semibold tabular-nums">{butuh} Guru</td>
                      <td className="py-3 px-4 tabular-nums">{row.guruTersedia} Guru</td>
                      <td className="py-3 px-4">
                        <StatusBadge tone={selisih >= 0 ? 'success' : 'danger'}>
                          {selisih === 0 ? 'Ideal (0)' : selisih > 0 ? `Lebih (+${selisih})` : `Kurang (${selisih})`}
                        </StatusBadge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export const LaporanPage: React.FC = () => {
  const { pegawai, settings } = useSimpeg();
  const [jenisLaporan, setJenisLaporan] = useState<'nominatif' | 'disiplin'>('nominatif');

  return (
    <div className="space-y-6">
      <div className="banner-gradient rounded-2xl p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <div className="text-xs font-semibold text-[#F2B705] uppercase tracking-wider mb-1">
            Pusat Laporan • Format Resmi F4
          </div>
          <h1 className="font-display text-2xl font-bold">Rekapitulasi Laporan & Cetak Resmi</h1>
          <p className="text-xs text-blue-100 mt-1">
            Pratinjau dokumen berkop sekolah lengkap dengan QR verifikasi keaslian.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setJenisLaporan('nominatif')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold ${
              jenisLaporan === 'nominatif' ? 'bg-[#F2B705] text-[#0B1528]' : 'bg-white/15 text-white'
            }`}
          >
            Nominatif Pegawai
          </button>
          <button
            type="button"
            onClick={() => setJenisLaporan('disiplin')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold ${
              jenisLaporan === 'disiplin' ? 'bg-[#F2B705] text-[#0B1528]' : 'bg-white/15 text-white'
            }`}
          >
            Rekap Disiplin BKD
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-lg bg-[#1E9E5A] text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak F4 / PDF</span>
          </button>
        </div>
      </div>

      <div className="card-elevated p-8 print-sheet bg-white max-w-4xl mx-auto space-y-5">
        <div className="text-center border-b-2 border-[#1F2A37] pb-3">
          <div className="font-display font-bold text-sm uppercase">
            PEMERINTAH PROVINSI BANTEN • DINAS PENDIDIKAN DAN KEBUDAYAAN
          </div>
          <div className="font-display font-bold text-lg text-[#0B4F9E]">{settings.namaSekolah}</div>
          <div className="text-xs text-[#5B6B7C]">
            NPSN: {settings.npsn} • {settings.alamatSekolah}
          </div>
        </div>

        <div className="text-center">
          <div className="font-display font-bold text-sm uppercase underline">
            {jenisLaporan === 'nominatif'
              ? 'DAFTAR NOMINATIF GURU DAN TENAGA KEPENDIDIKAN'
              : 'REKAPITULASI KEDISIPLINAN PEGAWAI (FORM BKD)'}
          </div>
          <div className="text-xs text-[#5B6B7C] mt-0.5">
            Tahun Pelajaran {settings.tahunAjaran} • Per Tanggal 17 Desember 2026
          </div>
        </div>

        <table className="w-full text-left border-collapse border border-slate-300 text-xs">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-300 py-2 px-2.5">No</th>
              <th className="border border-slate-300 py-2 px-2.5">Nama Lengkap / NIP</th>
              <th className="border border-slate-300 py-2 px-2.5">Status / Gol</th>
              <th className="border border-slate-300 py-2 px-2.5">
                {jenisLaporan === 'nominatif' ? 'Jabatan' : 'Kepatuhan'}
              </th>
            </tr>
          </thead>
          <tbody>
            {pegawai.map((p, idx) => (
              <tr key={p.id}>
                <td className="border border-slate-300 py-1.5 px-2.5">{idx + 1}</td>
                <td className="border border-slate-300 py-1.5 px-2.5">
                  <div className="font-semibold">{formatNamaLengkap(p)}</div>
                  <div className="text-[10px] text-slate-500">NIP. {p.nip || '-'}</div>
                </td>
                <td className="border border-slate-300 py-1.5 px-2.5">
                  {p.statusKepegawaian} ({p.golonganRuang || '-'})
                </td>
                <td className="border border-slate-300 py-1.5 px-2.5">
                  {jenisLaporan === 'nominatif' ? p.jabatan : '98.5% • Disiplin Prima'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex items-end justify-between pt-4">
          <div className="flex items-center gap-3">
            <QrCodeSvg value={`LAP-${jenisLaporan}-2026-12-17`} size={64} />
            <div className="text-[10px] text-[#5B6B7C]">
              <div className="font-semibold text-[#1F2A37]">Dokumen Resmi Terverifikasi</div>
              <div>Dicetak melalui SID Kepegawaian</div>
            </div>
          </div>
          <div className="text-xs text-center">
            <div>{settings.kota}, 17 Desember 2026</div>
            <div>Kepala {settings.namaSekolah},</div>
            <div className="font-semibold mt-10 underline">{settings.kepalaSekolahNama}</div>
            <div className="text-[11px]">NIP. {settings.kepalaSekolahNip}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const BantuanPage: React.FC = () => (
  <div className="space-y-6">
    <div className="banner-gradient rounded-2xl p-6 text-white">
      <div className="text-xs font-semibold text-[#F2B705] uppercase tracking-wider mb-1">
        Panduan & Onboarding (M24)
      </div>
      <h1 className="font-display text-2xl font-bold">Pusat Bantuan SID Kepegawaian</h1>
      <p className="text-xs text-blue-100 mt-1">
        Panduan penggunaan aplikasi untuk Pegawai (Guru/Tendik), Admin TU, dan Super Admin.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {[
        {
          title: '1. Presensi Geofence',
          desc: 'Buka menu Presensi & Geofence, klik Deteksi Lokasi untuk memastikan Anda berada dalam radius 50m sekolah, lalu tekan Presensi Masuk/Pulang.',
        },
        {
          title: '2. Pengajuan Cuti & Berkas',
          desc: 'Ajukan cuti tahunan/sakit di menu Pengajuan Cuti. Hari libur & akhir pekan otomatis tidak dihitung. Unduh Surat Cuti ber-QR setelah disetujui Admin.',
        },
        {
          title: '3. Kartu Digital & Profil',
          desc: 'Buka Profil & Kartu Digital untuk melihat kelengkapan data, riwayat pangkat/KGB, atau mencetak Kartu Identitas Pegawai ber-QR.',
        },
      ].map((c) => (
        <div key={c.title} className="card-elevated p-5 space-y-2">
          <HelpCircle className="w-5 h-5 text-[#0B4F9E]" />
          <h3 className="font-display text-sm font-bold text-[#1F2A37]">{c.title}</h3>
          <p className="text-xs text-[#5B6B7C] leading-relaxed">{c.desc}</p>
        </div>
      ))}
    </div>
  </div>
);
