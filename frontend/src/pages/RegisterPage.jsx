import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Smartphone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { VILLAGES, WARDS } from '../utils/constants';
import Logo from '../components/common/Logo';

export default function RegisterPage() {
  const { register, sendOtp } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    mobile: '',
    otp: '',
    village: VILLAGES[0],
    ward: WARDS[0],
    password: '',
    confirmPassword: ''
  });
  const [otpSent, setOtpSent] = useState(false);
  const [demoOtpHint, setDemoOtpHint] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSendRegOtp = async () => {
    if (!/^[6-9]\d{9}$/.test(form.mobile)) {
      return toast.error('Please enter a valid 10-digit Indian mobile number first.');
    }
    try {
      const res = await sendOtp(form.mobile, 'register');
      setOtpSent(true);
      if (res.demoOtp) {
        setDemoOtpHint(res.demoOtp);
        toast.info(`Demo SMS OTP: ${res.demoOtp}`);
      } else {
        toast.success(res.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to send OTP');
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(form.mobile)) {
      return toast.error('Please enter a valid 10-digit Indian mobile number.');
    }
    if (form.password.length < 6) {
      return toast.error('Password must be at least 6 characters.');
    }
    if (form.password !== form.confirmPassword) {
      return toast.error('Passwords do not match.');
    }

    setSubmitting(true);
    try {
      await register(form);
      toast.success('Citizen account registered! Welcome to GramConnect.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 shadow-elevated dark:border-slate-800 dark:bg-slate-900">
        <div className="flex justify-center mb-5">
          <Logo />
        </div>
        <h1 className="text-2xl font-extrabold text-center text-navy-900 dark:text-white">
          Citizen Registration
        </h1>
        <p className="mt-1 text-center text-sm text-slate-500 dark:text-slate-400">
          Register once to submit and track Gram Panchayat complaints digitally
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
              Full Name *
            </label>
            <input
              name="name"
              required
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Ramesh Patil"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Mobile Number *
              </label>
              <div className="flex gap-1.5">
                <input
                  type="tel"
                  name="mobile"
                  required
                  maxLength={10}
                  value={form.mobile}
                  onChange={handleChange}
                  placeholder="10-digit mobile"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <button
                  type="button"
                  onClick={handleSendRegOtp}
                  className="inline-flex items-center gap-1 rounded-xl border border-civic-300 bg-civic-50 px-2.5 py-2 text-[11px] font-bold text-civic-700 hover:bg-civic-100 shrink-0 dark:border-civic-800 dark:bg-civic-950/60 dark:text-civic-300"
                >
                  <Smartphone className="h-3.5 w-3.5" /> {otpSent ? 'Resend' : 'OTP'}
                </button>
              </div>
            </div>
          </div>

          {otpSent && (
            <div className="rounded-2xl border border-civic-200 bg-civic-50/60 p-3.5 dark:border-civic-900 dark:bg-civic-950/30">
              <label className="block text-xs font-bold uppercase tracking-wider text-civic-800 dark:text-civic-300 mb-1">
                Mobile Verification OTP
              </label>
              <input
                type="text"
                name="otp"
                maxLength={6}
                value={form.otp}
                onChange={handleChange}
                placeholder="Enter 6-digit SMS OTP"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-mono tracking-widest dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              {demoOtpHint && (
                <p className="mt-1 text-xs font-semibold text-civic-700 dark:text-civic-400">
                  Demo SMS Simulator OTP: <span className="font-mono">{demoOtpHint}</span>
                </p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Village / Gram Panchayat *
              </label>
              <select
                name="village"
                value={form.village}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {VILLAGES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Ward Number
              </label>
              <select
                name="ward"
                value={form.ward}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {WARDS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Password *
              </label>
              <input
                type="password"
                name="password"
                required
                value={form.password}
                onChange={handleChange}
                placeholder="Min 6 characters"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Confirm Password *
              </label>
              <input
                type="password"
                name="confirmPassword"
                required
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-navy-800 to-civic-600 py-3 text-sm font-bold text-white shadow-md hover:opacity-95 disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" />
            {submitting ? 'Creating Account...' : 'Register Citizen Account'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-400">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-navy-700 hover:underline dark:text-sky-400">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
