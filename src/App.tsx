import React, { useEffect, useState } from 'react';
import { SimpegProvider, useSimpeg } from './context/SimpegContext';
import { AppShell, PageKey } from './components/layout/AppShell';
import { UserRole } from './types/simpeg';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { PegawaiPage } from './pages/PegawaiPage';
import { ProfilPegawaiPage } from './pages/ProfilPegawaiPage';
import { DokumenPage } from './pages/DokumenPage';
import { PresensiPage } from './pages/PresensiPage';
import { CutiPage } from './pages/CutiPage';
import { DukKgbPage } from './pages/DukKgbPage';
import {
  BantuanPage,
  JadwalPage,
  KinerjaKebutuhanPage,
  LaporanPage,
  MutasiPensiunPage,
} from './pages/SecondaryPages';
import { PengaturanPage, SuratPesanPage } from './pages/OperationsPages';

const PAGE_ROLES: Record<PageKey, UserRole[]> = {
  dashboard: ['super_admin', 'admin', 'user'],
  pegawai: ['super_admin', 'admin'],
  profil: ['super_admin', 'admin', 'user'],
  dokumen: ['super_admin', 'admin', 'user'],
  presensi: ['super_admin', 'admin', 'user'],
  jadwal: ['super_admin', 'admin', 'user'],
  cuti: ['super_admin', 'admin', 'user'],
  duk: ['super_admin', 'admin', 'user'],
  mutasi: ['super_admin', 'admin'],
  kinerja: ['super_admin', 'admin', 'user'],
  laporan: ['super_admin', 'admin'],
  surat: ['super_admin', 'admin', 'user'],
  pesan: ['super_admin', 'admin', 'user'],
  pengaturan: ['super_admin'],
  bantuan: ['super_admin', 'admin', 'user'],
};

const MainRouter: React.FC = () => {
  const { currentUser } = useSimpeg();
  const [activePage, setActivePage] = useState<PageKey>('dashboard');
  const [selectedPegawaiId, setSelectedPegawaiId] = useState<string | undefined>(undefined);
  const [globalSearch, setGlobalSearch] = useState('');

  useEffect(() => {
    if (!currentUser) {
      setActivePage('dashboard');
      setSelectedPegawaiId(undefined);
      setGlobalSearch('');
      return;
    }
    if (!PAGE_ROLES[activePage].includes(currentUser.role)) {
      setActivePage('dashboard');
      setSelectedPegawaiId(undefined);
    }
  }, [currentUser, activePage]);

  if (!currentUser) {
    return <LoginPage />;
  }

  const handleNavigate = (page: PageKey, pegawaiId?: string) => {
    if (!PAGE_ROLES[page].includes(currentUser.role)) {
      setActivePage('dashboard');
      return;
    }
    setActivePage(page);
    setSelectedPegawaiId(currentUser.role === 'user' ? undefined : pegawaiId);
  };

  const safePage: PageKey = PAGE_ROLES[activePage].includes(currentUser.role)
    ? activePage
    : 'dashboard';

  return (
    <AppShell
      activePage={safePage}
      onNavigate={handleNavigate}
      globalSearch={globalSearch}
      onGlobalSearch={setGlobalSearch}
    >
      {safePage === 'dashboard' && <DashboardPage onNavigate={handleNavigate} />}
      {safePage === 'pegawai' && (
        <PegawaiPage
          initialSearch={globalSearch}
          onOpenProfil={(id) => handleNavigate('profil', id)}
        />
      )}
      {safePage === 'profil' && (
        <ProfilPegawaiPage
          pegawaiId={selectedPegawaiId}
          onBack={currentUser.role !== 'user' ? () => handleNavigate('pegawai') : undefined}
        />
      )}
      {safePage === 'dokumen' && <DokumenPage />}
      {safePage === 'presensi' && <PresensiPage />}
      {safePage === 'jadwal' && <JadwalPage />}
      {safePage === 'cuti' && <CutiPage />}
      {safePage === 'duk' && <DukKgbPage />}
      {safePage === 'mutasi' && <MutasiPensiunPage />}
      {safePage === 'kinerja' && <KinerjaKebutuhanPage />}
      {safePage === 'laporan' && <LaporanPage />}
      {safePage === 'surat' && <SuratPesanPage mode="surat" />}
      {safePage === 'pesan' && <SuratPesanPage mode="pesan" />}
      {safePage === 'pengaturan' && <PengaturanPage />}
      {safePage === 'bantuan' && <BantuanPage />}
    </AppShell>
  );
};

export function App() {
  return (
    <SimpegProvider>
      <MainRouter />
    </SimpegProvider>
  );
}

export default App;
