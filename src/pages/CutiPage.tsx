import React, { useMemo, useState } from 'react';
import { CalendarPlus, Check, Printer, X } from 'lucide-react';
import { useSimpeg } from '../context/SimpegContext';
import { ModalDialog, QrCodeSvg, StatusBadge } from '../components/ui/Primitives';
import { JenisCuti } from '../types/simpeg';
import {
  formatNamaLengkap,
  formatTanggalId,
  hitungHariKerja,
} from '../utils/kepegawaian';

export const CutiPage: React.FC = () => {
  const {
    currentUser,
    currentPegawai,
    pegawai,
    cuti,
    perubahanData,
    hariLibur,
    settings,
    submitCuti,
    processCuti,
    processPerubahanData,
  } = useSimpeg();

  const isAdmin = currentUser?.role !== 'user';
  const [modalOpen, setModalOpen] = useState(false);
  const [jenisCuti, setJenisCuti] = useState<JenisCuti>('Tahunan');
  const [mulai, setMulai] = useState('2026-12-21');
  const [selesai, setSelesai] = useState('2026-12-23');
  const [alasan, setAlasan] = useState('');
  const [alamat, setAlamat] = useState('Kota Tangerang');
  const [error, setError] = useState('');
  const [printCutiId, setPrintCutiId] = useState<string | null>(null);

  const holidayDates = hariLibur.map((h) => h.tanggal);
  const hariKerja = useMemo(
    () => hitungHariKerja(mulai, selesai, holidayDates),
    [mulai, selesai, holidayDates]
  );

  const targetPegawaiId = currentPegawai?.id ?? pegawai[0]?.id ?? '';
  const usedTahunan = cuti
    .filter((c) => c.pegawaiId === targetPegawaiId && c.status === 'disetujui' && c.jenisCuti === 'Tahunan')
    .reduce((acc, c) => acc + c.jumlahHariKerja, 0);
  const sisaKuota = Math.max(0, settings.kuotaCutiTahunan - usedTahunan);

  const visibleCuti = cuti.filter((c) => isAdmin || c.pegawaiId === targetPegawaiId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (hariKerja <= 0) {
      setError('Rentang tanggal tidak memiliki hari kerja efektif.');
      return;
    }
    if (jenisCuti === 'Tahunan' && hariKerja > sisaKuota) {
      setError(`Saldo cuti tahunan tidak mencukupi (tersisa ${sisaKuota} hari).`);
      return;
    }
    const res = submitCuti({
      pegawaiId: targetPegawaiId,
      jenisCuti,
      tanggalMulai: mulai,
      tanggalSelesai: selesai,
      jumlahHariKerja: hariKerja,
      alasan,
      alamatSelamaCuti: alamat,
    });
    if (!res.ok) {
      setError(res.error ?? 'Gagal mengajukan cuti.');
      return;
    }
    setAlasan('');
    setError('');
    setModalOpen(false);
  };

  const printTarget = cuti.find((c) => c.id === printCutiId);
  const printPegawai = printTarget ? pegawai.find((p) => p.id === printTarget.pegawaiId) : null;

  return (
    <div className="space-y-6">
      <div className="banner-gradient rounded-2xl p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[#F2B705] uppercase tracking-wider mb-1">
            Layanan ASN • Peraturan BKN 24/2017
          </div>
          <h1 className="font-display text-2xl font-bold">Pengajuan Cuti, Izin & Perubahan Data</h1>
          <p className="text-xs text-blue-100 mt-1">
            Sisa kuota cuti tahunan Anda: <strong className="text-[#F2B705]">{sisaKuota} hari kerja</strong> (otomatis mengecualikan akhir pekan & hari libur).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 rounded-lg bg-[#F2B705] text-[#0B1528] text-xs font-semibold flex items-center gap-2 w-fit"
        >
          <CalendarPlus className="w-4 h-4" />
          <span>Ajukan Cuti Baru</span>
        </button>
      </div>

      {/* Daftar Pengajuan Cuti */}
      <div className="card-elevated overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0]">
          <h2 className="font-display text-base font-semibold text-[#1F2A37]">
            Daftar Pengajuan Cuti
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#5B6B7C] uppercase">
                <th className="py-3 px-4">Pegawai</th>
                <th className="py-3 px-4">Jenis & Periode</th>
                <th className="py-3 px-4">Alasan</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {visibleCuti.map((c) => {
                const pg = pegawai.find((p) => p.id === c.pegawaiId);
                return (
                  <tr key={c.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4 text-xs font-semibold text-[#1F2A37]">
                      {pg ? formatNamaLengkap(pg) : c.pegawaiId}
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-xs font-semibold text-[#1F2A37]">
                        Cuti {c.jenisCuti} ({c.jumlahHariKerja} hari kerja)
                      </div>
                      <div className="text-[11px] text-[#5B6B7C]">
                        {formatTanggalId(c.tanggalMulai)} s.d. {formatTanggalId(c.tanggalSelesai)}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#5B6B7C] max-w-xs">{c.alasan}</td>
                    <td className="py-3 px-4">
                      <StatusBadge
                        tone={
                          c.status === 'disetujui'
                            ? 'success'
                            : c.status === 'ditolak'
                            ? 'danger'
                            : 'warning'
                        }
                      >
                        {c.status.toUpperCase()}
                      </StatusBadge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex gap-1.5">
                        {isAdmin && c.status === 'diajukan' && (
                          <>
                            <button
                              type="button"
                              onClick={() => processCuti(c.id, 'disetujui', 'Disetujui Admin TU')}
                              className="px-2.5 py-1 rounded-lg bg-[#1E9E5A] text-white text-xs font-semibold inline-flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Setujui</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const note = prompt('Catatan penolakan cuti (opsional):');
                                if (note === null) return;
                                processCuti(c.id, 'ditolak', note.trim() || 'Ditolak Admin TU');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[#FDECEC] text-[#C53030] text-xs font-semibold inline-flex items-center gap-1"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Tolak</span>
                            </button>
                          </>
                        )}
                        {c.status === 'disetujui' && (
                          <button
                            type="button"
                            onClick={() => setPrintCutiId(c.id)}
                            className="px-2.5 py-1 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#0B4F9E] inline-flex items-center gap-1"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Surat QR</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Antrean Perubahan Data Mandiri (Admin) */}
      {isAdmin && (
        <div className="card-elevated overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8F0]">
            <h2 className="font-display text-base font-semibold text-[#1F2A37]">
              Usulan Perubahan Data Mandiri Pegawai (M12)
            </h2>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {perubahanData.map((pd) => {
              const pg = pegawai.find((p) => p.id === pd.pegawaiId);
              return (
                <div key={pd.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-[#1F2A37]">
                      {pg ? formatNamaLengkap(pg) : pd.pegawaiId} • {pd.fieldLabel}
                    </div>
                    <div className="text-xs text-[#5B6B7C] mt-0.5">
                      Lama: <span className="line-through">{pd.nilaiLama}</span> → Baru:{' '}
                      <strong className="text-[#0B4F9E]">{pd.nilaiBaru}</strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge
                      tone={pd.status === 'disetujui' ? 'success' : pd.status === 'ditolak' ? 'danger' : 'warning'}
                    >
                      {pd.status}
                    </StatusBadge>
                    {pd.status === 'menunggu' && (
                      <>
                        <button
                          type="button"
                          onClick={() => processPerubahanData(pd.id, 'disetujui')}
                          className="px-3 py-1.5 rounded-lg bg-[#1E9E5A] text-white text-xs font-semibold"
                        >
                          Terapkan
                        </button>
                        <button
                          type="button"
                          onClick={() => processPerubahanData(pd.id, 'ditolak')}
                          className="px-3 py-1.5 rounded-lg bg-[#FDECEC] text-[#C53030] text-xs font-semibold"
                        >
                          Tolak
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal Ajukan Cuti */}
      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Formulir Pengajuan Cuti"
        subtitle={`Saldo cuti tahunan tersedia: ${sisaKuota} hari kerja`}
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-[#CBD5E1] text-xs font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              form="form-cuti"
              className="px-4 py-2 rounded-lg bg-[#0B4F9E] text-white text-xs font-semibold"
            >
              Kirim Pengajuan
            </button>
          </>
        }
      >
        <form id="form-cuti" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Jenis Cuti</label>
            <select
              value={jenisCuti}
              onChange={(e) => setJenisCuti(e.target.value as JenisCuti)}
              className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white"
            >
              <option value="Tahunan">Cuti Tahunan</option>
              <option value="Sakit">Cuti Sakit</option>
              <option value="Alasan Penting">Cuti Alasan Penting</option>
              <option value="Besar">Cuti Besar</option>
              <option value="Melahirkan">Cuti Melahirkan</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Tanggal Mulai</label>
              <input
                type="date"
                value={mulai}
                onChange={(e) => setMulai(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Tanggal Selesai</label>
              <input
                type="date"
                value={selesai}
                onChange={(e) => setSelesai(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[#EEF5FC] text-xs text-[#0B4F9E] font-semibold">
            Durasi Efektif: {hariKerja} hari kerja (Sabtu/Minggu & hari libur dikecualikan)
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Alasan Cuti *</label>
            <textarea
              required
              rows={2}
              value={alasan}
              onChange={(e) => setAlasan(e.target.value)}
              className="w-full p-3 text-sm rounded-lg border border-[#CBD5E1]"
              placeholder="Tuliskan alasan pengajuan cuti..."
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Alamat Selama Cuti</label>
            <input
              type="text"
              value={alamat}
              onChange={(e) => setAlamat(e.target.value)}
              className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
            />
          </div>
          {error && (
            <div className="p-3 rounded-lg bg-[#FDECEC] text-xs text-[#C53030] font-medium">{error}</div>
          )}
        </form>
      </ModalDialog>

      {/* Modal Surat Cuti QR */}
      <ModalDialog
        open={Boolean(printTarget)}
        onClose={() => setPrintCutiId(null)}
        title="Surat Izin Cuti Resmi Ber-QR"
        footer={
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-lg bg-[#0B4F9E] text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Surat</span>
          </button>
        }
      >
        {printTarget && printPegawai && (
          <div className="print-sheet p-6 border border-[#E2E8F0] rounded-xl bg-white space-y-4 text-sm">
            <div className="text-center border-b-2 border-[#1F2A37] pb-3">
              <div className="font-display font-bold text-base uppercase">
                PEMERINTAH PROVINSI BANTEN • DINAS PENDIDIKAN
              </div>
              <div className="font-display font-bold text-lg text-[#0B4F9E]">{settings.namaSekolah}</div>
              <div className="text-xs text-[#5B6B7C]">{settings.alamatSekolah}</div>
            </div>
            <div className="text-center">
              <div className="font-bold underline">SURAT IZIN CUTI {printTarget.jenisCuti.toUpperCase()}</div>
              <div className="text-xs">Nomor: {printTarget.nomorSurat ?? '850/CT-SMK3/2026'}</div>
            </div>
            <p className="text-xs leading-relaxed">
              Diberikan izin cuti kepada <strong>{formatNamaLengkap(printPegawai)}</strong> (NIP:{' '}
              {printPegawai.nip || '-'}), Jabatan {printPegawai.jabatan}, selama{' '}
              <strong>{printTarget.jumlahHariKerja} hari kerja</strong> terhitung mulai{' '}
              {formatTanggalId(printTarget.tanggalMulai)} s.d. {formatTanggalId(printTarget.tanggalSelesai)}.
            </p>
            <div className="flex items-end justify-between pt-4">
              <div className="flex items-center gap-3">
                <QrCodeSvg value={printTarget.qrToken ?? printTarget.id} size={64} />
                <div className="text-[10px] text-[#5B6B7C]">
                  <div>Terverifikasi Elektronik</div>
                  <div className="font-mono">{printTarget.qrToken}</div>
                </div>
              </div>
              <div className="text-xs text-center">
                <div>{settings.kota}, {formatTanggalId(printTarget.createdAt)}</div>
                <div className="font-semibold mt-8 underline">{settings.kepalaSekolahNama}</div>
                <div className="text-[11px]">NIP. {settings.kepalaSekolahNip}</div>
              </div>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};
