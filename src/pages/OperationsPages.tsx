import React, { useEffect, useState } from 'react';
import {
  Cloud,
  Download,
  FileText,
  KeyRound,
  Mail,
  Plus,
  RotateCcw,
  Save,
  Send,
  ShieldAlert,
  UploadCloud,
} from 'lucide-react';
import { useSimpeg } from '../context/SimpegContext';
import { QrCodeSvg, StatusBadge } from '../components/ui/Primitives';
import { UserAccount, UserRole } from '../types/simpeg';
import { formatNamaLengkap, formatTanggalId, isMessageVisibleToUser } from '../utils/kepegawaian';

export const SuratPesanPage: React.FC<{ mode: 'surat' | 'pesan' }> = ({ mode }) => {
  const {
    currentUser,
    currentPegawai,
    pegawai,
    surat,
    pesan,
    settings,
    addSurat,
    addPesan,
    markPesanRead,
  } = useSimpeg();
  const isAdmin = currentUser?.role !== 'user';

  const [jenisSurat, setJenisSurat] = useState('Surat Tugas');
  const [nomorSurat, setNomorSurat] = useState(`800/${Math.floor(150 + Math.random() * 100)}-SMKN3/2026`);
  const [perihal, setPerihal] = useState('');
  const [pegawaiId, setPegawaiId] = useState(pegawai[0]?.id ?? '');

  const [penerimaPesan, setPenerimaPesan] = useState('Semua Pegawai');
  const [judulPesan, setJudulPesan] = useState('');
  const [isiPesan, setIsiPesan] = useState('');

  const visibleSurat = isAdmin
    ? surat
    : surat.filter((s) => !s.pegawaiId || (currentPegawai && s.pegawaiId === currentPegawai.id));
  const visiblePesan = pesan.filter((p) => isMessageVisibleToUser(p, currentUser, currentPegawai));

  if (mode === 'surat') {
    return (
      <div className="space-y-6">
        <div className="banner-gradient rounded-2xl p-6 text-white">
          <div className="text-xs font-semibold text-[#F2B705] uppercase tracking-wider mb-1">
            Surat & SK Resmi (M14)
          </div>
          <h1 className="font-display text-2xl font-bold">Arsip SK & Penomoran Surat Ber-QR</h1>
          <p className="text-xs text-blue-100 mt-1">
            {isAdmin
              ? 'Penerbitan surat tugas, SK pembagian tugas, dan arsip surat keluar dengan verifikasi QR.'
              : 'Daftar surat tugas, SK, dan surat izin cuti resmi milik Anda.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className={`${isAdmin ? 'lg:col-span-7' : 'lg:col-span-12'} card-elevated divide-y divide-[#E2E8F0]`}>
            {visibleSurat.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#5B6B7C]">
                Belum ada arsip surat atau SK atas nama Anda.
              </div>
            ) : (
              visibleSurat.map((s) => {
                const pg = pegawai.find((p) => p.id === s.pegawaiId);
                return (
                  <div key={s.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <StatusBadge tone="info">{s.jenisSurat}</StatusBadge>
                        <span className="text-xs font-mono text-[#5B6B7C]">{s.nomorSurat}</span>
                      </div>
                      <div className="text-sm font-semibold text-[#1F2A37] mt-1">{s.perihal}</div>
                      <div className="text-xs text-[#5B6B7C]">
                        {pg ? formatNamaLengkap(pg) : 'Umum'} • {formatTanggalId(s.tanggalSurat)}
                      </div>
                    </div>
                    <QrCodeSvg value={s.qrToken} size={52} />
                  </div>
                );
              })
            )}
          </div>

          {isAdmin && (
            <div className="lg:col-span-5 card-elevated p-5 space-y-3 h-fit">
              <h2 className="font-display text-sm font-semibold text-[#1F2A37] flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#0B4F9E]" />
                <span>Terbitkan Surat / SK Baru</span>
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addSurat({
                    nomorSurat,
                    jenisSurat,
                    perihal,
                    pegawaiId,
                    tanggalSurat: '2026-12-17',
                    penandatangan: settings.kepalaSekolahNama,
                  });
                  setPerihal('');
                  setNomorSurat(`800/${Math.floor(200 + Math.random() * 200)}-SMKN3/2026`);
                }}
                className="space-y-3"
              >
                <select
                  value={jenisSurat}
                  onChange={(e) => setJenisSurat(e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white"
                >
                  <option>Surat Tugas</option>
                  <option>SK Pembagian Tugas</option>
                  <option>Surat Keterangan Kerja</option>
                  <option>SK KGB</option>
                </select>
                <input
                  type="text"
                  required
                  value={nomorSurat}
                  onChange={(e) => setNomorSurat(e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
                  placeholder="Nomor Surat"
                />
                <select
                  value={pegawaiId}
                  onChange={(e) => setPegawaiId(e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white"
                >
                  {pegawai.map((p) => (
                    <option key={p.id} value={p.id}>
                      {formatNamaLengkap(p)}
                    </option>
                  ))}
                </select>
                <textarea
                  required
                  rows={2}
                  value={perihal}
                  onChange={(e) => setPerihal(e.target.value)}
                  className="w-full p-3 text-sm rounded-lg border border-[#CBD5E1]"
                  placeholder="Perihal surat..."
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-[#0B4F9E] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Terbitkan & Generate QR</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="banner-gradient rounded-2xl p-6 text-white">
        <div className="text-xs font-semibold text-[#F2B705] uppercase tracking-wider mb-1">
          Komunikasi Internal (M15)
        </div>
        <h1 className="font-display text-2xl font-bold">Pesan & Pengumuman Sekolah</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          {visiblePesan.length === 0 ? (
            <div className="card-elevated p-6 text-center text-xs text-[#5B6B7C]">
              Belum ada pesan atau pengumuman untuk Anda.
            </div>
          ) : (
            visiblePesan.map((p) => (
              <div
                key={p.id}
                onClick={() => markPesanRead(p.id)}
                className={`card-elevated p-4 cursor-pointer transition-colors ${
                  !p.dibaca ? 'border-l-4 border-l-[#0B4F9E]' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <StatusBadge tone={p.tipe === 'pengumuman' ? 'info' : 'warning'}>
                      {p.tipe}
                    </StatusBadge>
                    <span className="text-xs font-semibold text-[#5B6B7C]">
                      {p.pengirim} → {p.penerimaGrup}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#5B6B7C]">{formatTanggalId(p.tanggal)}</span>
                </div>
                <div className="text-sm font-bold text-[#1F2A37] mt-1.5">{p.judul}</div>
                <p className="text-xs text-[#5B6B7C] mt-1">{p.isi}</p>
              </div>
            ))
          )}
        </div>

        <div className="lg:col-span-5 card-elevated p-5 space-y-3 h-fit">
          <h2 className="font-display text-sm font-semibold text-[#1F2A37] flex items-center gap-2">
            <Mail className="w-4 h-4 text-[#0B4F9E]" />
            <span>Kirim {isAdmin ? 'Pengumuman / Pesan' : 'Pesan ke Admin TU'}</span>
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addPesan({
                tipe: isAdmin && penerimaPesan === 'Semua Pegawai' ? 'pengumuman' : 'pesan',
                pengirim: currentUser?.namaTampilan ?? 'Pegawai',
                penerimaGrup: isAdmin ? penerimaPesan : 'Admin TU',
                judul: judulPesan,
                isi: isiPesan,
              });
              setJudulPesan('');
              setIsiPesan('');
            }}
            className="space-y-3"
          >
            {isAdmin && (
              <select
                value={penerimaPesan}
                onChange={(e) => setPenerimaPesan(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white"
              >
                <option value="Semua Pegawai">Semua Pegawai (Pengumuman)</option>
                {pegawai.map((pg) => {
                  const full = formatNamaLengkap(pg);
                  return (
                    <option key={pg.id} value={full}>
                      Pesan Pribadi: {full}
                    </option>
                  );
                })}
              </select>
            )}
            <input
              type="text"
              required
              value={judulPesan}
              onChange={(e) => setJudulPesan(e.target.value)}
              placeholder="Judul pesan..."
              className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
            />
            <textarea
              required
              rows={3}
              value={isiPesan}
              onChange={(e) => setIsiPesan(e.target.value)}
              placeholder="Isi pesan..."
              className="w-full p-3 text-sm rounded-lg border border-[#CBD5E1]"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#0B4F9E] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Send className="w-4 h-4" />
              <span>Kirim Sekarang</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export const PengaturanPage: React.FC = () => {
  const {
    currentUser,
    settings,
    users,
    pegawai,
    dokumen,
    presensi,
    cuti,
    auditLog,
    gasUrl,
    setGasEndpoint,
    migrateLocalToDrive,
    backupToDrive,
    updateSettings,
    updateUserAccount,
    resetPasswordUser,
    resetDemoData,
  } = useSimpeg();
  const [namaSekolah, setNamaSekolah] = useState(settings.namaSekolah);
  const [radius, setRadius] = useState(settings.radiusGeofenceMeter);
  const [jamMasuk, setJamMasuk] = useState(settings.jamMasuk);
  const [saved, setSaved] = useState(false);
  const [gasInput, setGasInput] = useState(gasUrl);
  const [driveMsg, setDriveMsg] = useState('');
  const [migrating, setMigrating] = useState(false);

  useEffect(() => {
    setNamaSekolah(settings.namaSekolah);
    setRadius(settings.radiusGeofenceMeter);
    setJamMasuk(settings.jamMasuk);
  }, [settings]);

  const handleBackupJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      settings,
      users: users.map(({ password: _p, ...safe }) => safe),
      pegawai,
      dokumen,
      presensi,
      cuti,
      auditLog,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_sid_kepegawaian_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="banner-gradient rounded-2xl p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[#F2B705] uppercase tracking-wider mb-1">
            Super Admin • Konfigurasi & Audit (M27)
          </div>
          <h1 className="font-display text-2xl font-bold">Pengaturan Sistem & Audit Log</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleBackupJson}
            className="px-4 py-2 rounded-lg bg-[#F2B705] text-[#0B1528] text-xs font-semibold flex items-center gap-1.5 w-fit"
          >
            <Download className="w-4 h-4" />
            <span>Backup JSON</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (confirm('Reset seluruh data demo ke kondisi awal?')) resetDemoData();
            }}
            className="px-4 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold flex items-center gap-1.5 w-fit"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Data Demo</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 card-elevated p-5 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#1F2A37]">Identitas & Geofence Sekolah</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateSettings({ namaSekolah, radiusGeofenceMeter: Number(radius), jamMasuk });
              setSaved(true);
              setTimeout(() => setSaved(false), 2500);
            }}
            className="space-y-3"
          >
            <div>
              <label className="block text-xs font-semibold mb-1">Nama Sekolah</label>
              <input
                type="text"
                value={namaSekolah}
                onChange={(e) => setNamaSekolah(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Radius Geofence (meter)</label>
                <input
                  type="number"
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))}
                  className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Jam Masuk</label>
                <input
                  type="time"
                  value={jamMasuk}
                  onChange={(e) => setJamMasuk(e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-lg bg-[#0B4F9E] text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>{saved ? 'Tersimpan!' : 'Simpan Pengaturan'}</span>
            </button>
          </form>
        </div>

        <div className="lg:col-span-6 card-elevated p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-[#1F2A37]">Manajemen Akun Pengguna</h2>
          <div className="divide-y divide-[#E2E8F0]">
            {users.map((u) => {
              const isSelf = u.id === currentUser?.id;
              return (
                <div key={u.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-[#1F2A37]">{u.namaTampilan}</div>
                    <div className="text-[11px] text-[#5B6B7C]">
                      @{u.username} • {u.status}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <select
                      disabled={isSelf}
                      value={u.role}
                      onChange={(e) => updateUserAccount(u.id, { role: e.target.value as UserRole })}
                      className="h-8 px-2 text-xs rounded-lg border border-[#CBD5E1] bg-white disabled:opacity-50"
                      aria-label={`Peran ${u.username}`}
                    >
                      <option value="super_admin">super_admin</option>
                      <option value="admin">admin</option>
                      <option value="user">user</option>
                    </select>
                    <select
                      disabled={isSelf}
                      value={u.status}
                      onChange={(e) =>
                        updateUserAccount(u.id, { status: e.target.value as UserAccount['status'] })
                      }
                      className="h-8 px-2 text-xs rounded-lg border border-[#CBD5E1] bg-white disabled:opacity-50"
                      aria-label={`Status ${u.username}`}
                    >
                      <option value="aktif">aktif</option>
                      <option value="nonaktif">nonaktif</option>
                      <option value="terkunci">terkunci</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        resetPasswordUser(u.id, '123');
                        alert(`Password ${u.username} direset ke: 123`);
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-medium inline-flex items-center gap-1"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Reset PW</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Koneksi & Migrasi Google Drive (GAS) */}
      <div className="card-elevated p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#1F2A37] flex items-center gap-2">
              <Cloud className="w-5 h-5 text-[#0B4F9E]" />
              <span>Koneksi & Migrasi Database Google Drive (Apps Script)</span>
            </h2>
            <p className="text-xs text-[#5B6B7C] mt-0.5">
              Hubungkan aplikasi ke Google Apps Script Web App (/exec) untuk menyimpan database di Google Sheets dan berkas/backup di Google Drive.
            </p>
          </div>
          <StatusBadge tone={gasUrl ? 'success' : 'neutral'}>
            {gasUrl ? 'Terhubung ke GAS' : 'Mode Lokal'}
          </StatusBadge>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="url"
            value={gasInput}
            onChange={(e) => setGasInput(e.target.value)}
            placeholder="https://script.google.com/macros/s/.../exec"
            className="flex-1 h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
          />
          <button
            type="button"
            onClick={() => {
              setGasEndpoint(gasInput);
              setDriveMsg(gasInput.trim() ? 'URL Google Apps Script disimpan.' : 'Kembali ke Mode Lokal.');
            }}
            className="px-4 py-2 rounded-lg bg-[#0B4F9E] text-white text-xs font-semibold"
          >
            Simpan URL
          </button>
          <button
            type="button"
            disabled={migrating || !gasUrl}
            onClick={async () => {
              setMigrating(true);
              setDriveMsg('Mengirim seluruh data ke Google Sheets & Drive...');
              const res = await migrateLocalToDrive();
              setMigrating(false);
              setDriveMsg(res.ok ? 'Migrasi ke Google Drive berhasil!' : `Gagal: ${res.error}`);
            }}
            className="px-4 py-2 rounded-lg bg-[#1E9E5A] disabled:opacity-40 text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <UploadCloud className="w-4 h-4" />
            <span>{migrating ? 'Memigrasikan...' : 'Migrasi Data ke Drive'}</span>
          </button>
          <button
            type="button"
            disabled={!gasUrl}
            onClick={async () => {
              setDriveMsg('Membuat snapshot backup di Google Drive...');
              const res = await backupToDrive();
              setDriveMsg(res.ok ? `Backup tersimpan: ${res.fileName}` : `Gagal: ${res.error}`);
            }}
            className="px-4 py-2 rounded-lg border border-[#CBD5E1] disabled:opacity-40 text-xs font-semibold text-[#1F2A37]"
          >
            Backup ke Drive
          </button>
        </div>
        {driveMsg && (
          <div className="p-3 rounded-lg bg-[#EEF5FC] text-xs font-medium text-[#0B4F9E]">{driveMsg}</div>
        )}
      </div>

      {/* Audit Log */}
      <div className="card-elevated overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-[#0B4F9E]" />
          <h2 className="font-display text-base font-semibold text-[#1F2A37]">Audit Log Aktivitas</h2>
        </div>
        <div className="divide-y divide-[#E2E8F0] max-h-72 overflow-y-auto">
          {auditLog.map((log) => (
            <div key={log.id} className="px-5 py-2.5 flex items-center justify-between text-xs">
              <div>
                <span className="font-semibold text-[#0B4F9E]">{log.actor}</span>{' '}
                <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">{log.action}</span>{' '}
                <span className="text-[#1F2A37]">{log.detail}</span>
              </div>
              <span className="text-[11px] text-[#5B6B7C] tabular-nums">{log.timestamp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
