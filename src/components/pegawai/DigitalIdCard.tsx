import React, { useState } from 'react';
import { Printer } from 'lucide-react';
import { Pegawai, SchoolSettings } from '../../types/simpeg';
import { formatNamaLengkap, getInisial } from '../../utils/kepegawaian';
import { QrCodeSvg } from '../ui/Primitives';

export const DigitalIdCard: React.FC<{
  pegawai: Pegawai;
  settings: SchoolSettings;
  compact?: boolean;
}> = ({ pegawai, settings, compact = false }) => {
  const qrPayload = `SIDKEP|${pegawai.nip || pegawai.nik}|${pegawai.nama}`;
  return (
    <div
      className={`rounded-2xl overflow-hidden border border-[#0B4F9E]/30 shadow-lg bg-gradient-to-br from-[#083A75] via-[#0B4F9E] to-[#0B1528] text-white ${
        compact ? 'p-4' : 'p-5'
      }`}
    >
      <div className="flex items-center justify-between border-b border-white/15 pb-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white p-0.5 flex items-center justify-center shrink-0">
            <img src="./logo-smkn3.png" alt="Logo SMKN 3 Tangerang" className="w-full h-full object-contain" />
          </div>
          <div>
            <div className="font-display text-xs font-bold tracking-wide uppercase">
              {settings.namaSekolah}
            </div>
            <div className="text-[10px] text-[#F2B705] font-semibold uppercase tracking-wider">
              Kartu Identitas Pegawai Digital
            </div>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-semibold">
          {pegawai.statusKepegawaian}
        </span>
      </div>

      <div className="flex items-center gap-4">
        <div className="w-16 h-20 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center font-display text-xl font-bold shrink-0">
          {getInisial(pegawai.nama)}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="font-display font-bold text-sm leading-snug truncate">
            {formatNamaLengkap(pegawai)}
          </div>
          <div className="text-[11px] text-blue-100 tabular-nums">
            NIP: {pegawai.nip || pegawai.nik}
          </div>
          <div className="text-[11px] text-[#F2B705] font-medium truncate">
            {pegawai.jabatan}
          </div>
          <div className="text-[10px] text-blue-200">
            Gol: {pegawai.golonganRuang || '-'} • Unit: {pegawai.unitKerja}
          </div>
        </div>
        <QrCodeSvg value={qrPayload} size={58} />
      </div>

      <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-[10px] text-blue-200">
        <span>MASA BERLAKU: SEUMUR HIDUP / AKTIF</span>
        <span className="font-mono text-[#83f7a9]">HMAC-SHA256</span>
      </div>
    </div>
  );
};

export const PrintCardsA4ModalContent: React.FC<{
  list: Pegawai[];
  settings: SchoolSettings;
}> = ({ list, settings }) => {
  const [sheetPage, setSheetPage] = useState(1);
  const perPage = 4;
  const totalPages = Math.max(1, Math.ceil(list.length / perPage));
  const slice = list.slice((sheetPage - 1) * perPage, sheetPage * perPage);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 no-print">
        <p className="text-xs text-[#5B6B7C]">
          Pratinjau cetak kertas A4 (4 kartu per lembar • Lembar {sheetPage} dari {totalPages}).
        </p>
        <div className="flex items-center gap-2">
          {totalPages > 1 && (
            <div className="flex items-center gap-1 text-xs">
              <button
                type="button"
                disabled={sheetPage <= 1}
                onClick={() => setSheetPage((p) => p - 1)}
                className="px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={sheetPage >= totalPages}
                onClick={() => setSheetPage((p) => p + 1)}
                className="px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-lg bg-[#0B4F9E] text-white text-xs font-semibold flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak A4</span>
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 print-sheet bg-white p-4 rounded-xl border border-[#E2E8F0]">
        {slice.map((pg) => (
          <DigitalIdCard key={pg.id} pegawai={pg} settings={settings} compact />
        ))}
      </div>
    </div>
  );
};
