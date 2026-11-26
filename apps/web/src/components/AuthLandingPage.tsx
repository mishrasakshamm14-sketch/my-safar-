import React, { useState } from 'react';
import {
  Lock,
  ShieldCheck,
  Eye,
  EyeOff,
  MapPin,
  Wrench,
  ShieldAlert,
  Compass,
  ArrowRight,
  UserPlus,
  LogIn,
  CheckCircle2,
  AlertCircle,
  Mail,
  KeyRound,
  ArrowLeft,
} from 'lucide-react';
import { api } from '../lib/api';
import { SafarLogo } from './SafarLogo';
import { LegalPolicyModal } from './LegalPolicyModal';

interface AuthLandingPageProps {
  onAuthenticated: (user: any) => void;
}

export const AuthLandingPage: React.FC<AuthLandingPageProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [homeCity, setHomeCity] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [devPreviewCode, setDevPreviewCode] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [legalTab, setLegalTab] = useState<'privacy' | 'terms' | 'safety' | null>(null);

  const parseFriendlyError = (err: any, fallback: string): string => {
    const raw = err?.message || '';
    try {
      const jsonStart = raw.indexOf('{');
      if (jsonStart !== -1) {
        const parsed = JSON.parse(raw.slice(jsonStart));
        if (parsed?.detail) {
          return typeof parsed.detail === 'string' ? parsed.detail : fallback;
        }
      }
    } catch {
      // ignore parse failure
    }
    return fallback;
  };

  const handleLoginOrRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }

    if (mode === 'register') {
      if (fullName.trim().length < 2) {
        setErrorMsg('Please enter your full name (at least 2 characters).');
        return;
      }
      if (password.length < 8) {
        setErrorMsg('For your safety, please use a password with at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match. Please double-check both fields.');
        return;
      }
    }

    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await api.login(cleanEmail, password)
          : await api.register({
              email: cleanEmail,
              password,
              full_name: fullName.trim(),
              home_city: homeCity.trim() || 'India',
            });

      localStorage.setItem('safar_token', res.access_token);
      const verifiedUser = await api.getMe();
      onAuthenticated(verifiedUser);
    } catch (err: any) {
      setErrorMsg(
        parseFriendlyError(
          err,
          mode === 'login'
            ? 'Incorrect email or password. Please try again.'
            : 'Could not create your account. Please verify your details.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRequestResetEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setDevPreviewCode(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setErrorMsg('Please enter your registered email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.forgotPassword(cleanEmail);
      setSuccessMsg(res.message || 'Recovery code sent! Check your email inbox.');
      if (res.dev_preview_code) {
        setDevPreviewCode(res.dev_preview_code);
      }
      setMode('reset');
    } catch (err: any) {
      setErrorMsg(parseFriendlyError(err, 'Could not send reset email. Please check your email address.'));
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (resetCode.trim().length !== 6) {
      setErrorMsg('Please enter the 6-digit recovery code sent to your email.');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('Your new password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('New passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.resetPassword({
        email: email.trim().toLowerCase(),
        code: resetCode.trim(),
        new_password: password,
      });
      setSuccessMsg(res.message || 'Password updated! You can now sign in with your new password.');
      setResetCode('');
      setPassword('');
      setConfirmPassword('');
      setDevPreviewCode(null);
      setMode('login');
    } catch (err: any) {
      setErrorMsg(parseFriendlyError(err, 'Invalid or expired recovery code. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength =
    password.length === 0
      ? null
      : password.length < 8
      ? { label: 'Too short (min 8 chars)', color: 'text-rose-600' }
      : /[A-Z]/.test(password) && /[0-9]/.test(password) && password.length >= 10
      ? { label: 'Strong protection', color: 'text-emerald-700' }
      : { label: 'Good protection', color: 'text-amber-700' };

  return (
    <div className="min-h-screen bg-forest-950 text-ivory-100 flex flex-col lg:flex-row">
      {/* Left Editorial Canvas: Authentic Indian Road Travel Spirit */}
      <div className="relative lg:w-[54%] flex flex-col justify-between p-6 sm:p-10 lg:p-14 overflow-hidden bg-forest-950 border-b lg:border-b-0 lg:border-r border-forest-800">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35 mix-blend-luminosity scale-105"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=1800&auto=format&fit=crop&q=80')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-forest-950/95 via-forest-950/85 to-forest-900/75" />

        {/* Top Brand Lockup */}
        <div className="relative z-10 flex items-center space-x-3">
          <SafarLogo size="lg" />
          <div>
            <div className="flex items-baseline space-x-2 leading-none">
              <span className="font-display font-extrabold text-3xl tracking-tight text-ivory-50">
                SAFAR
              </span>
              <span className="font-devanagari text-terracotta-400 text-xl font-bold">सफ़र</span>
            </div>
            <p className="font-editorial italic text-xs text-sandstone-300 mt-0.5">
              The Journey Is Yours
            </p>
          </div>
        </div>

        {/* Center Emotional Storytelling */}
        <div className="relative z-10 my-10 lg:my-14 max-w-xl space-y-5">
          <div className="inline-flex items-center space-x-2 bg-forest-900/90 border border-sandstone-400/30 px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-widest text-terracotta-400">
            <Compass className="w-3.5 h-3.5" />
            <span>PRIVATE ROAD TRAVEL ECOSYSTEM</span>
          </div>

          <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl leading-none tracking-tight text-ivory-50 uppercase">
            Some Roads Take You Places. Others Change You.
          </h1>

          <p className="text-sandstone-300 text-sm sm:text-base leading-relaxed">
            Sign in to unlock your personal garage, Google Maps route & fuel estimator, offline
            Vehicle Doctor, Indian destination discovery, and Guardian 112 highway safety — all
            strictly private to your account.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="flex items-start space-x-2.5 bg-forest-900/70 border border-forest-800 rounded-2xl p-3.5 backdrop-blur-sm">
              <MapPin className="w-4 h-4 text-terracotta-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-ivory-100">Google Maps & Fuel Math</p>
                <p className="text-[11px] text-sandstone-400">
                  Real Indian fuel prices, custom mileage & GPS routes.
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-2.5 bg-forest-900/70 border border-forest-800 rounded-2xl p-3.5 backdrop-blur-sm">
              <Wrench className="w-4 h-4 text-sandstone-300 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-ivory-100">Offline Vehicle Doctor</p>
                <p className="text-[11px] text-sandstone-400">
                  Instant breakdown guides even in zero-network ghats.
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-2.5 bg-forest-900/70 border border-forest-800 rounded-2xl p-3.5 backdrop-blur-sm">
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-ivory-100">Guardian 112 Safety</p>
                <p className="text-[11px] text-sandstone-400">
                  Private emergency contacts & live SOS protection.
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-2.5 bg-forest-900/70 border border-forest-800 rounded-2xl p-3.5 backdrop-blur-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-ivory-100">100% Private Account</p>
                <p className="text-[11px] text-sandstone-400">
                  Bcrypt-12 encryption. Zero data sharing or ad tracking.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Motto */}
        <div className="relative z-10 text-[11px] text-sandstone-400 flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-forest-800/80">
          <span>Plan · Explore · Connect · Solve · Protect · Remember</span>
          <span className="font-mono text-emerald-400 flex items-center space-x-1">
            <Lock className="w-3 h-3" />
            <span>End-to-End Protected Access</span>
          </span>
        </div>
      </div>

      {/* Right Access Gate: Sign In, Create Account & Email Password Recovery */}
      <div className="flex-1 bg-ivory-100 text-forest-900 flex items-center justify-center p-6 sm:p-10 lg:p-14">
        <div className="w-full max-w-md space-y-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-terracotta-600">
              <Lock className="w-3.5 h-3.5" />
              <span>Private Member Access</span>
            </div>
            <h2 className="font-display font-extrabold text-3xl text-forest-950 tracking-tight">
              {mode === 'login' && 'Welcome Back, Traveller'}
              {mode === 'register' && 'Start Your Private Safar'}
              {mode === 'forgot' && 'Recover Your Account'}
              {mode === 'reset' && 'Set a New Password'}
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              {mode === 'login' &&
                'Sign in with your private credentials to access your routes, vehicles, wallet, and safety tools.'}
              {mode === 'register' &&
                'Create a free private account. Your password is encrypted with Bcrypt and never shared with anyone.'}
              {mode === 'forgot' &&
                'Enter your registered email address and we will send a 6-digit one-time recovery code to get you back on the road.'}
              {mode === 'reset' &&
                'Enter the 6-digit code sent to your email and choose a strong new password.'}
            </p>
          </div>

          {/* Sign In / Create Account Switcher */}
          {(mode === 'login' || mode === 'register') && (
            <div className="grid grid-cols-2 bg-sandstone-200/70 p-1 rounded-2xl border border-sandstone-300">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                }}
                className={`flex items-center justify-center space-x-1.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  mode === 'login'
                    ? 'bg-forest-900 text-ivory-50 shadow-sm'
                    : 'text-slate-700 hover:text-forest-900'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`flex items-center justify-center space-x-1.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  mode === 'register'
                    ? 'bg-terracotta-500 text-white shadow-sm'
                    : 'text-slate-700 hover:text-forest-900'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Create Account</span>
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="flex items-start space-x-2 p-3.5 bg-rose-50 border border-rose-300 rounded-xl text-xs font-semibold text-rose-900">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-start space-x-2 p-3.5 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-semibold text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Local dev email preview helper (never displayed in production) */}
          {devPreviewCode && mode === 'reset' && (
            <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-950 space-y-1">
              <p className="font-bold">Local Dev Mode — Email Preview Code</p>
              <p>
                No SMTP/Resend key is set locally yet. Use test code:{' '}
                <span className="font-mono font-extrabold text-sm bg-white px-2 py-0.5 rounded border border-amber-400">
                  {devPreviewCode}
                </span>
              </p>
            </div>
          )}

          {/* FORM 1: SIGN IN OR REGISTER */}
          {(mode === 'login' || mode === 'register') && (
            <form
              onSubmit={handleLoginOrRegister}
              className="space-y-4 bg-white p-6 rounded-3xl border border-sandstone-300 shadow-sm"
            >
              {mode === 'register' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-forest-900 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your name"
                      className="w-full bg-ivory-50 border border-sandstone-400/70 rounded-xl px-3.5 py-2.5 text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-forest-900 mb-1">Home City</label>
                    <input
                      type="text"
                      autoComplete="address-level2"
                      value={homeCity}
                      onChange={(e) => setHomeCity(e.target.value)}
                      placeholder="e.g. Pune, Delhi"
                      className="w-full bg-ivory-50 border border-sandstone-400/70 rounded-xl px-3.5 py-2.5 text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-forest-900 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-ivory-50 border border-sandstone-400/70 rounded-xl px-3.5 py-2.5 text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-forest-900">Password</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setErrorMsg(null);
                        setSuccessMsg(null);
                      }}
                      className="text-[11px] font-bold text-terracotta-600 hover:text-terracotta-700 hover:underline"
                    >
                      Forgot Password?
                    </button>
                  )}
                  {mode === 'register' && passwordStrength && (
                    <span className={`text-[11px] font-bold ${passwordStrength.color}`}>
                      {passwordStrength.label}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={mode === 'register' ? 8 : 1}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Enter your password'}
                    className="w-full bg-ivory-50 border border-sandstone-400/70 rounded-xl px-3.5 py-2.5 pr-10 text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-forest-900"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    Confirm Password
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full bg-ivory-50 border border-sandstone-400/70 rounded-xl px-3.5 py-2.5 text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold py-3 px-4 rounded-xl text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center space-x-2 disabled:opacity-60"
              >
                <span>
                  {loading
                    ? mode === 'login'
                      ? 'Verifying Encrypted Session...'
                      : 'Creating Private Account...'
                    : mode === 'login'
                    ? 'Sign In & Start Journey'
                    : 'Create Private Account'}
                </span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          )}

          {/* FORM 2: FORGOT PASSWORD — SEND RECOVERY EMAIL */}
          {mode === 'forgot' && (
            <form
              onSubmit={handleRequestResetEmail}
              className="space-y-4 bg-white p-6 rounded-3xl border border-sandstone-300 shadow-sm"
            >
              <div>
                <label className="block text-xs font-bold text-forest-900 mb-1">
                  Registered Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-ivory-50 border border-sandstone-400/70 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-forest-900 hover:bg-forest-800 text-ivory-50 font-bold py-3 px-4 rounded-xl text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center space-x-2 disabled:opacity-60"
              >
                <Mail className="w-4 h-4" />
                <span>{loading ? 'Sending Recovery Email...' : 'Send 6-Digit Email Code'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                }}
                className="w-full flex items-center justify-center space-x-1.5 text-xs font-bold text-slate-600 hover:text-forest-900 pt-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Sign In</span>
              </button>
            </form>
          )}

          {/* FORM 3: VERIFY 6-DIGIT EMAIL CODE & SET NEW PASSWORD */}
          {mode === 'reset' && (
            <form
              onSubmit={handleConfirmPasswordReset}
              className="space-y-4 bg-white p-6 rounded-3xl border border-sandstone-300 shadow-sm"
            >
              <div>
                <label className="block text-xs font-bold text-forest-900 mb-1">
                  6-Digit Email Recovery Code
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 absolute left-3.5 top-3 text-terracotta-500" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit code"
                    className="w-full bg-ivory-50 border border-sandstone-400/70 rounded-xl pl-10 pr-3.5 py-2.5 text-sm font-mono tracking-widest text-forest-900 focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-forest-900">New Password</label>
                  {passwordStrength && (
                    <span className={`text-[11px] font-bold ${passwordStrength.color}`}>
                      {passwordStrength.label}
                    </span>
                  )}
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full bg-ivory-50 border border-sandstone-400/70 rounded-xl px-3.5 py-2.5 text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-900 mb-1">
                  Confirm New Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full bg-ivory-50 border border-sandstone-400/70 rounded-xl px-3.5 py-2.5 text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold py-3 px-4 rounded-xl text-xs uppercase tracking-wider shadow-md transition-all disabled:opacity-60"
              >
                {loading ? 'Updating Password...' : 'Reset Password & Re-Login'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('forgot');
                  setErrorMsg(null);
                }}
                className="w-full flex items-center justify-center space-x-1.5 text-xs font-bold text-slate-600 hover:text-forest-900 pt-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Resend Code / Change Email</span>
              </button>
            </form>
          )}

          {/* Privacy Guarantee & Legal Policy Links */}
          <div className="bg-emerald-50/90 border border-emerald-200 rounded-2xl p-4 space-y-2 text-[11px] text-emerald-950">
            <div className="flex items-center space-x-1.5 font-bold text-emerald-900">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>Zero-Leak Privacy & Hack-Proof Protection</span>
            </div>
            <ul className="space-y-1 text-emerald-900/90">
              <li className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-3 h-3 text-emerald-700 shrink-0" />
                <span>Passwords salted & hashed with Bcrypt (12 rounds) — unreadable even in DB.</span>
              </li>
              <li className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-3 h-3 text-emerald-700 shrink-0" />
                <span>One-time 15-min email recovery codes, rate limiting & zero ad trackers.</span>
              </li>
            </ul>
            <div className="pt-2 border-t border-emerald-200/80 flex flex-wrap gap-3 text-[11px] font-bold text-emerald-800">
              <button type="button" onClick={() => setLegalTab('privacy')} className="hover:underline">
                Privacy Policy
              </button>
              <span>·</span>
              <button type="button" onClick={() => setLegalTab('terms')} className="hover:underline">
                Terms of Use
              </button>
              <span>·</span>
              <button type="button" onClick={() => setLegalTab('safety')} className="hover:underline">
                112 Safety Notice
              </button>
            </div>
          </div>
        </div>
      </div>

      <LegalPolicyModal
        isOpen={legalTab !== null}
        initialTab={legalTab || 'privacy'}
        onClose={() => setLegalTab(null)}
      />
    </div>
  );
};
