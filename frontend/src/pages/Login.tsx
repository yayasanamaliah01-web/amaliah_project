import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LogIn,
  UserPlus,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Lock,
  Mail,
  User,
  Phone,
  Eye,
  EyeOff,
  ShieldCheck,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { api } from '../services/api';

export default function LoginPage({
  onBack,
  onSuccess,
}: {
  onBack: () => void;
  onSuccess?: () => void;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register, loginWithGoogle } = useAppContext();
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  // Read location state if redirected from checkout or protected route
  const redirectPath = (location.state as any)?.redirect;
  const checkoutState = (location.state as any)?.checkoutState;
  const redirectMessage = (location.state as any)?.message;

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Forgot password state
  const [isForgotMode, setIsForgotMode] = useState(false);
  const [forgotStep, setForgotStep] = useState<'REQUEST' | 'RESET'>('REQUEST');
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Register form state (Donatur only)
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');

  // Email verification state
  const [isVerifyEmailMode, setIsVerifyEmailMode] = useState(false);
  const [verifyEmailAddress, setVerifyEmailAddress] = useState('');
  const [verifyOtp, setVerifyOtp] = useState('');

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const navigateAfterAuth = () => {
    if (checkoutState && redirectPath) {
      navigate(redirectPath, { state: checkoutState });
    } else if (redirectPath) {
      navigate(redirectPath);
    } else if (onSuccess) {
      onSuccess();
    } else {
      navigate('/dashboard');
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    try {
      await login(loginEmail, loginPassword);
      setSuccessMsg('Login berhasil! Mengalihkan...');
      setTimeout(() => {
        navigateAfterAuth();
      }, 500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal masuk. Periksa email dan password Anda.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!regName.trim() || !regEmail.trim() || !regPassword.trim()) {
      setErrorMsg('Harap lengkapi semua kolom yang wajib diisi.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await register(regName, regEmail, regPassword, regPhone);
      setVerifyEmailAddress(regEmail.trim().toLowerCase());
      setVerifyOtp('');
      setIsVerifyEmailMode(true);
      setSuccessMsg(
        res?.message ||
          'Pendaftaran berhasil! Silakan cek email Anda untuk kode verifikasi 6 digit sebelum masuk.',
      );
    } catch (err: any) {
      setErrorMsg(err.message || 'Pendaftaran gagal. Email mungkin sudah terdaftar.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!verifyOtp.trim()) {
      setErrorMsg('Masukkan kode verifikasi 6 digit dari email Anda.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.auth.verifyEmail({
        email: verifyEmailAddress,
        otp: verifyOtp.trim(),
      });
      setLoginEmail(verifyEmailAddress);
      setIsVerifyEmailMode(false);
      setIsRegisterMode(false);
      setVerifyOtp('');
      setSuccessMsg(res.message || 'Email berhasil diverifikasi! Silakan masuk dengan akun Anda.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Kode verifikasi tidak valid atau kedaluwarsa.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!verifyEmailAddress || isLoading) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsLoading(true);
    try {
      const res = await api.auth.resendVerification({ email: verifyEmailAddress });
      setSuccessMsg(res.message || 'Kode verifikasi baru telah dikirim ke email Anda.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal mengirim ulang kode verifikasi.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      setErrorMsg('Masukkan alamat email Anda.');
      return;
    }
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const res = await api.auth.forgotPassword({ email: forgotEmail.trim() });
      setSuccessMsg(res.message || 'Kode verifikasi telah dikirim ke email Anda.');
      setForgotStep('RESET');
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal mengirim instruksi reset password.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetOtp.trim() || !newPassword.trim()) {
      setErrorMsg('Harap masukkan kode OTP 6 digit dan kata sandi baru.');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg('Kata sandi baru minimal 6 karakter.');
      return;
    }
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const res = await api.auth.resetPassword({ token: resetOtp.trim(), newPassword });
      setSuccessMsg(res.message || 'Kata sandi berhasil diperbarui! Mengalihkan ke login...');
      setTimeout(() => {
        setIsForgotMode(false);
        setForgotStep('REQUEST');
        setLoginEmail(forgotEmail);
        setLoginPassword('');
        setSuccessMsg('Kata sandi berhasil diperbarui. Silakan masuk menggunakan kata sandi baru Anda.');
      }, 1200);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal mereset kata sandi. Periksa kode verifikasi.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setErrorMsg(null);

    let clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      try {
        const res = await api.auth.getGoogleClientId();
        clientId = res.clientId;
      } catch (_) {}
    }

    if (!clientId) {
      setErrorMsg('Google OAuth Client ID belum dikonfigurasi di server.');
      setIsLoading(false);
      return;
    }

    const redirectUri = window.location.origin + '/auth/google/callback';

    // Persist redirect intent for OAuth callback
    if (redirectPath) {
      sessionStorage.setItem('amaliah_oauth_redirect', redirectPath);
      if (checkoutState) {
        sessionStorage.setItem('amaliah_oauth_checkout', JSON.stringify(checkoutState));
      }
    }

    // 1. Try Google Identity Services (GIS) if loaded on HTTPS
    const isHttps = window.location.protocol === 'https:';
    if (isHttps && typeof (window as any).google?.accounts?.id !== 'undefined') {
      try {
        (window as any).google.accounts.id.initialize({
          client_id: clientId,
          use_fedcm_for_prompt: true,
          callback: async (response: any) => {
            try {
              await loginWithGoogle(response.credential);
              setSuccessMsg('Login dengan Google berhasil! Mengalihkan...');
              setTimeout(() => {
                navigateAfterAuth();
              }, 500);
            } catch (err: any) {
              setErrorMsg(err.message || 'Gagal login via Google');
            } finally {
              setIsLoading(false);
            }
          },
        });
        (window as any).google.accounts.id.prompt((notification: any) => {
          if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
            redirectToGoogleOAuth(clientId, redirectUri);
          }
        });
        return;
      } catch (_) {
        // Fallback to OAuth redirect
      }
    }

    // 2. Direct OAuth redirect flow (ideal for localhost development & reliable fallback)
    redirectToGoogleOAuth(clientId, redirectUri);
  };

  const redirectToGoogleOAuth = (clientId: string, redirectUri: string) => {
    const scope = encodeURIComponent('openid profile email');
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${scope}&access_type=offline&prompt=consent`;
    window.location.href = authUrl;
  };

  return (
    <div className="min-h-screen bg-white flex flex-col justify-center py-8">
      {/* Main Form Content */}
      <div className="max-w-md w-full mx-auto px-5 sm:px-6">
        {/* Simple Back Button */}
        <button
          onClick={onBack}
          className="p-2 -ml-2 rounded-full hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer mb-3"
          aria-label="Kembali"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="mb-5">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">
            {isVerifyEmailMode
              ? 'Verifikasi Email'
              : isForgotMode
              ? (forgotStep === 'REQUEST' ? 'Lupa Kata Sandi' : 'Reset Kata Sandi')
              : isRegisterMode
              ? 'Daftar Akun Donatur'
              : 'Masuk ke Akun'}
          </h1>
          {isVerifyEmailMode && (
            <p className="text-xs text-slate-500 mt-1">
              Masukkan kode verifikasi 6 digit yang telah dikirim ke{' '}
              <span className="font-medium text-slate-700">{verifyEmailAddress}</span>.
            </p>
          )}
          {isForgotMode && !isVerifyEmailMode && (
            <p className="text-xs text-slate-500 mt-1">
              {forgotStep === 'REQUEST'
                ? 'Masukkan alamat email Anda untuk menerima 6 digit kode verifikasi.'
                : `Kode verifikasi telah dikirim ke ${forgotEmail}. Silakan periksa email Anda.`}
            </p>
          )}
        </div>

        {/* Feedback messages */}
        {redirectMessage && !errorMsg && !successMsg && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5 text-amber-900 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span className="font-medium">{redirectMessage}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-rose-700 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-emerald-800 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {isVerifyEmailMode ? (
          /* ================= EMAIL VERIFICATION FLOW ================= */
          <form onSubmit={handleVerifyEmailSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Kode Verifikasi (6 Digit)
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={verifyOtp}
                onChange={(e) => setVerifyOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="w-full px-4 py-3 bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white text-slate-800 text-center text-base font-semibold tracking-[0.35em] transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" /> Verifikasi Email
                </>
              )}
            </button>

            <div className="flex items-center justify-between pt-1 text-xs">
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={isLoading}
                className="text-emerald-700 font-medium hover:underline cursor-pointer disabled:opacity-50"
              >
                Kirim Ulang Kode
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsVerifyEmailMode(false);
                  setIsRegisterMode(false);
                  setErrorMsg(null);
                }}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Kembali ke Login
              </button>
            </div>
          </form>
        ) : isForgotMode ? (
          /* ================= FORGOT PASSWORD FLOW ================= */
          forgotStep === 'REQUEST' ? (
            <form onSubmit={handleForgotRequest} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Email Terdaftar</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white text-slate-800 text-xs font-normal transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                ) : (
                  'Kirim Kode Verifikasi'
                )}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsForgotMode(false);
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className="text-xs text-slate-500 hover:text-emerald-700 font-medium cursor-pointer"
                >
                  Kembali ke Halaman Masuk
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleResetSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Kode Verifikasi (OTP 6 Digit)</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={resetOtp}
                  onChange={(e) => setResetOtp(e.target.value)}
                  placeholder="Contoh: 123456"
                  className="w-full px-3.5 py-2.5 text-center tracking-widest text-lg font-bold bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white text-emerald-800 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Kata Sandi Baru</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white text-slate-800 text-xs font-normal transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                ) : (
                  'Simpan Kata Sandi Baru'
                )}
              </button>

              <div className="flex justify-between items-center text-xs text-slate-500 pt-2">
                <button
                  type="button"
                  onClick={() => setForgotStep('REQUEST')}
                  className="hover:text-emerald-700 cursor-pointer"
                >
                  Kirim Ulang Kode
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsForgotMode(false);
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className="hover:text-emerald-700 font-medium cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </form>
          )
        ) : !isRegisterMode ? (
          /* ================= LOGIN FORM ================= */
          <form onSubmit={handleLoginSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white text-slate-800 text-xs font-normal transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-700">Password</label>
                <button
                  type="button"
                  onClick={() => {
                    setIsForgotMode(true);
                    setForgotStep('REQUEST');
                    setForgotEmail(loginEmail);
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className="text-[11px] font-medium text-emerald-700 hover:underline cursor-pointer"
                >
                  Lupa Password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white text-slate-800 text-xs font-normal transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
              ) : (
                <>
                  <LogIn className="w-4 h-4" /> Masuk
                </>
              )}
            </button>

            {/* Divider */}
            <div className="relative my-3">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-[10px] uppercase">
                <span className="bg-white px-2 text-slate-400 font-medium">atau masuk dengan</span>
              </div>
            </div>

            {/* Google Sign-in Button */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl font-semibold text-xs transition-all flex items-center justify-center gap-2.5 shadow-sm hover:shadow cursor-pointer disabled:opacity-50"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <span>Lanjutkan dengan Google</span>
            </button>

            {/* Switch to Register (Teks di Bawah Button) */}
            <div className="text-center text-xs text-slate-500 pt-3">
              Belum punya akun?{' '}
              <button
                type="button"
                onClick={() => {
                  setIsRegisterMode(true);
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="text-emerald-700 font-semibold hover:underline cursor-pointer"
              >
                Daftar sekarang
              </button>
            </div>
          </form>
        ) : (
          /* ================= REGISTER FORM ================= */
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nama Lengkap *</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Contoh: Ahmad Fauzan"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white text-slate-800 text-xs font-normal transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Email *</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="ahmad@email.com"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white text-slate-800 text-xs font-normal transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Password *</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white text-slate-800 text-xs font-normal transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nomor WhatsApp</label>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="tel"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="08123..."
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white text-slate-800 text-xs font-normal transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" /> Daftar Sekarang
                </>
              )}
            </button>

            {/* Divider */}
            <div className="relative my-3">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-[10px] uppercase">
                <span className="bg-white px-2 text-slate-400 font-medium">atau daftar dengan</span>
              </div>
            </div>

            {/* Google Sign-in Button */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl font-semibold text-xs transition-all flex items-center justify-center gap-2.5 shadow-sm hover:shadow cursor-pointer disabled:opacity-50"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <span>Daftar dengan Google</span>
            </button>

            {/* Switch to Login (Teks di Bawah Button) */}
            <div className="text-center text-xs text-slate-500 pt-3">
              Sudah memiliki akun?{' '}
              <button
                type="button"
                onClick={() => {
                  setIsRegisterMode(false);
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="text-emerald-700 font-semibold hover:underline cursor-pointer"
              >
                Masuk
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
