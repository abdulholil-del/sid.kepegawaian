import React, { useEffect, useMemo, useState } from 'react';
import {
  CreditCard,
  Download,
  Eye,
  GraduationCap,
  Plus,
  Search,
  Trash2,
  Upload,
  UserCheck,
  Users,
} from 'lucide-react';
import { useSimpeg } from '../context/SimpegContext';
import { MetricCard, ModalDialog, StatusBadge } from '../components/ui/Primitives';
import { Pegawai, StatusKepegawaian } from '../types/simpeg';
import {
  exportToCsv,
  formatNamaLengkap,
  getInisial,
  hitungKelengkapanSkor,
} from '../utils/kepegawaian';
import { PrintCardsA4ModalContent } from '../components/pegawai/DigitalIdCard';

import {
  EMPTY_PEGAWAI_FORM,
  PegawaiFormModal,
} from '../components/pegawai/PegawaiFormModal';

export const PegawaiPage: React.FC<{
  initialSearch?: string;
  onOpenProfil: (id: string) => void;
}> = ({ initialSearch = '', onOpenProfil }) => {
  const { pegawai, dokumen, settings, addPegawai, updatePegawai, deletePegawai } = useSimpeg();
  const [search, setSearch] = useState(initialSearch);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterPtk, setFilterPtk] = useState<string>('ALL');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [formOpen, setFormOpen] = useState(false);
  const [editingPegawai, setEditingPegawai] = useState<Pegawai | null>(null);
  const [printBatchOpen, setPrintBatchOpen] = useState(false);

  useEffect(() => {
    setSearch(initialSearch);
    setPage(1);
  }, [initialSearch]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pegawai.filter((p) => {
      if (filterStatus !== 'ALL' && p.statusKepegawaian !== filterStatus) return false;
      if (filterPtk !== 'ALL' && p.jenisPtk !== filterPtk) return false;
      if (!q) return true;
      return (
        p.nama.toLowerCase().includes(q) ||
        p.nip.toLowerCase().includes(q) ||
        p.nik.toLowerCase().includes(q) ||
        p.jabatan.toLowerCase().includes(q) ||
        p.mapelUtama.toLowerCase().includes(q)
      );
    });
  }, [pegawai, search, filterStatus, filterPtk]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSavePegawai = (data: Omit<Pegawai, 'id'>) => {
    if (editingPegawai) {
      updatePegawai(editingPegawai.id, data);
    } else {
      addPegawai(data);
    }
  };

  const handleExport = () => {
    exportToCsv(
      'daftar_nominatif_pegawai.csv',
      ['NIP', 'NUPTK', 'NIK', 'Nama Lengkap', 'Status', 'Golongan', 'Jabatan', 'Unit Kerja', 'No HP'],
      filtered.map((p) => [
        p.nip || '-',
        p.nuptk || '-',
        p.nik,
        formatNamaLengkap(p),
        p.statusKepegawaian,
        p.golonganRuang || '-',
        p.jabatan,
        p.unitKerja,
        p.noHp,
      ])
    );
  };

  const parseCsvRow = (line: string): string[] => {
    const out: string[] = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };

  const handleImportCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '').replace(/^\uFEFF/, '');
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) {
        alert('File CSV kosong atau tidak memiliki baris data.');
        return;
      }
      const header = parseCsvRow(lines[0]).map((h) => h.toLowerCase());
      const isNominatifFormat = header[0]?.includes('nip') && header[2]?.includes('nik');
      let added = 0;
      lines.slice(1).forEach((line) => {
        const cols = parseCsvRow(line);
        const nama = isNominatifFormat ? cols[3] : cols[0];
        const nik = isNominatifFormat ? cols[2] : cols[1];
        const nipRaw = isNominatifFormat ? cols[0] : cols[2];
        const nip = nipRaw === '-' ? '' : (nipRaw ?? '');
        const status = (isNominatifFormat ? cols[4] : cols[3]) as StatusKepegawaian;
        const jabatan = (isNominatifFormat ? cols[6] : cols[4]) || 'Guru Mata Pelajaran';
        if (nama && nik?.length === 16) {
          addPegawai({
            ...EMPTY_PEGAWAI_FORM,
            nama,
            nik,
            nip,
            statusKepegawaian: status || 'GTT',
            jabatan,
          });
          added++;
        }
      });
      alert(
        added > 0
          ? `Berhasil mengimpor ${added} data pegawai dari CSV.`
          : 'Tidak ada baris valid (pastikan Nama dan NIK 16 digit terisi).'
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="banner-gradient rounded-2xl p-6 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[#F2B705] uppercase tracking-wider mb-1">
            Data Master • Guru & Tenaga Kependidikan
          </div>
          <h1 className="font-display text-2xl font-bold">Data Induk Guru & Tenaga Kependidikan</h1>
          <p className="text-xs text-blue-100 mt-1 max-w-2xl">
            Pusat kendali nominatif pegawai ASN (PNS & PPPK), Tendik, serta Non-ASN {settings.namaSekolah} dengan validasi NIP 18 digit & NIK 16 digit.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="cursor-pointer px-3.5 py-2.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold flex items-center gap-1.5">
            <Upload className="w-4 h-4" />
            <span>Impor CSV</span>
            <input type="file" accept=".csv" className="hidden" onChange={handleImportCsv} />
          </label>
          <button
            type="button"
            onClick={handleExport}
            className="px-3.5 py-2.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor Nominatif</span>
          </button>
          <button
            type="button"
            onClick={() => setPrintBatchOpen(true)}
            className="px-3.5 py-2.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <CreditCard className="w-4 h-4" />
            <span>Cetak Kartu A4</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingPegawai(null);
              setFormOpen(true);
            }}
            className="px-4 py-2.5 rounded-lg bg-[#F2B705] hover:bg-amber-400 text-[#0B1528] text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Pegawai</span>
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Pegawai"
          value={pegawai.length}
          subtitle="Personil terdaftar"
          icon={<Users className="w-5 h-5" />}
        />
        <MetricCard
          title="Guru ASN (PNS & PPPK)"
          value={pegawai.filter((p) => p.jenisPtk === 'guru' && (p.statusKepegawaian === 'PNS' || p.statusKepegawaian === 'PPPK')).length}
          subtitle="Pendidik bersertifikasi"
          icon={<GraduationCap className="w-5 h-5" />}
          iconBg="bg-[#E8F8F0] text-[#167A45]"
        />
        <MetricCard
          title="Tenaga Kependidikan"
          value={pegawai.filter((p) => p.jenisPtk === 'tendik').length}
          subtitle="TU, Keuangan & Lab"
          icon={<UserCheck className="w-5 h-5" />}
        />
        <MetricCard
          title="Honorer / GTT / PTT"
          value={pegawai.filter((p) => ['GTT', 'PTT', 'Honorer'].includes(p.statusKepegawaian)).length}
          subtitle="Tenaga non-ASN aktif"
          icon={<Users className="w-5 h-5" />}
          iconBg="bg-[#FEF8E7] text-[#9A6700]"
        />
      </div>

      {/* Filter Bar */}
      <div className="card-elevated p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#5B6B7C] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari NIP (18 digit), NIK, nama lengkap, atau jabatan..."
            className="w-full h-10 pl-9 pr-3 text-sm rounded-lg border border-[#CBD5E1] focus:outline-none focus:border-[#0B4F9E]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setPage(1);
            }}
            className="h-10 px-3 text-xs font-medium rounded-lg border border-[#CBD5E1] bg-white"
          >
            <option value="ALL">Semua Status</option>
            <option value="PNS">PNS</option>
            <option value="PPPK">PPPK</option>
            <option value="GTT">GTT</option>
            <option value="PTT">PTT</option>
          </select>
          <select
            value={filterPtk}
            onChange={(e) => {
              setFilterPtk(e.target.value);
              setPage(1);
            }}
            className="h-10 px-3 text-xs font-medium rounded-lg border border-[#CBD5E1] bg-white"
          >
            <option value="ALL">Semua Jenis PTK</option>
            <option value="guru">Guru / Pendidik</option>
            <option value="tendik">Tenaga Kependidikan</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card-elevated overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#5B6B7C] uppercase tracking-wider">
                <th className="py-3.5 px-4">Nama Lengkap, Gelar & NIP</th>
                <th className="py-3.5 px-4">Status & Golongan</th>
                <th className="py-3.5 px-4">Jabatan & Unit</th>
                <th className="py-3.5 px-4">Kelengkapan</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-xs text-[#5B6B7C]">
                    Tidak ada data pegawai yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                paged.map((p) => {
                  const verifiedDocs = dokumen.filter(
                    (d) => d.pegawaiId === p.id && d.statusVerifikasi === 'terverifikasi'
                  ).length;
                  const skor = hitungKelengkapanSkor(p, verifiedDocs);
                  return (
                    <tr key={p.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[#EEF4FF] text-[#0B4F9E] font-bold text-xs flex items-center justify-center shrink-0">
                            {getInisial(p.nama)}
                          </div>
                          <div>
                            <button
                              type="button"
                              onClick={() => onOpenProfil(p.id)}
                              className="font-semibold text-[#1F2A37] hover:text-[#0B4F9E] text-left"
                            >
                              {formatNamaLengkap(p)}
                            </button>
                            <div className="text-[11px] text-[#5B6B7C] tabular-nums">
                              NIP: {p.nip || '-'} • NIK: {p.nik}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge
                          tone={
                            p.statusKepegawaian === 'PNS'
                              ? 'info'
                              : p.statusKepegawaian === 'PPPK'
                              ? 'success'
                              : 'warning'
                          }
                        >
                          {p.statusKepegawaian}
                        </StatusBadge>
                        <div className="text-xs text-[#5B6B7C] mt-1">{p.golonganRuang || 'Non-Golongan'}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-xs font-semibold text-[#1F2A37]">{p.jabatan}</div>
                        <div className="text-[11px] text-[#5B6B7C]">{p.unitKerja}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-2 rounded-full bg-slate-200 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                skor >= 90 ? 'bg-[#1E9E5A]' : 'bg-[#E8A317]'
                              }`}
                              style={{ width: `${skor}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold tabular-nums">{skor}%</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenProfil(p.id)}
                            className="px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] text-xs font-medium text-[#0B4F9E] hover:bg-[#EEF4FF] inline-flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Detail</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPegawai(p);
                              setFormOpen(true);
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] text-xs font-medium text-[#1F2A37] hover:bg-slate-100"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`Hapus data ${formatNamaLengkap(p)}?`)) deletePegawai(p.id);
                            }}
                            className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#C53030] hover:bg-[#FDECEC]"
                            title="Hapus"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#5B6B7C]">
          <span>
            Menampilkan {paged.length} dari {filtered.length} pegawai
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage(safePage - 1)}
              className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <span className="px-2 font-semibold text-[#1F2A37]">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage(safePage + 1)}
              className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] disabled:opacity-40"
            >
              Selanjutnya
            </button>
          </div>
        </div>
      </div>

      <PegawaiFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        initialData={editingPegawai}
        onSave={handleSavePegawai}
      />

      {/* Modal Cetak Kartu A4 */}
      <ModalDialog
        open={printBatchOpen}
        onClose={() => setPrintBatchOpen(false)}
        title="Cetak Kartu Pegawai Digital (A4)"
        subtitle="4 kartu per lembar siap cetak atau simpan PDF"
        maxWidth="max-w-4xl"
      >
        <PrintCardsA4ModalContent list={filtered} settings={settings} />
      </ModalDialog>
    </div>
  );
};
