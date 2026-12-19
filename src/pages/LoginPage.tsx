import React, { useState } from 'react';
import {
  ArrowRight,
  Clock,
  Eye,
  EyeOff,
  FileCheck2,
  Info,
  Lock,
  QrCode,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useSimpeg } from '../context/SimpegContext';

export const LoginPage: React.FC = () => {
  const { login, settings } = useSimpeg();
  const [roleTab, setRoleTab] = useState<'user' | 'admin'>('user');
  const [username, setUsername] = useState('197405121999032003');
  const [password, setPassword] = useState('123');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleTabChange = (tab: 'user' | 'admin') => {
    setRoleTab(tab);
    setError('');
    if (tab === 'user') {
      setUsername('197405121999032003');
      setPassword('123');
    } else {
      setUsername('admin.tu');
      setPassword('123');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = login(username, password);
    if (!res.ok) setError(res.error ?? 'Gagal masuk');
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[#F4F8FB]">
      {/* Left Hero Panel */}
      <div className="lg:col-span-6 banner-gradient text-white p-8 lg:p-12 flex flex-col justify-between relative overflow-hidden">
        <div className="relative z-10 flex items-center gap-3 bg-white/10 border border-white/15 rounded-xl px-4 py-3 w-fit backdrop-blur-sm">
          <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-[#0B4F9E]" />
          </div>
          <div>
            <div className="font-display font-semibold text-sm">{settings.namaSekolah}</div>
            <div className="text-[11px] text-[#F2B705] font-semibold tracking-wider uppercase">
              Portal Kepegawaian Resmi
            </div>
          </div>
        </div>

        <div className="relative z-10 my-10 space-y-6">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-[#1E9E5A]" />
            Sistem Informasi Manajemen Terpadu
          </span>
          <h1 className="font-display text-3xl lg:text-4xl font-bold leading-tight">
            Selamat Datang di <br />
            <span className="text-[#F2B705]">SID Kepegawaian</span> <br />
            {settings.namaSekolah}
          </h1>
          <p className="text-sm lg:text-base text-blue-100 max-w-lg leading-relaxed">
            Pengelolaan administrasi kepegawaian terpadu, presensi geofence, pengajuan cuti BKN,
            pemantauan DUK/KGB/Pensiun, dan arsip dokumen resmi ber-QR.
          </p>

          <div className="grid sm:grid-cols-3 gap-3 pt-2">
            <div className="bg-white/10 border border-white/15 rounded-xl p-4">
              <Clock className="w-5 h-5 text-[#83f7a9] mb-2" />
              <div className="font-semibold text-xs">Presensi Realtime</div>
              <div className="text-[11px] text-blue-100 mt-1">Validasi radius geofence sekolah</div>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-xl p-4">
              <FileCheck2 className="w-5 h-5 text-[#F2B705] mb-2" />
              <div className="font-semibold text-xs">Layanan Cuti & KGB</div>
              <div className="text-[11px] text-blue-100 mt-1">Otomatisasi jatuh tempo & kuota</div>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-xl p-4">
              <QrCode className="w-5 h-5 text-sky-300 mb-2" />
              <div className="font-semibold text-xs">Arsip QR-Code</div>
              <div className="text-[11px] text-blue-100 mt-1">Verifikasi SK & kartu digital</div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-blue-200 border-t border-white/15 pt-4">
          <span>Versi 1.0 • SID Kepegawaian</span>
          <span className="flex items-center gap-1.5 text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Sistem Siap Digunakan
          </span>
        </div>
      </div>

      {/* Right Login Card */}
      <div className="lg:col-span-6 flex flex-col items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#E2E8F0] shadow-xl p-7 lg:p-8">
          <div className="text-center mb-6">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EEF4FF] border border-[#C7DDF6] flex items-center justify-center mb-3">
              <ShieldCheck className="w-8 h-8 text-[#0B4F9E]" />
            </div>
            <h2 className="font-display text-xl font-bold text-[#1F2A37]">Portal Masuk Pegawai</h2>
            <p className="text-xs font-semibold text-[#0B4F9E] tracking-wide uppercase mt-1">
              {settings.namaSekolah}
            </p>
          </div>

          {/* Role Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F1F5F9] mb-5">
            <button
              type="button"
              onClick={() => handleTabChange('user')}
              className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                roleTab === 'user'
                  ? 'bg-white text-[#0B4F9E] shadow-sm'
                  : 'text-[#5B6B7C] hover:text-[#1F2A37]'
              }`}
            >
              Pegawai (Guru / Tendik)
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('admin')}
              className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                roleTab === 'admin'
                  ? 'bg-white text-[#0B4F9E] shadow-sm'
                  : 'text-[#5B6B7C] hover:text-[#1F2A37]'
              }`}
            >
              Administrator / TU
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1F2A37] mb-1.5">
                NIP / NUPTK / Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#5B6B7C] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan NIP atau username"
                  className="w-full h-11 pl-10 pr-3 text-sm rounded-lg border border-[#CBD5E1] focus:outline-none focus:border-[#0B4F9E] focus:ring-2 focus:ring-[#0B4F9E]/15"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1F2A37] mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#5B6B7C] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full h-11 pl-10 pr-10 text-sm rounded-lg border border-[#CBD5E1] focus:outline-none focus:border-[#0B4F9E] focus:ring-2 focus:ring-[#0B4F9E]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5B6B7C]"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-[#FDECEC] border border-[#F8C2C2] text-xs text-[#C53030] font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full h-11 rounded-lg bg-[#0B4F9E] hover:bg-[#083A75] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <span>Masuk ke Sistem</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Account Switcher */}
          <div className="mt-5 p-3.5 rounded-xl bg-[#FEF8E7] border border-[#F8DF9C] text-xs text-[#5b4300] space-y-2">
            <div className="flex items-center gap-1.5 font-semibold">
              <Info className="w-4 h-4 text-[#9A6700] shrink-0" />
              <span>Akun Demo Cepat (Password: 123)</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setUsername('superadmin');
                  setPassword('123');
                }}
                className="px-2.5 py-1 rounded-md bg-white border border-[#F8DF9C] font-medium hover:bg-amber-50"
              >
                Super Admin (superadmin)
              </button>
              <button
                type="button"
                onClick={() => {
                  setUsername('admin.tu');
                  setPassword('123');
                }}
                className="px-2.5 py-1 rounded-md bg-white border border-[#F8DF9C] font-medium hover:bg-amber-50"
              >
                Admin TU (admin.tu)
              </button>
              <button
                type="button"
                onClick={() => {
                  setUsername('197405121999032003');
                  setPassword('123');
                }}
                className="px-2.5 py-1 rounded-md bg-white border border-[#F8DF9C] font-medium hover:bg-amber-50"
              >
                Guru (Ratna Juwita)
              </button>
            </div>
          </div>
        </div>
        <p className="mt-6 text-xs text-[#5B6B7C]">
          © 2026 {settings.namaSekolah} • SID Kepegawaian
        </p>
      </div>
    </div>
  );
};
