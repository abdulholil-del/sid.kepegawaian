import React, { useState } from 'react';
import { Award, Download, Printer } from 'lucide-react';
import { useSimpeg } from '../context/SimpegContext';
import { StatusBadge } from '../components/ui/Primitives';
import {
  exportToCsv,
  formatNamaLengkap,
  formatTanggalId,
  hitungJatuhTempoKgb,
  hitungJatuhTempoPangkat,
  hitungMasaKerjaTahun,
  sortDuk,
} from '../utils/kepegawaian';

export const DukKgbPage: React.FC = () => {
  const { currentUser, currentPegawai, pegawai, settings } = useSimpeg();
  const [tab, setTab] = useState<'duk' | 'kgb' | 'pangkat'>('duk');
  const isAdmin = currentUser?.role !== 'user';

  const fullDukList = sortDuk(
    pegawai.filter((p) => p.statusKepegawaian === 'PNS' || p.statusKepegawaian === 'PPPK')
  );
  const dukList = isAdmin
    ? fullDukList
    : fullDukList.filter((p) => currentPegawai && p.id === currentPegawai.id);
  const myDukRank = currentPegawai
    ? fullDukList.findIndex((p) => p.id === currentPegawai.id) + 1
    : 0;

  const handleExportDuk = () => {
    exportToCsv(
      'daftar_urut_kepangkatan.csv',
      ['Urut', 'Nama Lengkap', 'NIP', 'Golongan', 'TMT Pangkat', 'Masa Kerja (Thn)', 'Jabatan', 'Jatuh Tempo KGB'],
      dukList.map((p, idx) => [
        idx + 1,
        formatNamaLengkap(p),
        p.nip || '-',
        p.golonganRuang,
        p.tmtPangkat,
        hitungMasaKerjaTahun(p.tmtCpns),
        p.jabatan,
        hitungJatuhTempoKgb(p.tmtKgbTerakhir),
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="banner-gradient rounded-2xl p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <div className="text-xs font-semibold text-[#F2B705] uppercase tracking-wider mb-1">
            Jenjang Karier • Otomatisasi BKN
          </div>
          <h1 className="font-display text-2xl font-bold">
            Daftar Urut Kepangkatan (DUK), KGB & Pangkat
          </h1>
          <p className="text-xs text-blue-100 mt-1">
            {isAdmin
              ? 'Pengurutan otomatis berdasarkan golongan ruang, TMT pangkat, masa kerja, dan jadwal KGB 2 tahunan.'
              : myDukRank > 0
              ? `Posisi peringkat DUK Anda saat ini: #${myDukRank} dari ${fullDukList.length} ASN terdaftar.`
              : 'Informasi kepangkatan, jadwal KGB 2 tahunan, dan proyeksi kenaikan pangkat pribadi.'}
          </p>
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleExportDuk}
              className="px-3.5 py-2.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Ekspor CSV</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2.5 rounded-lg bg-[#F2B705] text-[#0B1528] text-xs font-semibold flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Resmi F4</span>
            </button>
          </div>
        )}
      </div>

      <div className="flex gap-2 no-print">
        {[
          { key: 'duk' as const, label: 'Daftar Urut Kepangkatan (DUK)' },
          { key: 'kgb' as const, label: 'Jadwal Jatuh Tempo KGB (2 Thn)' },
          { key: 'pangkat' as const, label: 'Proyeksi Kenaikan Pangkat (4 Thn)' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 ${
              tab === t.key
                ? 'bg-[#0B4F9E] text-white'
                : 'bg-white border border-[#E2E8F0] text-[#5B6B7C]'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      <div className="card-elevated overflow-hidden print-sheet">
        <div className="hidden print:block p-4 border-b border-black text-center">
          <div className="font-bold text-sm uppercase">{settings.namaSekolah}</div>
          <div className="font-bold text-base">DAFTAR URUT KEPANGKATAN (DUK) PEGAWAI</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#5B6B7C] uppercase">
                <th className="py-3 px-4">No</th>
                <th className="py-3 px-4">Nama Lengkap & NIP</th>
                <th className="py-3 px-4">Golongan</th>
                <th className="py-3 px-4">Jabatan</th>
                <th className="py-3 px-4">Masa Kerja</th>
                <th className="py-3 px-4">
                  {tab === 'kgb'
                    ? 'Jatuh Tempo KGB'
                    : tab === 'pangkat'
                    ? 'Estimasi Naik Pangkat'
                    : 'TMT Pangkat'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {dukList.map((p, idx) => (
                <tr key={p.id} className="hover:bg-[#F8FAFC]">
                  <td className="py-3 px-4 text-xs font-bold tabular-nums">
                    {isAdmin ? idx + 1 : myDukRank || 1}
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-xs font-semibold text-[#1F2A37]">{formatNamaLengkap(p)}</div>
                    <div className="text-[11px] text-[#5B6B7C] tabular-nums">{p.nip || '-'}</div>
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge tone="info">{p.golonganRuang}</StatusBadge>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#1F2A37]">{p.jabatan}</td>
                  <td className="py-3 px-4 text-xs tabular-nums">{hitungMasaKerjaTahun(p.tmtCpns)} Tahun</td>
                  <td className="py-3 px-4">
                    {tab === 'kgb' ? (
                      <StatusBadge tone="warning">
                        {formatTanggalId(hitungJatuhTempoKgb(p.tmtKgbTerakhir))}
                      </StatusBadge>
                    ) : tab === 'pangkat' ? (
                      <StatusBadge tone="info">
                        {formatTanggalId(hitungJatuhTempoPangkat(p.tmtPangkat))}
                      </StatusBadge>
                    ) : (
                      <span className="text-xs text-[#5B6B7C]">{formatTanggalId(p.tmtPangkat)}</span>
                    )}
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
