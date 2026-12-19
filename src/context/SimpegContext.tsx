import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AuditLogEntry,
  CutiRequest,
  DokumenPegawai,
  HariLibur,
  KebutuhanGuruRow,
  Pegawai,
  PengajuanPensiunMutasi,
  PengumumanPesan,
  PenilaianKinerja,
  PerubahanDataRequest,
  PresensiRecord,
  RiwayatKarier,
  SchoolSettings,
  SuratSK,
  UserAccount,
} from '../types/simpeg';
import {
  SEED_AUDIT,
  SEED_CUTI,
  SEED_DOKUMEN,
  SEED_HARI_LIBUR,
  SEED_KEBUTUHAN_GURU,
  SEED_KINERJA,
  SEED_PEGAWAI,
  SEED_PENSIUN_MUTASI,
  SEED_PERUBAHAN_DATA,
  SEED_PESAN,
  SEED_PRESENSI,
  SEED_RIWAYAT,
  SEED_SETTINGS,
  SEED_SURAT,
  SEED_USERS,
} from '../data/seedData';

const STORAGE_KEY = 'sid_kepegawaian_state_v1';

interface SimpegState {
  currentUserId: string | null;
  users: UserAccount[];
  pegawai: Pegawai[];
  dokumen: DokumenPegawai[];
  presensi: PresensiRecord[];
  cuti: CutiRequest[];
  riwayat: RiwayatKarier[];
  pensiunMutasi: PengajuanPensiunMutasi[];
  kinerja: PenilaianKinerja[];
  kebutuhanGuru: KebutuhanGuruRow[];
  surat: SuratSK[];
  pesan: PengumumanPesan[];
  perubahanData: PerubahanDataRequest[];
  hariLibur: HariLibur[];
  auditLog: AuditLogEntry[];
  settings: SchoolSettings;
}

const INITIAL_STATE: SimpegState = {
  currentUserId: null,
  users: SEED_USERS,
  pegawai: SEED_PEGAWAI,
  dokumen: SEED_DOKUMEN,
  presensi: SEED_PRESENSI,
  cuti: SEED_CUTI,
  riwayat: SEED_RIWAYAT,
  pensiunMutasi: SEED_PENSIUN_MUTASI,
  kinerja: SEED_KINERJA,
  kebutuhanGuru: SEED_KEBUTUHAN_GURU,
  surat: SEED_SURAT,
  pesan: SEED_PESAN,
  perubahanData: SEED_PERUBAHAN_DATA,
  hariLibur: SEED_HARI_LIBUR,
  auditLog: SEED_AUDIT,
  settings: SEED_SETTINGS,
};

interface SimpegContextValue extends SimpegState {
  currentUser: UserAccount | null;
  currentPegawai: Pegawai | null;
  login: (username: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  addPegawai: (p: Omit<Pegawai, 'id'>) => Pegawai;
  updatePegawai: (id: string, patch: Partial<Pegawai>) => void;
  deletePegawai: (id: string) => void;
  addDokumen: (d: Omit<DokumenPegawai, 'id' | 'uploadedAt' | 'statusVerifikasi'>) => void;
  verifyDokumen: (id: string, status: 'terverifikasi' | 'ditolak', catatan?: string) => void;
  clockIn: (pegawaiId: string, lat: number, lng: number, jarakMeter: number) => void;
  clockOut: (pegawaiId: string) => void;
  submitCuti: (c: Omit<CutiRequest, 'id' | 'status' | 'createdAt'>) => void;
  processCuti: (id: string, status: 'disetujui' | 'ditolak', catatanAdmin?: string) => void;
  submitPerubahanData: (req: Omit<PerubahanDataRequest, 'id' | 'status' | 'createdAt'>) => void;
  processPerubahanData: (id: string, status: 'disetujui' | 'ditolak') => void;
  addSurat: (s: Omit<SuratSK, 'id' | 'qrToken'>) => SuratSK;
  addPesan: (p: Omit<PengumumanPesan, 'id' | 'tanggal' | 'dibaca'>) => void;
  markPesanRead: (id: string) => void;
  addHariLibur: (h: Omit<HariLibur, 'id'>) => void;
  removeHariLibur: (id: string) => void;
  toggleChecklistPensiun: (pmId: string, index: number) => void;
  updateSettings: (patch: Partial<SchoolSettings>) => void;
  resetPasswordUser: (userId: string, newPassword: string) => void;
  resetDemoData: () => void;
}

const SimpegContext = createContext<SimpegContextValue | null>(null);

export const SimpegProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<SimpegState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return { ...INITIAL_STATE, ...JSON.parse(raw) };
    } catch {
      // ignore corrupted storage
    }
    return INITIAL_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota error
    }
  }, [state]);

  const currentUser = state.users.find((u) => u.id === state.currentUserId) ?? null;
  const currentPegawai =
    state.pegawai.find((p) => p.id === currentUser?.pegawaiId) ?? null;

  const pushAudit = (prev: SimpegState, action: string, target: string, detail: string): AuditLogEntry[] => {
    const actor = prev.users.find((u) => u.id === prev.currentUserId)?.username ?? 'system';
    const entry: AuditLogEntry = {
      id: `au-${Date.now()}`,
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      actor,
      action,
      target,
      detail,
    };
    return [entry, ...prev.auditLog].slice(0, 100);
  };

  const login: SimpegContextValue['login'] = (username, password) => {
    const found = state.users.find(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase()
    );
    if (!found) return { ok: false, error: 'Username / NIP tidak ditemukan.' };
    if (found.status !== 'aktif') return { ok: false, error: 'Akun tidak aktif atau terkunci.' };
    if (found.password !== password) return { ok: false, error: 'Kata sandi tidak sesuai.' };

    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setState((prev) => ({
      ...prev,
      currentUserId: found.id,
      users: prev.users.map((u) => (u.id === found.id ? { ...u, lastLogin: now } : u)),
      auditLog: [
        {
          id: `au-${Date.now()}`,
          timestamp: now,
          actor: found.username,
          action: 'LOGIN',
          target: 'Sistem',
          detail: `Masuk sebagai ${found.role}`,
        },
        ...prev.auditLog,
      ].slice(0, 100),
    }));
    return { ok: true };
  };

  const isAdminRole = () =>
    currentUser?.role === 'admin' || currentUser?.role === 'super_admin';
  const isSuperAdminRole = () => currentUser?.role === 'super_admin';

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
  };

  const addPegawai: SimpegContextValue['addPegawai'] = (p) => {
    if (!isAdminRole()) throw new Error('Akses ditolak');
    const created: Pegawai = { ...p, id: `pg-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      pegawai: [created, ...prev.pegawai],
      auditLog: pushAudit(prev, 'CREATE_PEGAWAI', created.id, `Menambahkan pegawai ${created.nama}`),
    }));
    return created;
  };

  const updatePegawai: SimpegContextValue['updatePegawai'] = (id, patch) => {
    if (!isAdminRole()) return;
    setState((prev) => ({
      ...prev,
      pegawai: prev.pegawai.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      auditLog: pushAudit(prev, 'UPDATE_PEGAWAI', id, 'Memperbarui data induk pegawai'),
    }));
  };

  const deletePegawai: SimpegContextValue['deletePegawai'] = (id) => {
    if (!isAdminRole()) return;
    setState((prev) => ({
      ...prev,
      pegawai: prev.pegawai.filter((p) => p.id !== id),
      auditLog: pushAudit(prev, 'DELETE_PEGAWAI', id, 'Menghapus data pegawai'),
    }));
  };

  const addDokumen: SimpegContextValue['addDokumen'] = (d) => {
    const created: DokumenPegawai = {
      ...d,
      id: `doc-${Date.now()}`,
      statusVerifikasi: 'menunggu',
      uploadedAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      dokumen: [created, ...prev.dokumen],
      auditLog: pushAudit(prev, 'UPLOAD_DOKUMEN', created.id, `Unggah ${created.jenisDokumen}`),
    }));
  };

  const verifyDokumen: SimpegContextValue['verifyDokumen'] = (id, status, catatan) => {
    if (!isAdminRole()) return;
    setState((prev) => ({
      ...prev,
      dokumen: prev.dokumen.map((d) =>
        d.id === id ? { ...d, statusVerifikasi: status, catatanVerifikator: catatan } : d
      ),
      auditLog: pushAudit(prev, 'VERIFY_DOKUMEN', id, `Status dokumen: ${status}`),
    }));
  };

  const clockIn: SimpegContextValue['clockIn'] = (pegawaiId, lat, lng, jarakMeter) => {
    const today = '2026-12-17';
    const nowTime = new Date().toTimeString().slice(0, 5);
    const [h, m] = nowTime.split(':').map(Number);
    const [sh, sm] = state.settings.jamMasuk.split(':').map(Number);
    const diffMin = h * 60 + m - (sh * 60 + sm + state.settings.toleransiMenit);
    const isLate = diffMin > 0;
    const record: PresensiRecord = {
      id: `pr-${Date.now()}`,
      pegawaiId,
      tanggal: today,
      jamMasuk: nowTime,
      latMasuk: lat,
      lngMasuk: lng,
      jarakMeter,
      status: isLate ? 'terlambat' : 'hadir',
      menitTerlambat: isLate ? diffMin : 0,
    };
    setState((prev) => ({
      ...prev,
      presensi: [record, ...prev.presensi.filter((p) => !(p.pegawaiId === pegawaiId && p.tanggal === today))],
      auditLog: pushAudit(prev, 'CLOCK_IN', pegawaiId, `Presensi masuk ${nowTime} (${jarakMeter}m)`),
    }));
  };

  const clockOut: SimpegContextValue['clockOut'] = (pegawaiId) => {
    const today = '2026-12-17';
    const nowTime = new Date().toTimeString().slice(0, 5);
    setState((prev) => ({
      ...prev,
      presensi: prev.presensi.map((p) =>
        p.pegawaiId === pegawaiId && p.tanggal === today ? { ...p, jamPulang: nowTime } : p
      ),
      auditLog: pushAudit(prev, 'CLOCK_OUT', pegawaiId, `Presensi pulang ${nowTime}`),
    }));
  };

  const submitCuti: SimpegContextValue['submitCuti'] = (c) => {
    const created: CutiRequest = {
      ...c,
      id: `ct-${Date.now()}`,
      status: 'diajukan',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      cuti: [created, ...prev.cuti],
      auditLog: pushAudit(prev, 'SUBMIT_CUTI', created.id, `Pengajuan cuti ${created.jenisCuti}`),
    }));
  };

  const processCuti: SimpegContextValue['processCuti'] = (id, status, catatanAdmin) => {
    if (!isAdminRole()) return;
    const nomorSurat = status === 'disetujui' ? `850/CT-SMK3/${Math.floor(100 + Math.random() * 899)}` : undefined;
    const qrToken = status === 'disetujui' ? `QR-CT-${Date.now().toString().slice(-6)}` : undefined;
    setState((prev) => ({
      ...prev,
      cuti: prev.cuti.map((c) =>
        c.id === id ? { ...c, status, catatanAdmin, nomorSurat, qrToken } : c
      ),
      auditLog: pushAudit(prev, 'PROCESS_CUTI', id, `Cuti ${status}`),
    }));
  };

  const submitPerubahanData: SimpegContextValue['submitPerubahanData'] = (req) => {
    const created: PerubahanDataRequest = {
      ...req,
      id: `pd-${Date.now()}`,
      status: 'menunggu',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      perubahanData: [created, ...prev.perubahanData],
      auditLog: pushAudit(prev, 'REQUEST_DATA_CHANGE', created.id, `Usulan ubah ${created.fieldLabel}`),
    }));
  };

  const processPerubahanData: SimpegContextValue['processPerubahanData'] = (id, status) => {
    if (!isAdminRole()) return;
    setState((prev) => {
      const target = prev.perubahanData.find((r) => r.id === id);
      const nextPegawai =
        status === 'disetujui' && target
          ? prev.pegawai.map((p) =>
              p.id === target.pegawaiId ? { ...p, [target.field]: target.nilaiBaru } : p
            )
          : prev.pegawai;
      return {
        ...prev,
        pegawai: nextPegawai,
        perubahanData: prev.perubahanData.map((r) => (r.id === id ? { ...r, status } : r)),
        auditLog: pushAudit(prev, 'PROCESS_DATA_CHANGE', id, `Perubahan data ${status}`),
      };
    });
  };

  const addSurat: SimpegContextValue['addSurat'] = (s) => {
    if (!isAdminRole()) throw new Error('Akses ditolak');
    const created: SuratSK = {
      ...s,
      id: `sr-${Date.now()}`,
      qrToken: `QR-SK-${Date.now().toString().slice(-6)}`,
    };
    setState((prev) => ({
      ...prev,
      surat: [created, ...prev.surat],
      auditLog: pushAudit(prev, 'CREATE_SURAT', created.nomorSurat, created.perihal),
    }));
    return created;
  };

  const addPesan: SimpegContextValue['addPesan'] = (p) => {
    const created: PengumumanPesan = {
      ...p,
      id: `ps-${Date.now()}`,
      tanggal: new Date().toISOString().slice(0, 10),
      dibaca: false,
    };
    setState((prev) => ({
      ...prev,
      pesan: [created, ...prev.pesan],
    }));
  };

  const markPesanRead: SimpegContextValue['markPesanRead'] = (id) => {
    setState((prev) => ({
      ...prev,
      pesan: prev.pesan.map((p) => (p.id === id ? { ...p, dibaca: true } : p)),
    }));
  };

  const addHariLibur: SimpegContextValue['addHariLibur'] = (h) => {
    if (!isAdminRole()) return;
    setState((prev) => ({
      ...prev,
      hariLibur: [...prev.hariLibur, { ...h, id: `hl-${Date.now()}` }],
    }));
  };

  const removeHariLibur: SimpegContextValue['removeHariLibur'] = (id) => {
    if (!isAdminRole()) return;
    setState((prev) => ({
      ...prev,
      hariLibur: prev.hariLibur.filter((h) => h.id !== id),
    }));
  };

  const toggleChecklistPensiun: SimpegContextValue['toggleChecklistPensiun'] = (pmId, index) => {
    if (!isAdminRole()) return;
    setState((prev) => ({
      ...prev,
      pensiunMutasi: prev.pensiunMutasi.map((pm) =>
        pm.id === pmId
          ? {
              ...pm,
              checklist: pm.checklist.map((item, idx) =>
                idx === index ? { ...item, done: !item.done } : item
              ),
            }
          : pm
      ),
    }));
  };

  const updateSettings: SimpegContextValue['updateSettings'] = (patch) => {
    if (!isSuperAdminRole()) return;
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
      auditLog: pushAudit(prev, 'UPDATE_SETTINGS', 'Pengaturan', 'Memperbarui konfigurasi sekolah'),
    }));
  };

  const resetPasswordUser: SimpegContextValue['resetPasswordUser'] = (userId, newPassword) => {
    if (!isSuperAdminRole()) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, password: newPassword } : u)),
      auditLog: pushAudit(prev, 'RESET_PASSWORD', userId, 'Reset kata sandi akun'),
    }));
  };

  const resetDemoData = () => {
    if (!isSuperAdminRole()) return;
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATE);
  };

  return (
    <SimpegContext.Provider
      value={{
        ...state,
        currentUser,
        currentPegawai,
        login,
        logout,
        addPegawai,
        updatePegawai,
        deletePegawai,
        addDokumen,
        verifyDokumen,
        clockIn,
        clockOut,
        submitCuti,
        processCuti,
        submitPerubahanData,
        processPerubahanData,
        addSurat,
        addPesan,
        markPesanRead,
        addHariLibur,
        removeHariLibur,
        toggleChecklistPensiun,
        updateSettings,
        resetPasswordUser,
        resetDemoData,
      }}
    >
      {children}
    </SimpegContext.Provider>
  );
};

export function useSimpeg(): SimpegContextValue {
  const ctx = useContext(SimpegContext);
  if (!ctx) throw new Error('useSimpeg must be used within SimpegProvider');
  return ctx;
}
