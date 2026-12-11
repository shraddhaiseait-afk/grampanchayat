import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, LogIn, Shield, UserCheck, UserCog, Smartphone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Logo from '../components/common/Logo';

export default function LoginPage() {
  const { login, demoLogin, sendOtp, verifyOtpLogin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname;

  const [authTab, setAuthTab] = useState('password'); // 'password' | 'otp'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [demoOtpHint, setDemoOtpHint] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const navigateByRole = (user) => {
    if (redirectTo) return navigate(redirectTo);
    if (user.role === 'admin' || user.role === 'staff') return navigate('/admin');
    return navigate('/dashboard');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}!`);
      navigateByRole(user);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendOtp = async () => {
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return toast.error('Enter a valid 10-digit Indian mobile number.');
    }
    setSubmitting(true);
    try {
      const res = await sendOtp(mobile, 'login');
      setOtpSent(true);
      if (res.demoOtp) {
        setDemoOtpHint(res.demoOtp);
        toast.info(`Demo SMS OTP: ${res.demoOtp}`);
      } else {
        toast.success(res.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send OTP');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await verifyOtpLogin(mobile, otp);
      toast.success(`Mobile verified! Welcome, ${user.name}`);
      navigateByRole(user);
    } catch (err) {
      toast.error(err.response?.data?.message || 'OTP verification failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async (role) => {
    setSubmitting(true);
    try {
      const user = await demoLogin(role);
      toast.success(`Demo login active: ${user.name}`);
      navigate(role === 'citizen' ? '/dashboard' : '/admin');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Demo login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-elevated dark:border-slate-800 dark:bg-slate-900">
        <div className="flex justify-center mb-6">
          <Logo />
        </div>
        <h1 className="text-2xl font-extrabold text-center text-navy-900 dark:text-white">
          Sign in to GramConnect
        </h1>
        <p className="mt-1.5 text-center text-sm text-slate-500 dark:text-slate-400">
          Access Citizen, Panchayat Staff, or Admin / Officer console
        </p>

        {/* Login Mode Tabs */}
        <div className="mt-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setAuthTab('password')}
            className={`rounded-lg py-2 text-xs font-bold transition-colors ${
              authTab === 'password'
                ? 'bg-white text-navy-900 shadow-sm dark:bg-slate-900 dark:text-white'
                : 'text-slate-500 hover:text-navy-800 dark:text-slate-400'
            }`}
          >
            Email & Password
          </button>
          <button
            type="button"
            onClick={() => setAuthTab('otp')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-colors ${
              authTab === 'otp'
                ? 'bg-white text-navy-900 shadow-sm dark:bg-slate-900 dark:text-white'
                : 'text-slate-500 hover:text-navy-800 dark:text-slate-400'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" /> Mobile & OTP
          </button>
        </div>

        {authTab === 'password' ? (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-navy-600 focus:outline-none focus:ring-2 focus:ring-navy-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Password
                </label>
                <Link to="/forgot-password" className="text-xs font-semibold text-civic-600 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 pr-10 text-sm focus:border-navy-600 focus:outline-none focus:ring-2 focus:ring-navy-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-navy-800 py-3 text-sm font-bold text-white hover:bg-navy-700 disabled:opacity-60 transition-colors shadow-md"
            >
              <LogIn className="h-4 w-4" />
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleOtpSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Registered Mobile Number
              </label>
              <div className="flex gap-2">
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSendOtp}
                  className="rounded-xl bg-civic-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-civic-700 shrink-0"
                >
                  {otpSent ? 'Resend OTP' : 'Send OTP'}
                </button>
              </div>
            </div>

            {otpSent && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Enter 6-Digit OTP
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="6-digit OTP"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-mono tracking-widest dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                {demoOtpHint && (
                  <p className="mt-1.5 text-xs font-semibold text-civic-700 dark:text-civic-400">
                    Demo SMS Simulator OTP: <span className="font-mono">{demoOtpHint}</span>
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !otpSent}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-navy-800 py-3 text-sm font-bold text-white hover:bg-navy-700 disabled:opacity-60 transition-colors shadow-md"
            >
              <Smartphone className="h-4 w-4" />
              {submitting ? 'Verifying...' : 'Verify OTP & Sign In'}
            </button>
          </form>
        )}

        {/* Demo Mode Quick Login (3 Roles from PPT) */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5 text-center">
            Instant 3-Role Demo Access
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleDemo('citizen')}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-civic-300 bg-civic-50 px-2 py-2 text-[11px] font-bold text-civic-700 hover:bg-civic-100 dark:border-civic-800 dark:bg-civic-950/50 dark:text-civic-300"
            >
              <UserCheck className="h-3.5 w-3.5 shrink-0" /> Citizen
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleDemo('staff')}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-sky-300 bg-sky-50 px-2 py-2 text-[11px] font-bold text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300"
            >
              <UserCog className="h-3.5 w-3.5 shrink-0" /> Staff
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleDemo('admin')}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-navy-200 bg-navy-50 px-2 py-2 text-[11px] font-bold text-navy-800 hover:bg-navy-100 dark:border-navy-800 dark:bg-navy-900/50 dark:text-sky-300"
            >
              <Shield className="h-3.5 w-3.5 shrink-0" /> Admin
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
          New villager?{' '}
          <Link to="/register" className="font-bold text-civic-600 hover:underline">
            Create Citizen Account
          </Link>
        </p>
      </div>
    </div>
  );
}
