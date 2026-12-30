import { Pegawai, PengumumanPesan, UserAccount } from '../types/simpeg';

const GOLONGAN_ORDER: Record<string, number> = {
  'IV/e': 17, 'IV/d': 16, 'IV/c': 15, 'IV/b': 14, 'IV/a': 13,
  'III/d': 12, 'III/c': 11, 'III/b': 10, 'III/a': 9,
  'II/d': 8, 'II/c': 7, 'II/b': 6, 'II/a': 5,
  'I/d': 4, 'I/c': 3, 'I/b': 2, 'I/a': 1,
  'Gol. XI': 11, 'Gol. X': 10, 'Gol. IX': 9, 'Non-Golongan': 0,
};

export function formatNamaLengkap(p: Pick<Pegawai, 'gelarDepan' | 'nama' | 'gelarBelakang'>): string {
  const depan = p.gelarDepan ? `${p.gelarDepan} ` : '';
  const belakang = p.gelarBelakang ? `, ${p.gelarBelakang}` : '';
  return `${depan}${p.nama}${belakang}`.trim();
}

export function getInisial(nama: string): string {
  const parts = nama.replace(/[^a-zA-Z\s]/g, '').trim().split(/\s+/);
  if (parts.length === 0) return 'PG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function addYearsIso(dateIso: string, years: number): string {
  if (!dateIso) return '-';
  const d = new Date(`${dateIso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return '-';
  d.setUTCFullYear(d.getUTCFullYear() + years);
  return d.toISOString().slice(0, 10);
}

export function hitungBupTanggal(p: Pick<Pegawai, 'tanggalLahir' | 'jenisPtk'>): string {
  const usiaPensiun = p.jenisPtk === 'guru' ? 60 : 58;
  return addYearsIso(p.tanggalLahir, usiaPensiun);
}

export function hitungJatuhTempoKgb(tmtKgbTerakhir: string): string {
  return addYearsIso(tmtKgbTerakhir, 2);
}

export function hitungJatuhTempoPangkat(tmtPangkat: string): string {
  return addYearsIso(tmtPangkat, 4);
}

export function hitungMasaKerjaTahun(tmtCpns: string): number {
  if (!tmtCpns) return 0;
  const start = new Date(tmtCpns);
  const now = new Date('2026-12-17');
  return Math.max(0, Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365.25)));
}

export function hitungKelengkapanSkor(p: Pegawai, verifiedDocCount: number): number {
  const fields: (keyof Pegawai)[] = [
    'nip', 'nik', 'nama', 'tempatLahir', 'tanggalLahir',
    'jabatan', 'golonganRuang', 'alamat', 'noHp', 'email', 'noRekening', 'npwp',
  ];
  const filled = fields.filter((f) => String(p[f] ?? '').trim().length > 0).length;
  const profileRatio = (filled / fields.length) * 70;
  const docRatio = Math.min(30, verifiedDocCount * 10);
  return Math.round(profileRatio + docRatio);
}

export function sortDuk(list: Pegawai[]): Pegawai[] {
  return [...list].sort((a, b) => {
    const ga = GOLONGAN_ORDER[a.golonganRuang] ?? 0;
    const gb = GOLONGAN_ORDER[b.golonganRuang] ?? 0;
    if (gb !== ga) return gb - ga;
    if (a.tmtPangkat !== b.tmtPangkat) return (a.tmtPangkat || '9999').localeCompare(b.tmtPangkat || '9999');
    return (a.tmtCpns || '9999').localeCompare(b.tmtCpns || '9999');
  });
}

export function hitungHariKerja(mulai: string, selesai: string, holidayDates: string[]): number {
  if (!mulai || !selesai) return 0;
  const start = new Date(`${mulai}T00:00:00Z`);
  const end = new Date(`${selesai}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return 0;
  let count = 0;
  const cur = new Date(start);
  while (cur <= end) {
    const day = cur.getUTCDay();
    const iso = cur.toISOString().slice(0, 10);
    if (day !== 0 && day !== 6 && !holidayDates.includes(iso)) {
      count++;
    }
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return count;
}

export function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function formatTanggalId(iso: string): string {
  if (!iso || iso === '-') return '-';
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso}T00:00:00Z` : iso;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function isMessageVisibleToUser(
  msg: PengumumanPesan,
  user: UserAccount | null,
  pegawai: Pegawai | null
): boolean {
  if (!user) return false;
  if (msg.penerimaGrup === 'Semua Pegawai') return true;
  const fullName = pegawai ? formatNamaLengkap(pegawai) : '';
  if (msg.pengirim === user.namaTampilan || (fullName && msg.pengirim === fullName)) return true;
  if (msg.penerimaGrup === user.namaTampilan || (fullName && msg.penerimaGrup === fullName)) return true;
  if (user.role === 'super_admin' || user.role === 'admin') {
    return (
      msg.penerimaGrup === 'Admin TU' ||
      msg.tipe === 'pengumuman' ||
      msg.pengirim.includes('KTU') ||
      msg.pengirim.includes('Admin')
    );
  }
  return false;
}

export function exportToCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escape = (val: string | number) => {
    const s = String(val ?? '').replace(/"/g, '""');
    return `"${s}"`;
  };
  const csvContent =
    '\uFEFF' +
    [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
