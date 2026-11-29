import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { login, logout } = useAppContext();

  const [email, setEmail] = useState('admin@amaliah.id');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const demoAccounts = [
    { label: 'Admin Utama', email: 'admin@amaliah.id', pass: 'admin123' },
    { label: 'Bendahara', email: 'bendahara@amaliah.id', pass: 'bendahara123' },
    { label: 'Relawan', email: 'relawan@amaliah.id', pass: 'relawan123' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    try {
      await login(email, password);
      const userStr = localStorage.getItem('amaliah_user');
      const user = userStr ? JSON.parse(userStr) : null;
      const role = user?.role?.toUpperCase();

      if (role === 'DONATUR') {
        logout();
        setErrorMsg('Akses ditolak: Akun ini adalah akun Donatur. Portal ini khusus pengurus pesantren.');
        setIsLoading(false);
        return;
      }

      setSuccessMsg('Login berhasil! Mengalihkan ke panel admin...');
      setTimeout(() => {
        navigate('/admin');
      }, 500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal masuk. Periksa email dan password Anda.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-10 px-4 font-sans text-slate-700">
      <div className="sm:mx-auto sm:w-full sm:max-w-[400px]">
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200/90 text-xs font-medium text-slate-500 hover:text-slate-800 hover:border-slate-300 transition-colors mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Portal Publik</span>
        </button>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7">
          <div className="flex items-center gap-3 pb-5 mb-5 border-b border-slate-100">
            <div className="w-10 h-10 bg-emerald-700 text-white rounded-xl flex items-center justify-center font-semibold text-sm shrink-0">
              SI
            </div>
            <div>
              <h1 className="text-base font-semibold text-slate-700 leading-tight">
                Portal Pengurus Amaliah
              </h1>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Masuk untuk mengelola program, dana, dan penyaluran
              </p>
            </div>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-rose-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-emerald-700 text-xs font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Email Pengurus
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@amaliah.id"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50/60 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-emerald-600 text-slate-700 text-xs font-medium transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50/60 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-emerald-600 text-slate-700 text-xs font-medium transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-full font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Masuk ke Panel Admin</span>
                </>
              )}
            </button>
          </form>

          {/* Akun Demo Cepat */}
          <div className="mt-5 pt-4 border-t border-slate-100">
            <div className="text-[11px] text-slate-400 mb-2">Akun Pengurus:</div>
            <div className="flex flex-wrap gap-1.5">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => {
                    setEmail(acc.email);
                    setPassword(acc.pass);
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                    email === acc.email
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-slate-50 text-slate-500 border-slate-200/80 hover:border-slate-300'
                  }`}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
