import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  MapPin,
  Navigation,
  Users,
} from 'lucide-react';
import { useSimpeg } from '../context/SimpegContext';
import { MetricCard, StatusBadge } from '../components/ui/Primitives';
import {
  exportToCsv,
  formatNamaLengkap,
  getInisial,
  haversineMeters,
} from '../utils/kepegawaian';

export const PresensiPage: React.FC = () => {
  const {
    currentUser,
    currentPegawai,
    pegawai,
    presensi,
    settings,
    clockIn,
    clockOut,
  } = useSimpeg();

  const [selectedDate, setSelectedDate] = useState('2026-12-17');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: settings.latSekolah,
    lng: settings.lngSekolah,
  });
  const [gpsLoading, setGpsLoading] = useState(false);

  const isAdmin = currentUser?.role !== 'user';
  const jarak = haversineMeters(coords.lat, coords.lng, settings.latSekolah, settings.lngSekolah);
  const inRadius = jarak <= settings.radiusGeofenceMeter;

  const myRecord = currentPegawai
    ? presensi.find((p) => p.pegawaiId === currentPegawai.id && p.tanggal === '2026-12-17')
    : undefined;

  const dayRecords = useMemo(() => {
    return presensi.filter((r) => {
      if (r.tanggal !== selectedDate) return false;
      if (!isAdmin && currentPegawai && r.pegawaiId !== currentPegawai.id) return false;
      if (filterStatus !== 'ALL' && r.status !== filterStatus) return false;
      return true;
    });
  }, [presensi, selectedDate, isAdmin, currentPegawai, filterStatus]);

  const allDay = presensi.filter((r) => r.tanggal === selectedDate);
  const kpiSource = isAdmin
    ? allDay
    : presensi.filter((r) => currentPegawai && r.pegawaiId === currentPegawai.id);
  const hadirCount = kpiSource.filter((r) => r.status === 'hadir').length;
  const lateCount = kpiSource.filter((r) => r.status === 'terlambat').length;
  const cutiIzinCount = kpiSource.filter((r) => ['cuti', 'izin', 'sakit'].includes(r.status)).length;
  const dlCount = kpiSource.filter((r) => r.status === 'dinas_luar').length;

  const handleLocateGps = () => {
    if (!navigator.geolocation) {
      setCoords({ lat: settings.latSekolah, lng: settings.lngSekolah });
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsLoading(false);
      },
      () => {
        setCoords({ lat: settings.latSekolah + 0.0001, lng: settings.lngSekolah + 0.0001 });
        setGpsLoading(false);
      },
      { timeout: 4000 }
    );
  };

  return (
    <div className="space-y-6">
      <div className="banner-gradient rounded-2xl p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[#F2B705] uppercase tracking-wider mb-1">
            Presensi & Jadwal • Geofence {settings.radiusGeofenceMeter}m
          </div>
          <h1 className="font-display text-2xl font-bold">Rekap Presensi GPS & Jam Kerja</h1>
          <p className="text-xs text-blue-100 mt-1">
            Validasi kehadiran real-time radius {settings.radiusGeofenceMeter} meter di lingkungan {settings.namaSekolah}.
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() =>
              exportToCsv(
                `presensi_${selectedDate}.csv`,
                ['Tanggal', 'Nama', 'NIP', 'Jam Masuk', 'Jam Pulang', 'Status', 'Terlambat (mnt)'],
                dayRecords.map((r) => {
                  const pg = pegawai.find((p) => p.id === r.pegawaiId);
                  return [
                    r.tanggal,
                    pg ? formatNamaLengkap(pg) : r.pegawaiId,
                    pg?.nip || '-',
                    r.jamMasuk || '-',
                    r.jamPulang || '-',
                    r.status,
                    r.menitTerlambat,
                  ];
                })
              )
            }
            className="px-4 py-2.5 rounded-lg bg-[#F2B705] text-[#0B1528] text-xs font-semibold flex items-center gap-2 w-fit"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor CSV</span>
          </button>
        )}
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title={isAdmin ? 'Total Terdaftar' : 'Catatan Presensi Saya'}
          value={isAdmin ? pegawai.length : kpiSource.length}
          icon={<Users className="w-5 h-5" />}
        />
        <MetricCard
          title="Tepat Waktu"
          value={hadirCount}
          icon={<CheckCircle2 className="w-5 h-5" />}
          iconBg="bg-[#E8F8F0] text-[#167A45]"
        />
        <MetricCard
          title="Terlambat"
          value={lateCount}
          icon={<Clock className="w-5 h-5" />}
          iconBg="bg-[#FEF8E7] text-[#9A6700]"
        />
        <MetricCard
          title="Cuti / Izin / DL"
          value={cutiIzinCount + dlCount}
          icon={<AlertTriangle className="w-5 h-5" />}
          iconBg="bg-[#EEF5FC] text-[#0B4F9E]"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Table 8 cols */}
        <div className="lg:col-span-8 space-y-4">
          <div className="card-elevated p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="h-9 px-3 text-xs rounded-lg border border-[#CBD5E1]"
              />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="h-9 px-3 text-xs rounded-lg border border-[#CBD5E1] bg-white"
              >
                <option value="ALL">Semua Status</option>
                <option value="hadir">Hadir</option>
                <option value="terlambat">Terlambat</option>
                <option value="cuti">Cuti</option>
                <option value="dinas_luar">Dinas Luar</option>
              </select>
            </div>
            <span className="text-xs text-[#5B6B7C]">
              Jam Kerja: {settings.jamMasuk} – {settings.jamPulang} WIB
            </span>
          </div>

          <div className="card-elevated overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#5B6B7C] uppercase">
                    <th className="py-3 px-4">Pegawai</th>
                    <th className="py-3 px-4">Masuk</th>
                    <th className="py-3 px-4">Pulang</th>
                    <th className="py-3 px-4">Validasi GPS</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-sm">
                  {dayRecords.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-xs text-[#5B6B7C]">
                        Belum ada catatan presensi untuk tanggal ini.
                      </td>
                    </tr>
                  ) : (
                    dayRecords.map((r) => {
                      const pg = pegawai.find((p) => p.id === r.pegawaiId);
                      return (
                        <tr key={r.id} className="hover:bg-[#F8FAFC]">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-[#EEF4FF] text-[#0B4F9E] text-xs font-bold flex items-center justify-center">
                                {pg ? getInisial(pg.nama) : 'PG'}
                              </div>
                              <div>
                                <div className="text-xs font-semibold text-[#1F2A37]">
                                  {pg ? formatNamaLengkap(pg) : r.pegawaiId}
                                </div>
                                <div className="text-[11px] text-[#5B6B7C]">{pg?.jabatan}</div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs font-semibold tabular-nums">
                            {r.jamMasuk ?? '-'}
                            {r.menitTerlambat > 0 && (
                              <div className="text-[10px] text-[#C53030]">+{r.menitTerlambat} mnt</div>
                            )}
                          </td>
                          <td className="py-3 px-4 text-xs tabular-nums">{r.jamPulang ?? '-'}</td>
                          <td className="py-3 px-4 text-xs">
                            {r.jarakMeter !== undefined ? (
                              <span className="text-[#167A45] font-medium">{r.jarakMeter}m dari pusat</span>
                            ) : (
                              <span className="text-[#5B6B7C]">{r.keterangan ?? '-'}</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <StatusBadge
                              tone={
                                r.status === 'hadir'
                                  ? 'success'
                                  : r.status === 'terlambat'
                                  ? 'warning'
                                  : r.status === 'dinas_luar' || r.status === 'cuti'
                                  ? 'info'
                                  : 'danger'
                              }
                            >
                              {r.status.replace('_', ' ').toUpperCase()}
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
        </div>

        {/* Geofence Radar & Clock-In Panel 4 cols */}
        <div className="lg:col-span-4 space-y-4">
          <div className="card-elevated p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-[#1F2A37] flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#0B4F9E]" />
                <span>Radar Geofence GPS</span>
              </h2>
              <StatusBadge tone={inRadius ? 'success' : 'danger'}>
                {inRadius ? 'Dalam Radius' : 'Di Luar Radius'}
              </StatusBadge>
            </div>

            {/* Visual Radar */}
            <div className="relative h-44 rounded-xl bg-[#0B1528] flex items-center justify-center overflow-hidden">
              <div className="w-36 h-36 rounded-full border border-emerald-400/30 flex items-center justify-center">
                <div className="w-24 h-24 rounded-full border border-emerald-400/50 flex items-center justify-center">
                  <div className="w-4 h-4 rounded-full bg-[#1E9E5A] ring-4 ring-emerald-400/30" />
                </div>
              </div>
              <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between text-[10px] text-emerald-300 font-mono">
                <span>{coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}</span>
                <span>Jarak: {jarak}m / {settings.radiusGeofenceMeter}m</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleLocateGps}
                className="flex-1 py-2 px-3 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#1F2A37] hover:bg-slate-50 flex items-center justify-center gap-1.5"
              >
                <Navigation className="w-3.5 h-3.5 text-[#0B4F9E]" />
                <span>{gpsLoading ? 'Mencari GPS...' : 'Deteksi Lokasi'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setCoords({
                    lat: settings.latSekolah,
                    lng: settings.lngSekolah,
                  })
                }
                className="py-2 px-2.5 rounded-lg border border-[#CBD5E1] text-xs font-medium text-[#167A45] hover:bg-emerald-50"
              >
                Di Sekolah
              </button>
              <button
                type="button"
                onClick={() =>
                  setCoords({
                    lat: settings.latSekolah + 0.0012,
                    lng: settings.lngSekolah + 0.0012,
                  })
                }
                className="py-2 px-2.5 rounded-lg border border-[#CBD5E1] text-xs font-medium text-[#5B6B7C] hover:bg-slate-50"
              >
                Simulasi Luar
              </button>
            </div>

            {currentPegawai && (
              <div className="pt-2 border-t border-[#E2E8F0] space-y-2">
                {!myRecord?.jamMasuk ? (
                  <button
                    type="button"
                    disabled={!inRadius}
                    onClick={() => clockIn(currentPegawai.id, coords.lat, coords.lng, jarak)}
                    className="w-full py-2.5 rounded-lg bg-[#1E9E5A] hover:bg-[#167A45] disabled:opacity-40 text-white text-xs font-semibold"
                  >
                    Presensi Masuk Sekarang
                  </button>
                ) : !myRecord.jamPulang ? (
                  <button
                    type="button"
                    disabled={!inRadius}
                    onClick={() => clockOut(currentPegawai.id)}
                    className="w-full py-2.5 rounded-lg bg-[#0B4F9E] hover:bg-[#083A75] disabled:opacity-40 text-white text-xs font-semibold"
                  >
                    Presensi Pulang Sekarang
                  </button>
                ) : (
                  <div className="p-3 rounded-lg bg-[#E8F8F0] text-xs text-[#167A45] font-semibold text-center">
                    Presensi hari ini selesai ({myRecord.jamMasuk} – {myRecord.jamPulang})
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
