import React, { useState } from 'react';
import { Check, ExternalLink, FileUp, FolderArchive, X } from 'lucide-react';
import { useSimpeg } from '../context/SimpegContext';
import { ModalDialog, StatusBadge } from '../components/ui/Primitives';
import { callGasApi } from '../services/gasApi';
import { formatNamaLengkap, formatTanggalId } from '../utils/kepegawaian';

export const DokumenPage: React.FC = () => {
  const { currentUser, currentPegawai, pegawai, dokumen, gasUrl, addDokumen, verifyDokumen } = useSimpeg();
  const isAdmin = currentUser?.role !== 'user';

  const [filterStatus, setFilterStatus] = useState('ALL');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadPegawaiId, setUploadPegawaiId] = useState(currentPegawai?.id ?? pegawai[0]?.id ?? '');
  const [jenis, setJenis] = useState('SK Kenaikan Pangkat');
  const [nomor, setNomor] = useState('');
  const [tanggal, setTanggal] = useState('2026-12-17');
  const [fileName, setFileName] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [rejectTargetId, setRejectTargetId] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState('');

  const visibleDocs = dokumen.filter((d) => {
    if (!isAdmin && currentPegawai && d.pegawaiId !== currentPegawai.id) return false;
    if (filterStatus !== 'ALL' && d.statusVerifikasi !== filterStatus) return false;
    return true;
  });

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = isAdmin ? (uploadPegawaiId || pegawai[0]?.id) : currentPegawai?.id;
    if (!targetId) return;

    let fileId: string | undefined;
    let fileUrl: string | undefined;

    if (gasUrl && selectedFile) {
      setUploading(true);
      const base64Data = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ''));
        reader.readAsDataURL(selectedFile);
      });
      const res = await callGasApi<{ fileId: string; fileUrl: string }>(
        'uploadFile',
        {
          fileName: selectedFile.name,
          mimeType: selectedFile.type || 'application/pdf',
          base64Data,
        },
        gasUrl
      );
      setUploading(false);
      if (res.ok && res.data) {
        fileId = res.data.fileId;
        fileUrl = res.data.fileUrl;
      }
    }

    addDokumen({
      pegawaiId: targetId,
      jenisDokumen: jenis,
      nomorDokumen: nomor || '-',
      tanggalDokumen: tanggal,
      fileName: fileName || `${jenis.replace(/\s+/g, '_')}.pdf`,
      fileId,
      fileUrl,
    });
    setNomor('');
    setFileName('');
    setSelectedFile(null);
    setUploadOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="banner-gradient rounded-2xl p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[#F2B705] uppercase tracking-wider mb-1">
            Arsip Digital • Verifikasi Berkas
          </div>
          <h1 className="font-display text-2xl font-bold">Dokumen & Arsip Digital Pegawai</h1>
          <p className="text-xs text-blue-100 mt-1">
            Unggah SK, ijazah, sertifikat pendidik, dan pantau status verifikasi Admin TU.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setUploadOpen(true)}
          className="px-4 py-2.5 rounded-lg bg-[#F2B705] text-[#0B1528] text-xs font-semibold flex items-center gap-2 w-fit"
        >
          <FileUp className="w-4 h-4" />
          <span>Unggah Dokumen</span>
        </button>
      </div>

      <div className="card-elevated p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#1F2A37]">
          <FolderArchive className="w-4 h-4 text-[#0B4F9E]" />
          <span>Total Berkas Ditampilkan: {visibleDocs.length}</span>
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="h-9 px-3 text-xs rounded-lg border border-[#CBD5E1] bg-white"
        >
          <option value="ALL">Semua Status</option>
          <option value="menunggu">Menunggu Verifikasi</option>
          <option value="terverifikasi">Terverifikasi</option>
          <option value="ditolak">Ditolak</option>
        </select>
      </div>

      <div className="card-elevated overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#5B6B7C] uppercase">
                <th className="py-3 px-4">Pegawai</th>
                <th className="py-3 px-4">Jenis & Nomor Dokumen</th>
                <th className="py-3 px-4">Berkas</th>
                <th className="py-3 px-4">Status</th>
                {isAdmin && <th className="py-3 px-4 text-right">Verifikasi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {visibleDocs.map((d) => {
                const pg = pegawai.find((p) => p.id === d.pegawaiId);
                return (
                  <tr key={d.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4 text-xs font-semibold text-[#1F2A37]">
                      {pg ? formatNamaLengkap(pg) : d.pegawaiId}
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-xs font-semibold text-[#1F2A37]">{d.jenisDokumen}</div>
                      <div className="text-[11px] text-[#5B6B7C]">
                        No: {d.nomorDokumen} • {formatTanggalId(d.tanggalDokumen)}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#0B4F9E] font-medium">
                      {d.fileUrl ? (
                        <a
                          href={d.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 hover:underline"
                        >
                          <span>{d.fileName}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        d.fileName
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge
                        tone={
                          d.statusVerifikasi === 'terverifikasi'
                            ? 'success'
                            : d.statusVerifikasi === 'ditolak'
                            ? 'danger'
                            : 'warning'
                        }
                      >
                        {d.statusVerifikasi}
                      </StatusBadge>
                      {d.catatanVerifikator && (
                        <div className="text-[11px] text-[#C53030] mt-1">{d.catatanVerifikator}</div>
                      )}
                    </td>
                    {isAdmin && (
                      <td className="py-3 px-4 text-right">
                        {d.statusVerifikasi === 'menunggu' ? (
                          <div className="inline-flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => verifyDokumen(d.id, 'terverifikasi')}
                              className="px-2.5 py-1 rounded-lg bg-[#1E9E5A] text-white text-xs font-semibold inline-flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Validasi</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRejectTargetId(d.id);
                                setRejectNote('');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[#FDECEC] text-[#C53030] text-xs font-semibold inline-flex items-center gap-1"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Tolak</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-[#5B6B7C]">Selesai</span>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <ModalDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Unggah Dokumen Kepegawaian"
        subtitle="Status awal menunggu verifikasi Admin TU"
        footer={
          <>
            <button
              type="button"
              onClick={() => setUploadOpen(false)}
              className="px-4 py-2 rounded-lg border border-[#CBD5E1] text-xs font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              form="form-upload-doc"
              disabled={uploading}
              className="px-4 py-2 rounded-lg bg-[#0B4F9E] text-white text-xs font-semibold disabled:opacity-50"
            >
              {uploading ? 'Mengunggah ke Drive...' : 'Unggah Berkas'}
            </button>
          </>
        }
      >
        <form id="form-upload-doc" onSubmit={handleUpload} className="space-y-4">
          {isAdmin && (
            <div>
              <label className="block text-xs font-semibold mb-1">Pegawai</label>
              <select
                value={uploadPegawaiId}
                onChange={(e) => setUploadPegawaiId(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white"
              >
                {pegawai.map((p) => (
                  <option key={p.id} value={p.id}>
                    {formatNamaLengkap(p)}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold mb-1">Jenis Dokumen</label>
            <select
              value={jenis}
              onChange={(e) => setJenis(e.target.value)}
              className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white"
            >
              <option>SK Kenaikan Pangkat</option>
              <option>SK KGB Terakhir</option>
              <option>Ijazah & Transkrip</option>
              <option>Sertifikat Pendidik</option>
              <option>SK CPNS / PNS / PPPK</option>
              <option>Sertifikat Diklat / Workshop</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Nomor Dokumen / SK</label>
            <input
              type="text"
              required
              value={nomor}
              onChange={(e) => setNomor(e.target.value)}
              className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              placeholder="Contoh: 823.3/112-BKD/2026"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Tanggal Dokumen</label>
            <input
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Pilih File (PDF / JPG)</label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null;
                setSelectedFile(f);
                setFileName(f?.name ?? '');
              }}
              className="w-full text-xs"
            />
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        open={Boolean(rejectTargetId)}
        onClose={() => setRejectTargetId(null)}
        title="Tolak Verifikasi Berkas"
        subtitle="Tuliskan alasan penolakan agar pegawai dapat mengunggah ulang"
        footer={
          <>
            <button
              type="button"
              onClick={() => setRejectTargetId(null)}
              className="px-4 py-2 rounded-lg border border-[#CBD5E1] text-xs font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              form="form-reject-doc"
              className="px-4 py-2 rounded-lg bg-[#C53030] text-white text-xs font-semibold"
            >
              Konfirmasi Tolak
            </button>
          </>
        }
      >
        <form
          id="form-reject-doc"
          onSubmit={(e) => {
            e.preventDefault();
            if (!rejectTargetId) return;
            verifyDokumen(rejectTargetId, 'ditolak', rejectNote.trim() || 'Berkas perlu diperbaiki');
            setRejectTargetId(null);
            setRejectNote('');
          }}
          className="space-y-3"
        >
          <label className="block text-xs font-semibold">Alasan Penolakan *</label>
          <textarea
            required
            rows={3}
            value={rejectNote}
            onChange={(e) => setRejectNote(e.target.value)}
            placeholder="Contoh: Scan SK buram / nomor SK tidak terbaca"
            className="w-full p-3 text-sm rounded-lg border border-[#CBD5E1]"
          />
        </form>
      </ModalDialog>
    </div>
  );
};
