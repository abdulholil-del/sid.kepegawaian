import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  Briefcase,
  Calendar,
  CreditCard,
  Edit3,
  FileText,
  GraduationCap,
  Printer,
  User,
} from 'lucide-react';
import { useSimpeg } from '../context/SimpegContext';
import { ModalDialog, StatusBadge } from '../components/ui/Primitives';
import { DigitalIdCard } from '../components/pegawai/DigitalIdCard';
import { PegawaiFormModal } from '../components/pegawai/PegawaiFormModal';
import { Pegawai } from '../types/simpeg';
import {
  formatNamaLengkap,
  formatTanggalId,
  getInisial,
  hitungBupTanggal,
  hitungJatuhTempoKgb,
  hitungJatuhTempoPangkat,
  hitungKelengkapanSkor,
  hitungMasaKerjaTahun,
} from '../utils/kepegawaian';

export const ProfilPegawaiPage: React.FC<{
  pegawaiId?: string;
  onBack?: () => void;
}> = ({ pegawaiId, onBack }) => {
  const {
    currentUser,
    currentPegawai,
    pegawai,
    dokumen,
    riwayat,
    settings,
    updatePegawai,
    submitPerubahanData,
  } = useSimpeg();

  const isAdmin = currentUser?.role !== 'user';
  const target = isAdmin
    ? pegawai.find((p) => p.id === pegawaiId) ?? currentPegawai ?? pegawai[0]
    : currentPegawai;

  const [tab, setTab] = useState<'identitas' | 'kepegawaian' | 'karier' | 'dokumen'>('identitas');
  const [editOpen, setEditOpen] = useState(false);
  const [reqField, setReqField] = useState<keyof Pegawai>('noHp');
  const [reqValue, setReqValue] = useState('');
  const [cardModalOpen, setCardModalOpen] = useState(false);

  if (!target) return null;

  const CHANGEABLE_FIELDS: { key: keyof Pegawai; label: string }[] = [
    { key: 'noHp', label: 'Nomor HP / WhatsApp' },
    { key: 'email', label: 'Email' },
    { key: 'alamat', label: 'Alamat Domisili' },
    { key: 'statusPerkawinan', label: 'Status Perkawinan' },
    { key: 'pendidikanTerakhir', label: 'Pendidikan Terakhir' },
    { key: 'bank', label: 'Nama Bank' },
    { key: 'noRekening', label: 'Nomor Rekening' },
    { key: 'npwp', label: 'NPWP' },
  ];

  const myDocs = dokumen.filter((d) => d.pegawaiId === target.id);
  const myRiwayat = riwayat.filter((r) => r.pegawaiId === target.id);
  const verifiedDocs = myDocs.filter((d) => d.statusVerifikasi === 'terverifikasi').length;
  const skor = hitungKelengkapanSkor(target, verifiedDocs);

  const handleRequestChange = (e: React.FormEvent) => {
    e.preventDefault();
    const meta = CHANGEABLE_FIELDS.find((f) => f.key === reqField);
    const oldVal = String(target[reqField] ?? '');
    if (!reqValue.trim() || reqValue.trim() === oldVal) {
      alert('Masukkan nilai baru yang berbeda dari data saat ini.');
      return;
    }
    submitPerubahanData({
      pegawaiId: target.id,
      field: reqField,
      fieldLabel: meta?.label ?? String(reqField),
      nilaiLama: oldVal,
      nilaiBaru: reqValue.trim(),
    });
    alert('Usulan perubahan data telah dikirim ke Admin TU untuk verifikasi.');
    setEditOpen(false);
  };

  return (
    <div className="space-y-6">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B4F9E] hover:underline no-print"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Data Guru & Tendik</span>
        </button>
      )}

      {/* Hero Profile Card */}
      <div className="card-elevated overflow-hidden">
        <div className="h-24 banner-gradient px-6 flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <StatusBadge tone="success">{target.statusKepegawaian} Aktif</StatusBadge>
            <StatusBadge tone="info">Terverifikasi</StatusBadge>
          </div>
          <span className="text-xs font-mono bg-white/15 px-3 py-1 rounded-full">
            ID: {target.id.toUpperCase()}
          </span>
        </div>

        <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 -mt-8">
          <div className="flex items-end gap-4">
            <div className="w-20 h-20 rounded-2xl bg-[#0B4F9E] border-4 border-white text-white font-display text-2xl font-bold flex items-center justify-center shadow-md shrink-0">
              {getInisial(target.nama)}
            </div>
            <div className="pt-8 md:pt-4">
              <h1 className="font-display text-xl font-bold text-[#1F2A37]">
                {formatNamaLengkap(target)}
              </h1>
              <div className="text-xs text-[#5B6B7C] tabular-nums mt-0.5">
                NIP: {target.nip || '-'} • NUPTK: {target.nuptk || '-'} • NIK: {target.nik}
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                <StatusBadge tone="info">{target.jabatan}</StatusBadge>
                <StatusBadge tone="neutral">{target.golonganRuang || 'Non-Golongan'}</StatusBadge>
                <StatusBadge tone="warning">{target.unitKerja}</StatusBadge>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <div className="px-3.5 py-2 rounded-xl bg-[#E8F8F0] border border-[#BBEBD0] text-center">
              <div className="font-display text-lg font-bold text-[#167A45] leading-none">{skor}%</div>
              <div className="text-[10px] font-semibold text-[#167A45] mt-0.5">Kelengkapan</div>
            </div>
            <button
              type="button"
              onClick={() => setCardModalOpen(true)}
              className="px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#1F2A37] hover:bg-slate-50 flex items-center gap-1.5"
            >
              <CreditCard className="w-4 h-4 text-[#0B4F9E]" />
              <span>Kartu Digital</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setReqField('noHp');
                setReqValue(target.noHp);
                setEditOpen(true);
              }}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B4F9E] text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Edit3 className="w-4 h-4" />
              <span>{isAdmin ? 'Edit Data' : 'Ajukan Ubah Data'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-2 no-print">
        {[
          { key: 'identitas' as const, label: 'Identitas & Biodata', icon: <User className="w-4 h-4" /> },
          { key: 'kepegawaian' as const, label: 'Kepegawaian & Beban Kerja', icon: <Briefcase className="w-4 h-4" /> },
          { key: 'karier' as const, label: 'Riwayat Pangkat & KGB', icon: <Award className="w-4 h-4" /> },
          { key: 'dokumen' as const, label: `Dokumen & Arsip (${myDocs.length})`, icon: <FileText className="w-4 h-4" /> },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors ${
              tab === t.key
                ? 'bg-[#0B4F9E] text-white'
                : 'bg-white text-[#5B6B7C] border border-[#E2E8F0] hover:text-[#1F2A37]'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Main Content + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {tab === 'identitas' && (
            <div className="card-elevated p-6 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
              <div>
                <div className="text-[11px] font-semibold text-[#5B6B7C] uppercase">Tempat, Tanggal Lahir</div>
                <div className="font-semibold text-[#1F2A37] mt-0.5">
                  {target.tempatLahir || '-'}, {formatTanggalId(target.tanggalLahir)}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-semibold text-[#5B6B7C] uppercase">Jenis Kelamin & Agama</div>
                <div className="font-semibold text-[#1F2A37] mt-0.5">
                  {target.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'} • {target.agama}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-semibold text-[#5B6B7C] uppercase">Status Perkawinan</div>
                <div className="font-semibold text-[#1F2A37] mt-0.5">{target.statusPerkawinan}</div>
              </div>
              <div>
                <div className="text-[11px] font-semibold text-[#5B6B7C] uppercase">No. Karpeg / NPWP</div>
                <div className="font-semibold text-[#1F2A37] mt-0.5 tabular-nums">
                  {target.noKarpeg || '-'} • {target.npwp || '-'}
                </div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-[11px] font-semibold text-[#5B6B7C] uppercase">Alamat Domisili</div>
                <div className="font-semibold text-[#1F2A37] mt-0.5">{target.alamat || '-'}</div>
              </div>
              <div>
                <div className="text-[11px] font-semibold text-[#5B6B7C] uppercase">Kontak & Email</div>
                <div className="font-semibold text-[#1F2A37] mt-0.5">{target.noHp || '-'}</div>
                <div className="text-xs text-[#5B6B7C]">{target.email || '-'}</div>
              </div>
              <div>
                <div className="text-[11px] font-semibold text-[#5B6B7C] uppercase">Rekening Penggajian</div>
                <div className="font-semibold text-[#1F2A37] mt-0.5">{target.bank}</div>
                <div className="text-xs text-[#5B6B7C] tabular-nums">{target.noRekening || '-'}</div>
              </div>
            </div>
          )}

          {tab === 'kepegawaian' && (
            <div className="card-elevated p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-[#EEF4FF]">
                <div className="text-[11px] font-semibold text-[#5B6B7C] uppercase">TMT CPNS / Awal</div>
                <div className="font-display font-bold text-base text-[#1F2A37] mt-1">
                  {formatTanggalId(target.tmtCpns)}
                </div>
                <div className="text-xs text-[#0B4F9E] mt-1">
                  Masa Kerja: {hitungMasaKerjaTahun(target.tmtCpns)} Tahun
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#EEF4FF]">
                <div className="text-[11px] font-semibold text-[#5B6B7C] uppercase">Pangkat / Golongan</div>
                <div className="font-display font-bold text-base text-[#1F2A37] mt-1">
                  {target.golonganRuang || '-'}
                </div>
                <div className="text-xs text-[#5B6B7C] mt-1">
                  TMT: {formatTanggalId(target.tmtPangkat)}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#E8F8F0]">
                <div className="text-[11px] font-semibold text-[#5B6B7C] uppercase">Beban Mengajar</div>
                <div className="font-display font-bold text-base text-[#167A45] mt-1">
                  {target.bebanMengajarJp} Jam / Minggu
                </div>
                <div className="text-xs text-[#167A45] mt-1">
                  {target.bebanMengajarJp >= 24 ? 'Memenuhi syarat TPG' : 'Tenaga / Non-TPG'}
                </div>
              </div>
              <div className="sm:col-span-3 pt-2 border-t border-[#E2E8F0] grid sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-[11px] font-semibold text-[#5B6B7C] uppercase">Mata Pelajaran Utama</div>
                  <div className="font-semibold text-[#1F2A37] mt-0.5">{target.mapelUtama}</div>
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-[#5B6B7C] uppercase">Pendidikan Terakhir</div>
                  <div className="font-semibold text-[#1F2A37] mt-0.5 flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-[#0B4F9E]" />
                    <span>{target.pendidikanTerakhir}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'karier' && (
            <div className="card-elevated p-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-[#1F2A37]">
                Lini Masa Riwayat Karier & Pendidikan
              </h3>
              {myRiwayat.length === 0 ? (
                <p className="text-xs text-[#5B6B7C]">Belum ada riwayat tercatat untuk pegawai ini.</p>
              ) : (
                <div className="space-y-3 border-l-2 border-[#0B4F9E]/30 pl-4 ml-2">
                  {myRiwayat.map((rw) => (
                    <div key={rw.id} className="relative p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#0B4F9E] absolute -left-[22px] top-4" />
                      <div className="flex items-center justify-between gap-2">
                        <StatusBadge tone="info">{rw.jenis.toUpperCase()}</StatusBadge>
                        <span className="text-xs text-[#5B6B7C]">TMT: {formatTanggalId(rw.tmt)}</span>
                      </div>
                      <div className="font-semibold text-sm text-[#1F2A37] mt-1">{rw.judul}</div>
                      <div className="text-xs text-[#5B6B7C]">
                        SK: {rw.nomorSk} • {rw.keterangan}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'dokumen' && (
            <div className="card-elevated p-6 space-y-3">
              <h3 className="font-display text-base font-semibold text-[#1F2A37]">
                Berkas Digital Terarsip
              </h3>
              {myDocs.length === 0 ? (
                <p className="text-xs text-[#5B6B7C]">Belum ada dokumen diunggah.</p>
              ) : (
                myDocs.map((d) => (
                  <div
                    key={d.id}
                    className="p-3.5 rounded-xl border border-[#E2E8F0] flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#1F2A37]">{d.jenisDokumen}</div>
                      <div className="text-xs text-[#5B6B7C]">
                        No: {d.nomorDokumen} • {d.fileName}
                      </div>
                    </div>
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
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar: Digital Card + Career Reminders */}
        <div className="lg:col-span-4 space-y-6">
          <DigitalIdCard pegawai={target} settings={settings} compact />

          <div className="card-elevated p-5 space-y-3">
            <h3 className="font-display text-sm font-semibold text-[#1F2A37] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#0B4F9E]" />
              <span>Pengingat Karier & Pensiun</span>
            </h3>
            <div className="p-3 rounded-xl bg-[#FEF8E7] border border-[#F8DF9C]">
              <div className="text-[11px] font-semibold text-[#9A6700] uppercase">Kenaikan Gaji Berkala (KGB)</div>
              <div className="text-sm font-bold text-[#1F2A37] mt-0.5">
                {formatTanggalId(hitungJatuhTempoKgb(target.tmtKgbTerakhir))}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#EEF5FC] border border-[#C7DDF6]">
              <div className="text-[11px] font-semibold text-[#0B4F9E] uppercase">Estimasi Kenaikan Pangkat</div>
              <div className="text-sm font-bold text-[#1F2A37] mt-0.5">
                {formatTanggalId(hitungJatuhTempoPangkat(target.tmtPangkat))}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="text-[11px] font-semibold text-[#5B6B7C] uppercase">
                Batas Usia Pensiun (BUP {target.jenisPtk === 'guru' ? '60' : '58'} Thn)
              </div>
              <div className="text-sm font-bold text-[#1F2A37] mt-0.5">
                {formatTanggalId(hitungBupTanggal(target))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {isAdmin ? (
        <PegawaiFormModal
          open={editOpen}
          onClose={() => setEditOpen(false)}
          initialData={target}
          onSave={(data) => updatePegawai(target.id, data)}
        />
      ) : (
        <ModalDialog
          open={editOpen}
          onClose={() => setEditOpen(false)}
          title="Ajukan Perubahan Data Mandiri"
          subtitle="Pilih field yang ingin diperbarui • Usulan akan diverifikasi Admin TU"
          footer={
            <>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#CBD5E1] text-xs font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                form="form-edit-profil"
                className="px-4 py-2 rounded-lg bg-[#0B4F9E] text-white text-xs font-semibold"
              >
                Kirim Usulan
              </button>
            </>
          }
        >
          <form id="form-edit-profil" onSubmit={handleRequestChange} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Data yang Ingin Diubah</label>
              <select
                value={reqField}
                onChange={(e) => {
                  const key = e.target.value as keyof Pegawai;
                  setReqField(key);
                  setReqValue(String(target[key] ?? ''));
                }}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white"
              >
                {CHANGEABLE_FIELDS.map((f) => (
                  <option key={f.key} value={f.key}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Nilai Saat Ini</label>
              <input
                type="text"
                disabled
                value={String(target[reqField] ?? '-')}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#E2E8F0] bg-slate-50 text-[#5B6B7C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Nilai Baru *</label>
              <input
                type="text"
                required
                value={reqValue}
                onChange={(e) => setReqValue(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
          </form>
        </ModalDialog>
      )}

      {/* Digital Card Print Modal */}
      <ModalDialog
        open={cardModalOpen}
        onClose={() => setCardModalOpen(false)}
        title="Kartu Pegawai Digital (CR-80)"
        footer={
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-lg bg-[#0B4F9E] text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Kartu</span>
          </button>
        }
      >
        <div className="print-sheet">
          <DigitalIdCard pegawai={target} settings={settings} />
        </div>
      </ModalDialog>
    </div>
  );
};
