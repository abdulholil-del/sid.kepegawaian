import React, { useState } from 'react';
import {
  Award,
  Bell,
  Briefcase,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  FolderArchive,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Search,
  Settings,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useSimpeg } from '../../context/SimpegContext';
import { UserRole } from '../../types/simpeg';
import { isMessageVisibleToUser } from '../../utils/kepegawaian';

export type PageKey =
  | 'dashboard'
  | 'pegawai'
  | 'profil'
  | 'dokumen'
  | 'presensi'
  | 'jadwal'
  | 'cuti'
  | 'duk'
  | 'mutasi'
  | 'kinerja'
  | 'laporan'
  | 'surat'
  | 'pesan'
  | 'pengaturan'
  | 'bantuan';

interface NavItem {
  key: PageKey;
  label: string;
  icon: React.ReactNode;
  roles: UserRole[];
  group: string;
  badge?: number;
}

export const AppShell: React.FC<{
  activePage: PageKey;
  onNavigate: (page: PageKey, pegawaiId?: string) => void;
  globalSearch: string;
  onGlobalSearch: (q: string) => void;
  children: React.ReactNode;
}> = ({ activePage, onNavigate, globalSearch, onGlobalSearch, children }) => {
  const { currentUser, currentPegawai, settings, cuti, dokumen, pesan, syncStatus, gasUrl, logout } = useSimpeg();
  const [mobileOpen, setMobileOpen] = useState(false);

  const role = currentUser?.role ?? 'user';
  const pendingCuti = cuti.filter((c) => c.status === 'diajukan').length;
  const pendingDoc = dokumen.filter((d) => d.statusVerifikasi === 'menunggu').length;
  const unreadPesan = pesan.filter(
    (p) => !p.dibaca && isMessageVisibleToUser(p, currentUser, currentPegawai)
  ).length;

  const navItems: NavItem[] = [
    { key: 'dashboard', label: 'Dashboard Utama', icon: <LayoutDashboard className="w-[18px] h-[18px]" />, roles: ['super_admin', 'admin', 'user'], group: 'DASHBOARD' },
    { key: 'pegawai', label: 'Data Guru & Tendik', icon: <Users className="w-[18px] h-[18px]" />, roles: ['super_admin', 'admin'], group: 'DATA MASTER & PEGAWAI' },
    { key: 'profil', label: 'Profil & Kartu Digital', icon: <UserCheck className="w-[18px] h-[18px]" />, roles: ['super_admin', 'admin', 'user'], group: 'DATA MASTER & PEGAWAI' },
    { key: 'dokumen', label: 'Dokumen & Arsip', icon: <FolderArchive className="w-[18px] h-[18px]" />, roles: ['super_admin', 'admin', 'user'], group: 'DATA MASTER & PEGAWAI', badge: role !== 'user' ? pendingDoc : undefined },
    { key: 'presensi', label: 'Presensi & Geofence', icon: <MapPin className="w-[18px] h-[18px]" />, roles: ['super_admin', 'admin', 'user'], group: 'PRESENSI & JADWAL' },
    { key: 'jadwal', label: 'Jadwal & Hari Libur', icon: <CalendarDays className="w-[18px] h-[18px]" />, roles: ['super_admin', 'admin', 'user'], group: 'PRESENSI & JADWAL' },
    { key: 'cuti', label: 'Pengajuan Cuti & Izin', icon: <ClipboardCheck className="w-[18px] h-[18px]" />, roles: ['super_admin', 'admin', 'user'], group: 'LAYANAN & KARIER', badge: role !== 'user' ? pendingCuti : undefined },
    { key: 'duk', label: 'DUK, KGB & Pangkat', icon: <Award className="w-[18px] h-[18px]" />, roles: ['super_admin', 'admin', 'user'], group: 'LAYANAN & KARIER' },
    { key: 'mutasi', label: 'Mutasi & Pensiun', icon: <Briefcase className="w-[18px] h-[18px]" />, roles: ['super_admin', 'admin'], group: 'LAYANAN & KARIER' },
    { key: 'kinerja', label: 'Kinerja & Kebutuhan Guru', icon: <FileCheck2 className="w-[18px] h-[18px]" />, roles: ['super_admin', 'admin', 'user'], group: 'KINERJA & SURAT' },
    { key: 'surat', label: 'Arsip SK & Surat QR', icon: <FileText className="w-[18px] h-[18px]" />, roles: ['super_admin', 'admin', 'user'], group: 'KINERJA & SURAT' },
    { key: 'laporan', label: 'Laporan & Cetak F4', icon: <FileSpreadsheet className="w-[18px] h-[18px]" />, roles: ['super_admin', 'admin'], group: 'KINERJA & SURAT' },
    { key: 'pesan', label: 'Pesan & Pengumuman', icon: <MessageSquare className="w-[18px] h-[18px]" />, roles: ['super_admin', 'admin', 'user'], group: 'KOMUNIKASI & SISTEM', badge: unreadPesan },
    { key: 'pengaturan', label: 'Pengaturan & Audit', icon: <Settings className="w-[18px] h-[18px]" />, roles: ['super_admin'], group: 'KOMUNIKASI & SISTEM' },
    { key: 'bantuan', label: 'Panduan & Bantuan', icon: <HelpCircle className="w-[18px] h-[18px]" />, roles: ['super_admin', 'admin', 'user'], group: 'KOMUNIKASI & SISTEM' },
  ];

  const visibleItems = navItems.filter((item) => item.roles.includes(role));
  const groups = Array.from(new Set(visibleItems.map((i) => i.group)));

  const handleSelect = (key: PageKey) => {
    onNavigate(key, key === 'profil' ? currentPegawai?.id : undefined);
    setMobileOpen(false);
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full text-[#E2E8F0]">
      <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white p-1 border border-[#F2B705]/60 flex items-center justify-center shadow-md shrink-0">
            <img src="./logo-smkn3.png" alt="Logo SMKN 3 Tangerang" className="w-full h-full object-contain" />
          </div>
          <div className="min-w-0">
            <div className="font-display font-semibold text-sm text-white truncate">
              {settings.namaSekolah}
            </div>
            <div className="text-[10px] font-semibold tracking-wider text-[#F2B705] uppercase">
              SID Kepegawaian
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1 rounded text-slate-300 hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {groups.map((grp) => (
          <div key={grp}>
            <div className="px-3 mb-1.5 text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
              {grp}
            </div>
            <div className="space-y-0.5">
              {visibleItems
                .filter((i) => i.group === grp)
                .map((item) => {
                  const isActive = activePage === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleSelect(item.key)}
                      className={`relative w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors ${
                        isActive
                          ? 'bg-white/10 text-white'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#F2B705]" />
                      )}
                      <span className="flex items-center gap-3 min-w-0">
                        <span className={isActive ? 'text-[#F2B705]' : 'text-slate-400'}>
                          {item.icon}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#D64545] text-white">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-white/10 bg-[#081020]/60">
        <div className="flex items-center justify-between gap-2 px-2 py-1.5">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">
              {currentUser?.namaTampilan}
            </div>
            <div className="text-[11px] text-emerald-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              {role === 'super_admin' ? 'Super Admin' : role === 'admin' ? 'Admin TU' : 'Pegawai'}
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Keluar"
            className="p-2 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F8FB]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[260px] shrink-0 sidebar-filigree sticky top-0 h-screen no-print">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-[270px] max-w-[85vw] sidebar-filigree h-full z-10">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E2E8F0] px-4 lg:px-6 h-16 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#E2E8F0] text-[#1F2A37]"
              aria-label="Buka menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            {role !== 'user' ? (
              <div className="relative max-w-md w-full hidden sm:block">
                <Search className="w-4 h-4 text-[#5B6B7C] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => {
                    onGlobalSearch(e.target.value);
                    if (activePage !== 'pegawai' && e.target.value.trim()) {
                      onNavigate('pegawai');
                    }
                  }}
                  placeholder="Cari NIP, nama guru, atau berkas..."
                  className="w-full h-10 pl-9 pr-3 text-sm rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:outline-none focus:border-[#0B4F9E]"
                />
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-[#5B6B7C]">
                <span className="px-2.5 py-1 rounded-md bg-[#EEF5FC] text-[#0B4F9E] font-semibold">
                  Portal Layanan Pegawai
                </span>
                <span className="truncate">{currentPegawai?.jabatan ?? settings.namaSekolah}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
                syncStatus === 'error'
                  ? 'bg-[#FDECEC] text-[#C53030] border-[#F8C2C2]'
                  : syncStatus === 'syncing'
                  ? 'bg-[#FEF8E7] text-[#9A6700] border-[#F8DF9C]'
                  : 'bg-[#E8F8F0] text-[#167A45] border-[#BBEBD0]'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  syncStatus === 'error'
                    ? 'bg-[#D64545]'
                    : syncStatus === 'syncing'
                    ? 'bg-[#E8A317]'
                    : 'bg-[#1E9E5A]'
                }`}
              />
              {gasUrl
                ? syncStatus === 'syncing'
                  ? 'Menyinkronkan Drive...'
                  : syncStatus === 'error'
                  ? 'Gagal Sinkron Drive'
                  : 'Google Drive Aktif'
                : 'Sinkron Lokal Aktif'}
            </span>
            <button
              type="button"
              onClick={() => handleSelect('pesan')}
              className="relative p-2 rounded-lg border border-[#E2E8F0] text-[#5B6B7C] hover:text-[#1F2A37] hover:bg-slate-50"
              aria-label="Notifikasi & Pesan"
            >
              <Bell className="w-4 h-4" />
              {unreadPesan > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#D64545] text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadPesan}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => handleSelect('profil')}
              className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg border border-[#E2E8F0] hover:bg-slate-50"
            >
              <div className="w-7 h-7 rounded-full bg-[#0B4F9E] text-white text-xs font-bold flex items-center justify-center">
                {currentUser?.namaTampilan.slice(0, 2).toUpperCase()}
              </div>
              <span className="hidden sm:inline text-xs font-semibold text-[#1F2A37] max-w-[130px] truncate">
                {currentUser?.namaTampilan}
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-[#5B6B7C]" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#E2E8F0] grid grid-cols-5 h-16 no-print">
        {[
          { key: 'dashboard' as PageKey, label: 'Beranda', icon: <LayoutDashboard className="w-5 h-5" /> },
          { key: 'presensi' as PageKey, label: 'Presensi', icon: <MapPin className="w-5 h-5" /> },
          { key: 'cuti' as PageKey, label: 'Layanan', icon: <ClipboardCheck className="w-5 h-5" /> },
          { key: 'pesan' as PageKey, label: 'Pesan', icon: <MessageSquare className="w-5 h-5" /> },
          { key: 'profil' as PageKey, label: 'Profil', icon: <UserCheck className="w-5 h-5" /> },
        ].map((m) => {
          const active = activePage === m.key;
          return (
            <button
              key={m.key}
              type="button"
              onClick={() => handleSelect(m.key)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                active ? 'text-[#0B4F9E]' : 'text-[#5B6B7C]'
              }`}
            >
              {m.icon}
              <span>{m.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
