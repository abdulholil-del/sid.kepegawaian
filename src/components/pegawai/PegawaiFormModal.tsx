import React, { useEffect, useState } from 'react';
import { ModalDialog } from '../ui/Primitives';
import { JenisPtk, Pegawai, StatusKepegawaian } from '../../types/simpeg';

export const EMPTY_PEGAWAI_FORM: Omit<Pegawai, 'id'> = {
  nip: '',
  nuptk: '',
  nik: '',
  nama: '',
  gelarDepan: '',
  gelarBelakang: '',
  tempatLahir: '',
  tanggalLahir: '1990-01-01',
  jenisKelamin: 'L',
  agama: 'Islam',
  statusPerkawinan: 'Kawin',
  statusKepegawaian: 'PNS',
  jenisPtk: 'guru',
  jabatan: '',
  golonganRuang: 'III/a',
  tmtCpns: '2020-01-01',
  tmtPns: '2021-01-01',
  tmtPangkat: '2020-01-01',
  tmtKgbTerakhir: '2024-01-01',
  mapelUtama: '-',
  unitKerja: 'Tata Usaha',
  bebanMengajarJp: 24,
  pendidikanTerakhir: 'S1',
  alamat: '',
  noHp: '',
  email: '',
  noRekening: '',
  bank: 'Bank BJB',
  npwp: '',
  noKarpeg: '',
  statusAktif: 'aktif',
};

export const PegawaiFormModal: React.FC<{
  open: boolean;
  onClose: () => void;
  initialData?: Pegawai | null;
  onSave: (data: Omit<Pegawai, 'id'>) => void;
}> = ({ open, onClose, initialData, onSave }) => {
  const [form, setForm] = useState<Omit<Pegawai, 'id'>>(EMPTY_PEGAWAI_FORM);
  const [tab, setTab] = useState<'identitas' | 'kepegawaian' | 'kontak'>('identitas');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      if (initialData) {
        const { id: _id, ...rest } = initialData;
        setForm(rest);
      } else {
        setForm(EMPTY_PEGAWAI_FORM);
      }
      setTab('identitas');
      setError('');
    }
  }, [open, initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nama.trim()) {
      setTab('identitas');
      setError('Nama lengkap wajib diisi.');
      return;
    }
    if (form.nik.trim().length !== 16) {
      setTab('identitas');
      setError('NIK harus tepat 16 digit.');
      return;
    }
    if (form.nip.trim() && form.nip.trim().length !== 18) {
      setTab('identitas');
      setError('NIP harus tepat 18 digit (atau kosongkan untuk Non-ASN).');
      return;
    }
    if (!form.jabatan.trim()) {
      setTab('kepegawaian');
      setError('Jabatan wajib diisi.');
      return;
    }
    onSave(form);
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={initialData ? 'Edit Data Induk Pegawai' : 'Tambah Pegawai Baru'}
      subtitle="Standar BKN & Dapodik • Pembaruan menyeluruh seluruh field"
      maxWidth="max-w-3xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#1F2A37]"
          >
            Batal
          </button>
          <button
            type="submit"
            form="form-pegawai-full"
            className="px-4 py-2 rounded-lg bg-[#0B4F9E] text-white text-xs font-semibold"
          >
            {initialData ? 'Simpan Perubahan' : 'Simpan Pegawai'}
          </button>
        </>
      }
    >
      <div className="flex flex-wrap gap-2 mb-4 border-b border-[#E2E8F0] pb-2">
        {[
          { key: 'identitas' as const, label: '1. Identitas & Pribadi' },
          { key: 'kepegawaian' as const, label: '2. Kepegawaian & Karier' },
          { key: 'kontak' as const, label: '3. Kontak, Rekening & Pajak' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              tab === t.key ? 'bg-[#0B4F9E] text-white' : 'bg-slate-100 text-[#5B6B7C]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <form id="form-pegawai-full" onSubmit={handleSubmit} className="space-y-4">
        {tab === 'identitas' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">Nama Lengkap (tanpa gelar) *</label>
              <input
                type="text"
                required
                value={form.nama}
                onChange={(e) => setForm({ ...form, nama: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Gelar Depan</label>
              <input
                type="text"
                value={form.gelarDepan}
                onChange={(e) => setForm({ ...form, gelarDepan: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Gelar Belakang</label>
              <input
                type="text"
                value={form.gelarBelakang}
                onChange={(e) => setForm({ ...form, gelarBelakang: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">NIK (16 Digit) *</label>
              <input
                type="text"
                required
                maxLength={16}
                value={form.nik}
                onChange={(e) => setForm({ ...form, nik: e.target.value.replace(/\D/g, '') })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">NIP (18 Digit, opsional Non-ASN)</label>
              <input
                type="text"
                maxLength={18}
                value={form.nip}
                onChange={(e) => setForm({ ...form, nip: e.target.value.replace(/\D/g, '') })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">NUPTK</label>
              <input
                type="text"
                value={form.nuptk}
                onChange={(e) => setForm({ ...form, nuptk: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Tempat Lahir</label>
              <input
                type="text"
                value={form.tempatLahir}
                onChange={(e) => setForm({ ...form, tempatLahir: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Tanggal Lahir</label>
              <input
                type="date"
                value={form.tanggalLahir}
                onChange={(e) => setForm({ ...form, tanggalLahir: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Jenis Kelamin</label>
              <select
                value={form.jenisKelamin}
                onChange={(e) => setForm({ ...form, jenisKelamin: e.target.value as 'L' | 'P' })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white"
              >
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Agama</label>
              <input
                type="text"
                value={form.agama}
                onChange={(e) => setForm({ ...form, agama: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Status Perkawinan</label>
              <input
                type="text"
                value={form.statusPerkawinan}
                onChange={(e) => setForm({ ...form, statusPerkawinan: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
          </div>
        )}

        {tab === 'kepegawaian' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold mb-1">Status Kepegawaian</label>
              <select
                value={form.statusKepegawaian}
                onChange={(e) => setForm({ ...form, statusKepegawaian: e.target.value as StatusKepegawaian })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white"
              >
                <option value="PNS">PNS</option>
                <option value="PPPK">PPPK</option>
                <option value="CPNS">CPNS</option>
                <option value="GTY">GTY</option>
                <option value="GTT">GTT</option>
                <option value="PTT">PTT</option>
                <option value="Honorer">Honorer</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Jenis PTK</label>
              <select
                value={form.jenisPtk}
                onChange={(e) => setForm({ ...form, jenisPtk: e.target.value as JenisPtk })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white"
              >
                <option value="guru">Guru / Pendidik</option>
                <option value="tendik">Tenaga Kependidikan</option>
                <option value="pendukung">Pendukung</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Jabatan *</label>
              <input
                type="text"
                required
                value={form.jabatan}
                onChange={(e) => setForm({ ...form, jabatan: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Golongan / Ruang</label>
              <input
                type="text"
                value={form.golonganRuang}
                onChange={(e) => setForm({ ...form, golonganRuang: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Unit Kerja</label>
              <input
                type="text"
                value={form.unitKerja}
                onChange={(e) => setForm({ ...form, unitKerja: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Mata Pelajaran Utama</label>
              <input
                type="text"
                value={form.mapelUtama}
                onChange={(e) => setForm({ ...form, mapelUtama: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Beban Mengajar (JP/Minggu)</label>
              <input
                type="number"
                value={form.bebanMengajarJp}
                onChange={(e) => setForm({ ...form, bebanMengajarJp: Number(e.target.value) })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Pendidikan Terakhir</label>
              <input
                type="text"
                value={form.pendidikanTerakhir}
                onChange={(e) => setForm({ ...form, pendidikanTerakhir: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">TMT CPNS / Awal</label>
              <input
                type="date"
                value={form.tmtCpns}
                onChange={(e) => setForm({ ...form, tmtCpns: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">TMT PNS</label>
              <input
                type="date"
                value={form.tmtPns}
                onChange={(e) => setForm({ ...form, tmtPns: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">TMT Pangkat Terakhir</label>
              <input
                type="date"
                value={form.tmtPangkat}
                onChange={(e) => setForm({ ...form, tmtPangkat: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">TMT KGB Terakhir</label>
              <input
                type="date"
                value={form.tmtKgbTerakhir}
                onChange={(e) => setForm({ ...form, tmtKgbTerakhir: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Status Aktif</label>
              <select
                value={form.statusAktif}
                onChange={(e) => setForm({ ...form, statusAktif: e.target.value as Pegawai['statusAktif'] })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white"
              >
                <option value="aktif">Aktif</option>
                <option value="pensiun">Pensiun</option>
                <option value="mutasi">Mutasi</option>
                <option value="nonaktif">Nonaktif</option>
              </select>
            </div>
          </div>
        )}

        {tab === 'kontak' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">Alamat Domisili</label>
              <textarea
                rows={2}
                value={form.alamat}
                onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                className="w-full p-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">No. HP / WhatsApp</label>
              <input
                type="text"
                value={form.noHp}
                onChange={(e) => setForm({ ...form, noHp: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Nama Bank</label>
              <input
                type="text"
                value={form.bank}
                onChange={(e) => setForm({ ...form, bank: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Nomor Rekening</label>
              <input
                type="text"
                value={form.noRekening}
                onChange={(e) => setForm({ ...form, noRekening: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">NPWP</label>
              <input
                type="text"
                value={form.npwp}
                onChange={(e) => setForm({ ...form, npwp: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">No. Karpeg</label>
              <input
                type="text"
                value={form.noKarpeg}
                onChange={(e) => setForm({ ...form, noKarpeg: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-lg bg-[#FDECEC] text-xs text-[#C53030] font-medium">
            {error}
          </div>
        )}
      </form>
    </ModalDialog>
  );
};
