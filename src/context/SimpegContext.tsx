import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  callGasApi,
  getGasToken,
  getGasUrl,
  setGasToken,
  setGasUrl,
} from '../services/gasApi';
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
  gasUrl: string;
  syncStatus: 'local' | 'syncing' | 'synced' | 'error';
  setGasEndpoint: (url: string) => void;
  migrateLocalToDrive: () => Promise<{ ok: boolean; error?: string }>;
  backupToDrive: () => Promise<{ ok: boolean; fileUrl?: string; fileName?: string; error?: string }>;
  login: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  addPegawai: (p: Omit<Pegawai, 'id'>) => Pegawai;
  updatePegawai: (id: string, patch: Partial<Pegawai>) => void;
  deletePegawai: (id: string) => void;
  addDokumen: (d: Omit<DokumenPegawai, 'id' | 'uploadedAt' | 'statusVerifikasi'>) => void;
  verifyDokumen: (id: string, status: 'terverifikasi' | 'ditolak', catatan?: string) => void;
  clockIn: (pegawaiId: string, lat: number, lng: number, jarakMeter: number) => void;
  clockOut: (pegawaiId: string) => void;
  submitCuti: (c: Omit<CutiRequest, 'id' | 'status' | 'createdAt'>) => { ok: boolean; error?: string };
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
  updateUserAccount: (userId: string, patch: Partial<Pick<UserAccount, 'role' | 'status'>>) => void;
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

  const [gasUrlState, setGasUrlState] = useState<string>(() => getGasUrl());
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced' | 'error'>(() =>
    getGasUrl() ? 'synced' : 'local'
  );
  const prevStateRef = useRef<SimpegState>(state);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota error
    }

    // Sinkronkan koleksi yang berubah ke Google Drive / Sheets jika GAS aktif
    const prev = prevStateRef.current;
    prevStateRef.current = state;
    if (!gasUrlState || !getGasToken() || !state.currentUserId) return;

    const collections: (keyof SimpegState)[] = [
      'users', 'pegawai', 'dokumen', 'presensi', 'cuti', 'riwayat',
      'pensiunMutasi', 'kinerja', 'kebutuhanGuru', 'surat', 'pesan',
      'perubahanData', 'hariLibur', 'auditLog',
    ];
    collections.forEach((col) => {
      if (prev[col] !== state[col]) {
        setSyncStatus('syncing');
        callGasApi('syncCollection', { collection: col, rows: state[col] }, gasUrlState).then(
          (r) => setSyncStatus(r.ok ? 'synced' : 'error')
        );
      }
    });
    if (prev.settings !== state.settings) {
      setSyncStatus('syncing');
      callGasApi('updateSettings', { settings: state.settings }, gasUrlState).then((r) =>
        setSyncStatus(r.ok ? 'synced' : 'error')
      );
    }
  }, [state, gasUrlState]);

  const currentUser = state.users.find((u) => u.id === state.currentUserId) ?? null;
  const currentPegawai =
    state.pegawai.find((p) => p.id === currentUser?.pegawaiId) ?? null;

  const uid = (prefix: string) =>
    `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  const pushAudit = (prev: SimpegState, action: string, target: string, detail: string): AuditLogEntry[] => {
    const actor = prev.users.find((u) => u.id === prev.currentUserId)?.username ?? 'system';
    const entry: AuditLogEntry = {
      id: uid('au'),
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      actor,
      action,
      target,
      detail,
    };
    return [entry, ...prev.auditLog].slice(0, 100);
  };

  const login: SimpegContextValue['login'] = async (username, password) => {
    if (gasUrlState) {
      setSyncStatus('syncing');
      const res = await callGasApi<Partial<SimpegState>>('login', { username, password }, gasUrlState);
      if (!res.ok || !res.user) {
        setSyncStatus('error');
        return { ok: false, error: res.error ?? 'Gagal login ke server Google Drive.' };
      }
      if (res.token) setGasToken(res.token);
      const remoteUser = res.user as UserAccount;
      const remoteData = res.data ?? {};
      setState((prev) => ({
        ...prev,
        ...remoteData,
        settings: remoteData.settings ? { ...prev.settings, ...remoteData.settings } : prev.settings,
        currentUserId: remoteUser.id,
      }));
      setSyncStatus('synced');
      return { ok: true };
    }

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
  const canActOnPegawai = (pegawaiId: string) =>
    isAdminRole() || (currentUser !== null && currentUser.pegawaiId === pegawaiId);

  const logout = () => {
    setGasToken(null);
    setState((prev) => ({ ...prev, currentUserId: null }));
  };

  const setGasEndpoint = (url: string) => {
    setGasUrl(url);
    const clean = url.trim();
    setGasUrlState(clean);
    setSyncStatus(clean ? 'synced' : 'local');
  };

  const migrateLocalToDrive: SimpegContextValue['migrateLocalToDrive'] = async () => {
    if (!isSuperAdminRole()) return { ok: false, error: 'Hanya Super Admin.' };
    if (!gasUrlState) return { ok: false, error: 'URL Web App Google Apps Script belum diisi.' };
    setSyncStatus('syncing');

    // Jika belum ada token sesi GAS, login otomatis memakai akun aktif saat ini
    if (!getGasToken() && currentUser) {
      const loginRes = await callGasApi('login', {
        username: currentUser.username,
        password: currentUser.password,
      }, gasUrlState);
      if (loginRes.ok && loginRes.token) {
        setGasToken(loginRes.token);
      } else {
        setSyncStatus('error');
        return { ok: false, error: loginRes.error ?? 'Gagal autentikasi ke Google Apps Script.' };
      }
    }

    const collections: (keyof SimpegState)[] = [
      'users', 'pegawai', 'dokumen', 'presensi', 'cuti', 'riwayat',
      'pensiunMutasi', 'kinerja', 'kebutuhanGuru', 'surat', 'pesan',
      'perubahanData', 'hariLibur', 'auditLog',
    ];
    for (const col of collections) {
      const res = await callGasApi('syncCollection', { collection: col, rows: state[col] }, gasUrlState);
      if (!res.ok) {
        setSyncStatus('error');
        return { ok: false, error: `Gagal migrasi ${col}: ${res.error}` };
      }
    }
    await callGasApi('updateSettings', { settings: state.settings }, gasUrlState);
    setSyncStatus('synced');
    return { ok: true };
  };

  const backupToDrive: SimpegContextValue['backupToDrive'] = async () => {
    if (!isSuperAdminRole()) return { ok: false, error: 'Hanya Super Admin.' };
    const res = await callGasApi<{ fileUrl: string; fileName: string }>('backupToDrive', {}, gasUrlState);
    if (!res.ok || !res.data) return { ok: false, error: res.error ?? 'Backup gagal.' };
    return { ok: true, fileUrl: res.data.fileUrl, fileName: res.data.fileName };
  };

  const addPegawai: SimpegContextValue['addPegawai'] = (p) => {
    if (!isAdminRole()) throw new Error('Akses ditolak');
    const created: Pegawai = { ...p, id: uid('pg') };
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
    if (!currentUser) return;
    const effectivePegawaiId = isAdminRole() ? d.pegawaiId : (currentUser.pegawaiId ?? '');
    if (!effectivePegawaiId) return;
    const created: DokumenPegawai = {
      ...d,
      pegawaiId: effectivePegawaiId,
      id: uid('doc'),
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
    if (!canActOnPegawai(pegawaiId)) return;
    const today = '2026-12-17';
    const nowTime = new Date().toTimeString().slice(0, 5);
    const [h, m] = nowTime.split(':').map(Number);
    const [sh, sm] = state.settings.jamMasuk.split(':').map(Number);
    const diffMin = h * 60 + m - (sh * 60 + sm + state.settings.toleransiMenit);
    const isLate = diffMin > 0;
    const record: PresensiRecord = {
      id: uid('pr'),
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
    if (!canActOnPegawai(pegawaiId)) return;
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
    if (!currentUser) return { ok: false, error: 'Sesi pengguna tidak valid.' };
    const effectivePegawaiId = isAdminRole() ? c.pegawaiId : (currentUser.pegawaiId ?? '');
    if (!effectivePegawaiId) return { ok: false, error: 'Profil pegawai belum tertaut.' };
    if (c.tanggalSelesai < c.tanggalMulai) {
      return { ok: false, error: 'Tanggal selesai tidak boleh sebelum tanggal mulai.' };
    }
    const overlap = state.cuti.some(
      (existing) =>
        existing.pegawaiId === effectivePegawaiId &&
        (existing.status === 'diajukan' || existing.status === 'disetujui') &&
        !(c.tanggalSelesai < existing.tanggalMulai || c.tanggalMulai > existing.tanggalSelesai)
    );
    if (overlap) {
      return { ok: false, error: 'Tanggal pengajuan tumpang tindih dengan cuti yang sudah ada.' };
    }
    const created: CutiRequest = {
      ...c,
      pegawaiId: effectivePegawaiId,
      id: uid('ct'),
      status: 'diajukan',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      cuti: [created, ...prev.cuti],
      auditLog: pushAudit(prev, 'SUBMIT_CUTI', created.id, `Pengajuan cuti ${created.jenisCuti}`),
    }));
    return { ok: true };
  };

  const processCuti: SimpegContextValue['processCuti'] = (id, status, catatanAdmin) => {
    if (!isAdminRole()) return;
    const nomorSurat = status === 'disetujui' ? `850/CT-SMK3/${Math.floor(100 + Math.random() * 899)}` : undefined;
    const qrToken = status === 'disetujui' ? `QR-CT-${Date.now().toString().slice(-6)}` : undefined;
    setState((prev) => {
      const targetCuti = prev.cuti.find((c) => c.id === id);
      const targetPegawai = targetCuti
        ? prev.pegawai.find((p) => p.id === targetCuti.pegawaiId)
        : undefined;
      const nextSurat =
        status === 'disetujui' && targetCuti && nomorSurat && qrToken
          ? [
              {
                id: uid('sr'),
                nomorSurat,
                jenisSurat: 'Surat Izin Cuti',
                perihal: `Persetujuan Cuti ${targetCuti.jenisCuti} a.n. ${targetPegawai?.nama ?? targetCuti.pegawaiId}`,
                pegawaiId: targetCuti.pegawaiId,
                tanggalSurat: new Date().toISOString().slice(0, 10),
                qrToken,
                penandatangan: prev.settings.kepalaSekolahNama,
              },
              ...prev.surat,
            ]
          : prev.surat;
      return {
        ...prev,
        cuti: prev.cuti.map((c) =>
          c.id === id ? { ...c, status, catatanAdmin, nomorSurat, qrToken } : c
        ),
        surat: nextSurat,
        auditLog: pushAudit(prev, 'PROCESS_CUTI', id, `Cuti ${status}`),
      };
    });
  };

  const submitPerubahanData: SimpegContextValue['submitPerubahanData'] = (req) => {
    if (!currentUser) return;
    const effectivePegawaiId = isAdminRole() ? req.pegawaiId : (currentUser.pegawaiId ?? '');
    if (!effectivePegawaiId) return;
    const created: PerubahanDataRequest = {
      ...req,
      pegawaiId: effectivePegawaiId,
      id: uid('pd'),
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
      id: uid('sr'),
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
    if (!currentUser) return;
    const created: PengumumanPesan = {
      ...p,
      tipe: isAdminRole() ? p.tipe : 'pesan',
      pengirim: currentUser.namaTampilan,
      penerimaGrup: isAdminRole() ? p.penerimaGrup : 'Admin TU',
      id: uid('ps'),
      tanggal: new Date().toISOString().slice(0, 10),
      dibaca: false,
    };
    setState((prev) => ({
      ...prev,
      pesan: [created, ...prev.pesan],
      auditLog: pushAudit(prev, 'SEND_MESSAGE', created.penerimaGrup, created.judul),
    }));
  };

  const markPesanRead: SimpegContextValue['markPesanRead'] = (id) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      pesan: prev.pesan.map((p) => (p.id === id ? { ...p, dibaca: true } : p)),
    }));
  };

  const addHariLibur: SimpegContextValue['addHariLibur'] = (h) => {
    if (!isAdminRole()) return;
    setState((prev) => ({
      ...prev,
      hariLibur: [...prev.hariLibur, { ...h, id: uid('hl') }],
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

  const updateUserAccount: SimpegContextValue['updateUserAccount'] = (userId, patch) => {
    if (!isSuperAdminRole()) return;
    if (userId === currentUser?.id && (patch.role !== undefined || patch.status !== undefined)) {
      return;
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, ...patch } : u)),
      auditLog: pushAudit(prev, 'UPDATE_USER', userId, 'Memperbarui peran/status akun'),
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
        gasUrl: gasUrlState,
        syncStatus,
        setGasEndpoint,
        migrateLocalToDrive,
        backupToDrive,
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
        updateUserAccount,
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
