import React from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileWarning,
  MapPin,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { useSimpeg } from '../context/SimpegContext';
import { MetricCard, StatusBadge } from '../components/ui/Primitives';
import {
  formatNamaLengkap,
  formatTanggalId,
  hitungBupTanggal,
  hitungJatuhTempoKgb,
  hitungJatuhTempoPangkat,
  hitungKelengkapanSkor,
  isMessageVisibleToUser,
} from '../utils/kepegawaian';
import { PageKey } from '../components/layout/AppShell';

export const DashboardPage: React.FC<{
  onNavigate: (page: PageKey, pegawaiId?: string) => void;
}> = ({ onNavigate }) => {
  const {
    currentUser,
    currentPegawai,
    pegawai,
    presensi,
    cuti,
    dokumen,
    pesan,
    auditLog,
    settings,
  } = useSimpeg();

  const role = currentUser?.role ?? 'user';
  const today = '2026-12-17';

  const visiblePesan = pesan.filter((p) => isMessageVisibleToUser(p, currentUser, currentPegawai));

  const todayPresensi = presensi.filter((p) => p.tanggal === today);
  const hadirCount = todayPresensi.filter((p) => p.status === 'hadir' || p.status === 'terlambat').length;
  const cutiCount = cuti.filter((c) => c.status === 'diajukan').length;
  const pendingDocs = dokumen.filter((d) => d.statusVerifikasi === 'menunggu').length;

  // User-specific data
  const myPresensi = currentPegawai
    ? todayPresensi.find((p) => p.pegawaiId === currentPegawai.id)
    : undefined;
  const myCutiUsed = currentPegawai
    ? cuti
        .filter((c) => c.pegawaiId === currentPegawai.id && c.status === 'disetujui' && c.jenisCuti === 'Tahunan')
        .reduce((acc, c) => acc + c.jumlahHariKerja, 0)
    : 0;
  const mySisaCuti = Math.max(0, settings.kuotaCutiTahunan - myCutiUsed);
  const myVerifiedDocs = currentPegawai
    ? dokumen.filter((d) => d.pegawaiId === currentPegawai.id && d.statusVerifikasi === 'terverifikasi').length
    : 0;
  const mySkor = currentPegawai ? hitungKelengkapanSkor(currentPegawai, myVerifiedDocs) : 100;

  // KGB upcoming
  const kgbDueSoon = pegawai
    .filter((p) => p.tmtKgbTerakhir)
    .map((p) => ({ pegawai: p, due: hitungJatuhTempoKgb(p.tmtKgbTerakhir) }))
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, 5);

  // Breakdown by status kepegawaian
  const statusGroups = ['PNS', 'PPPK', 'GTT', 'PTT'].map((st) => ({
    label: st,
    count: pegawai.filter((p) => p.statusKepegawaian === st).length,
  }));

  return (
    <div className="space-y-6">
      {/* Welcome Hero Banner */}
      <div className="banner-gradient rounded-2xl p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-medium mb-2.5">
            <Calendar className="w-3.5 h-3.5 text-[#F2B705]" />
            <span>Kamis, 17 Desember 2026 | 7 Rajab 1448 H</span>
          </div>
          <h1 className="font-display text-2xl font-bold">
            Selamat datang, {currentUser?.namaTampilan}
          </h1>
          <p className="text-sm text-blue-100 mt-1">
            {settings.namaSekolah} • Tahun Pelajaran {settings.tahunAjaran} •{' '}
            {role === 'super_admin'
              ? 'Panel Kontrol Super Admin'
              : role === 'admin'
              ? 'Panel Operator Kepegawaian & TU'
              : 'Portal Layanan Mandiri Pegawai'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('presensi')}
            className="px-4 py-2.5 rounded-lg bg-[#1E9E5A] hover:bg-[#167A45] text-white text-xs font-semibold flex items-center gap-2 shadow-sm"
          >
            <MapPin className="w-4 h-4" />
            <span>{role === 'user' ? 'Presensi Sekarang' : 'Monitor Presensi'}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate(role === 'user' ? 'cuti' : 'pegawai')}
            className="px-4 py-2.5 rounded-lg bg-[#F2B705] hover:bg-amber-400 text-[#0B1528] text-xs font-semibold flex items-center gap-2 shadow-sm"
          >
            <ClipboardList className="w-4 h-4" />
            <span>{role === 'user' ? 'Ajukan Cuti' : 'Kelola Pegawai'}</span>
          </button>
        </div>
      </div>

      {/* Role-specific KPI Row */}
      {role === 'user' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Status Presensi Hari Ini"
            value={myPresensi ? (myPresensi.jamMasuk ?? myPresensi.status.toUpperCase()) : 'Belum Absen'}
            subtitle={myPresensi?.jamPulang ? `Pulang ${myPresensi.jamPulang}` : 'Jam masuk 07:00 WIB'}
            icon={<Clock className="w-5 h-5" />}
            trend={{
              text: myPresensi ? (myPresensi.status === 'terlambat' ? 'Terlambat' : 'Tercatat') : 'Menunggu',
              tone: myPresensi ? (myPresensi.status === 'terlambat' ? 'warning' : 'success') : 'info',
            }}
          />
          <MetricCard
            title="Sisa Kuota Cuti Tahunan"
            value={`${mySisaCuti} Hari`}
            subtitle={`Dari kuota ${settings.kuotaCutiTahunan} hari/tahun`}
            icon={<Calendar className="w-5 h-5" />}
            iconBg="bg-[#E8F8F0] text-[#167A45]"
            trend={{ text: 'BKN 24/2017', tone: 'success' }}
          />
          <MetricCard
            title="Skor Kelengkapan Data"
            value={`${mySkor}%`}
            subtitle={`${myVerifiedDocs} dokumen terverifikasi`}
            icon={<UserCheck className="w-5 h-5" />}
            iconBg="bg-[#FEF8E7] text-[#9A6700]"
            trend={{ text: mySkor >= 90 ? 'Sangat Baik' : 'Lengkapi', tone: mySkor >= 90 ? 'success' : 'warning' }}
          />
          <MetricCard
            title="Jatuh Tempo KGB Berikutnya"
            value={currentPegawai ? formatTanggalId(hitungJatuhTempoKgb(currentPegawai.tmtKgbTerakhir)) : '-'}
            subtitle={`Golongan ${currentPegawai?.golonganRuang ?? '-'}`}
            icon={<Award className="w-5 h-5" />}
            trend={{ text: 'Siklus 2 Tahun', tone: 'info' }}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Total Pegawai Aktif"
            value={pegawai.filter((p) => p.statusAktif === 'aktif').length}
            subtitle={`${pegawai.filter((p) => p.jenisPtk === 'guru').length} Guru • ${pegawai.filter((p) => p.jenisPtk === 'tendik').length} Tendik`}
            icon={<Users className="w-5 h-5" />}
            trend={{ text: '100% Terdata', tone: 'success' }}
          />
          <MetricCard
            title="Hadir Hari Ini"
            value={hadirCount}
            subtitle={`Dari ${pegawai.length} pegawai terdaftar`}
            icon={<CheckCircle2 className="w-5 h-5" />}
            iconBg="bg-[#E8F8F0] text-[#167A45]"
            trend={{ text: `${Math.round((hadirCount / Math.max(1, pegawai.length)) * 100)}%`, tone: 'success' }}
          />
          <MetricCard
            title="Pengajuan Cuti Menunggu"
            value={cutiCount}
            subtitle="Perlu persetujuan Admin"
            icon={<ClipboardList className="w-5 h-5" />}
            iconBg="bg-[#FEF8E7] text-[#9A6700]"
            trend={{ text: cutiCount > 0 ? 'Antrean Aktif' : 'Terkendali', tone: cutiCount > 0 ? 'warning' : 'success' }}
          />
          <MetricCard
            title="Berkas Menunggu Verifikasi"
            value={pendingDocs}
            subtitle="Dokumen portofolio & SK"
            icon={<FileWarning className="w-5 h-5" />}
            iconBg="bg-[#FDECEC] text-[#C53030]"
            trend={{ text: 'Audit Arsip', tone: pendingDocs > 0 ? 'danger' : 'success' }}
          />
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 cols */}
        <div className="lg:col-span-7 space-y-6">
          <div className="card-elevated p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-base font-semibold text-[#1F2A37]">
                  Komposisi Status Kepegawaian
                </h2>
                <p className="text-xs text-[#5B6B7C]">Distribusi Guru & Tenaga Kependidikan aktif</p>
              </div>
              <TrendingUp className="w-5 h-5 text-[#0B4F9E]" />
            </div>
            <div className="space-y-3">
              {statusGroups.map((g) => {
                const pct = Math.round((g.count / Math.max(1, pegawai.length)) * 100);
                return (
                  <div key={g.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-[#1F2A37]">{g.label}</span>
                      <span className="text-[#5B6B7C] tabular-nums">
                        {g.count} pegawai ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#EEF4FF] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0B4F9E] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Announcements */}
          <div className="card-elevated p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-base font-semibold text-[#1F2A37]">
                Pengumuman & Informasi Sekolah
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('pesan')}
                className="text-xs font-semibold text-[#0B4F9E] hover:underline"
              >
                Lihat semua
              </button>
            </div>
            <div className="space-y-3">
              {visiblePesan.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <StatusBadge tone={item.tipe === 'pengumuman' ? 'info' : 'warning'}>
                        {item.tipe === 'pengumuman' ? 'Pengumuman' : 'Pesan'}
                      </StatusBadge>
                      <span className="text-[11px] text-[#5B6B7C]">{formatTanggalId(item.tanggal)}</span>
                    </div>
                    <div className="text-sm font-semibold text-[#1F2A37] mt-1">{item.judul}</div>
                    <p className="text-xs text-[#5B6B7C] mt-0.5 line-clamp-2">{item.isi}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 5 cols: Jatuh Tempo KGB & Antrean */}
        <div className="lg:col-span-5 space-y-6">
          {role === 'user' ? (
            <>
              <div className="card-elevated p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-base font-semibold text-[#1F2A37]">
                      Pengingat Karier Saya
                    </h2>
                    <p className="text-xs text-[#5B6B7C]">Proyeksi KGB, pangkat & pensiun pribadi</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('profil')}
                    className="text-xs font-semibold text-[#0B4F9E] hover:underline"
                  >
                    Lihat Profil
                  </button>
                </div>
                {currentPegawai && (
                  <div className="space-y-2.5">
                    <div className="p-3 rounded-xl bg-[#FEF8E7] border border-[#F8DF9C] flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#9A6700]">Jatuh Tempo KGB</span>
                      <span className="text-xs font-bold text-[#1F2A37]">
                        {formatTanggalId(hitungJatuhTempoKgb(currentPegawai.tmtKgbTerakhir))}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#EEF5FC] border border-[#C7DDF6] flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#0B4F9E]">Estimasi Naik Pangkat</span>
                      <span className="text-xs font-bold text-[#1F2A37]">
                        {formatTanggalId(hitungJatuhTempoPangkat(currentPegawai.tmtPangkat))}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#5B6B7C]">Batas Usia Pensiun</span>
                      <span className="text-xs font-bold text-[#1F2A37]">
                        {formatTanggalId(hitungBupTanggal(currentPegawai))}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="card-elevated p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-semibold text-[#1F2A37]">
                    Pengajuan Cuti Saya
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('cuti')}
                    className="text-xs font-semibold text-[#0B4F9E] hover:underline"
                  >
                    Kelola
                  </button>
                </div>
                {cuti.filter((c) => c.pegawaiId === currentPegawai?.id).length === 0 ? (
                  <p className="text-xs text-[#5B6B7C]">Belum ada riwayat pengajuan cuti.</p>
                ) : (
                  <div className="space-y-2">
                    {cuti
                      .filter((c) => c.pegawaiId === currentPegawai?.id)
                      .slice(0, 3)
                      .map((c) => (
                        <div
                          key={c.id}
                          className="p-3 rounded-xl border border-[#E2E8F0] flex items-center justify-between gap-2"
                        >
                          <div>
                            <div className="text-xs font-semibold text-[#1F2A37]">
                              Cuti {c.jenisCuti} ({c.jumlahHariKerja} hari)
                            </div>
                            <div className="text-[11px] text-[#5B6B7C]">
                              {formatTanggalId(c.tanggalMulai)} – {formatTanggalId(c.tanggalSelesai)}
                            </div>
                          </div>
                          <StatusBadge
                            tone={
                              c.status === 'disetujui'
                                ? 'success'
                                : c.status === 'ditolak'
                                ? 'danger'
                                : 'warning'
                            }
                          >
                            {c.status}
                          </StatusBadge>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="card-elevated p-5">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h2 className="font-display text-base font-semibold text-[#1F2A37]">
                      Pemantauan Jatuh Tempo KGB
                    </h2>
                    <p className="text-xs text-[#5B6B7C]">Otomatis dihitung +2 tahun dari TMT KGB</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('duk')}
                    className="text-xs font-semibold text-[#0B4F9E] hover:underline"
                  >
                    Buka DUK & KGB
                  </button>
                </div>
                <div className="divide-y divide-[#E2E8F0]">
                  {kgbDueSoon.map(({ pegawai: p, due }) => (
                    <div key={p.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#1F2A37] truncate">
                          {formatNamaLengkap(p)}
                        </div>
                        <div className="text-[11px] text-[#5B6B7C]">
                          {p.golonganRuang} • NIP {p.nip || '-'}
                        </div>
                      </div>
                      <StatusBadge tone="warning">{formatTanggalId(due)}</StatusBadge>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card-elevated p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-display text-base font-semibold text-[#1F2A37]">
                    Antrean Cuti Menunggu
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('cuti')}
                    className="text-xs font-semibold text-[#0B4F9E] hover:underline"
                  >
                    Proses
                  </button>
                </div>
                {cutiCount === 0 ? (
                  <p className="text-xs text-[#5B6B7C]">Tidak ada pengajuan cuti yang menunggu.</p>
                ) : (
                  <div className="space-y-2.5">
                    {cuti
                      .filter((c) => c.status === 'diajukan')
                      .map((c) => {
                        const pg = pegawai.find((p) => p.id === c.pegawaiId);
                        return (
                          <div
                            key={c.id}
                            className="p-3 rounded-xl border border-[#E2E8F0] flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-[#1F2A37] truncate">
                                {pg ? formatNamaLengkap(pg) : c.pegawaiId}
                              </div>
                              <div className="text-[11px] text-[#5B6B7C]">
                                Cuti {c.jenisCuti} • {c.jumlahHariKerja} hari ({formatTanggalId(c.tanggalMulai)})
                              </div>
                            </div>
                            <StatusBadge tone="warning">Menunggu</StatusBadge>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>

              {role === 'super_admin' && (
                <div className="card-elevated p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-display text-base font-semibold text-[#1F2A37]">
                      Audit Log Sistem Terbaru
                    </h2>
                    <button
                      type="button"
                      onClick={() => onNavigate('pengaturan')}
                      className="text-xs font-semibold text-[#0B4F9E] hover:underline"
                    >
                      Kelola Sistem
                    </button>
                  </div>
                  <div className="space-y-2">
                    {auditLog.slice(0, 4).map((log) => (
                      <div key={log.id} className="text-xs flex items-center justify-between gap-2 py-1 border-b border-[#E2E8F0] last:border-0">
                        <div className="min-w-0 truncate">
                          <span className="font-semibold text-[#0B4F9E]">{log.actor}</span>{' '}
                          <span className="text-[#5B6B7C]">{log.detail}</span>
                        </div>
                        <span className="text-[10px] text-[#5B6B7C] tabular-nums shrink-0">{log.timestamp}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
