import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FilePlus2,
  Search,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Sparkles,
  MapPin,
  ShieldCheck,
  PhoneCall,
  Star,
  Award,
  AlertTriangle,
  Ambulance,
  ShieldAlert,
  Droplets,
  Zap
} from 'lucide-react';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CATEGORIES, formatDate } from '../utils/constants';
import { StatusBadge, PriorityBadge } from '../components/common/StatusBadge';
import ComplaintMap from '../components/map/ComplaintMap';

function AnimatedCounter({ value, suffix = '' }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const target = Number(value) || 0;
    if (target === 0) {
      setDisplay(0);
      return;
    }
    let start = 0;
    const steps = 24;
    const increment = target / steps;
    const isFloat = !Number.isInteger(target);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setDisplay(target);
        clearInterval(timer);
      } else {
        setDisplay(isFloat ? Number(start.toFixed(1)) : Math.floor(start));
      }
    }, 28);
    return () => clearInterval(timer);
  }, [value]);

  return (
    <span>
      {display}
      {suffix}
    </span>
  );
}

export default function LandingPage() {
  const { t } = useLanguage();
  const { demoLogin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [publicData, setPublicData] = useState({
    stats: { total: 18, resolved: 7, pending: 10, avgResolutionDays: 2.3, resolutionRate: 39 },
    categoryCounts: {},
    recentComplaints: [],
    mapMarkers: [],
    successStories: []
  });
  const [trackInput, setTrackInput] = useState('');

  useEffect(() => {
    api
      .get('/complaints/public')
      .then((res) => {
        if (res.data?.success) setPublicData(res.data);
      })
      .catch(() => {
        // fallback already seeded in initial state
      });
  }, []);

  const handleQuickTrack = (e) => {
    e.preventDefault();
    if (!trackInput.trim()) return;
    navigate(`/track/${trackInput.trim().toUpperCase()}`);
  };

  const handleDemo = async (role) => {
    try {
      await demoLogin(role);
      const label = role === 'admin' ? 'Gram Panchayat Admin' : role === 'staff' ? 'Panchayat Staff' : 'Citizen';
      toast.success(`Signed in as Demo ${label}`);
      navigate(role === 'citizen' ? '/dashboard' : '/admin');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to start demo session');
    }
  };

  const steps = [
    {
      num: '01',
      title: 'Register & Pin Location',
      desc: 'Describe your local issue, attach photo evidence, and drop a pin on the village map.',
      icon: MapPin
    },
    {
      num: '02',
      title: 'Smart Verification',
      desc: 'GramConnect suggests category & priority while Panchayat officials verify the complaint.',
      icon: ShieldCheck
    },
    {
      num: '03',
      title: 'Officer Dispatched',
      desc: 'Assigned directly to the responsible department and field officer with expected SLA date.',
      icon: Sparkles
    },
    {
      num: '04',
      title: 'Resolve & Rate',
      desc: 'Track real-time progress online, verify work completion, and rate the resolution.',
      icon: CheckCircle2
    }
  ];

  const emergencies = [
    { name: 'Gram Panchayat Control Room', num: '1800-425-8899', desc: '24x7 Civic Grievance Desk', icon: PhoneCall, color: 'text-navy-700 bg-navy-50 dark:bg-navy-900/50 dark:text-sky-300' },
    { name: 'Emergency Police', num: '112', desc: 'Law & Order / Immediate Safety', icon: ShieldAlert, color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/60 dark:text-rose-300' },
    { name: 'Ambulance / PHC Health', num: '108', desc: 'Medical & Accident Response', icon: Ambulance, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300' },
    { name: 'ESCOM Power Emergency', num: '1912', desc: 'Snapped Wires & Transformer Faults', icon: Zap, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-300' },
    { name: 'Drinking Water Leak Desk', num: '1916', desc: 'Pipeline Burst & Contamination', icon: Droplets, color: 'text-sky-600 bg-sky-50 dark:bg-sky-950/60 dark:text-sky-300' }
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-[#0e3c38] text-white">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-civic-100 backdrop-blur">
                <span className="h-2 w-2 rounded-full bg-civic-400 animate-pulse" />
                {t('hero.badge')}
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-[3.4rem] lg:leading-[1.1]">
                {t('hero.title')}
              </h1>

              <p className="max-w-2xl text-base sm:text-lg text-slate-200 leading-relaxed">
                {t('hero.subtitle')}
              </p>

              {/* Primary CTAs */}
              <div className="flex flex-wrap gap-3.5 pt-2">
                <Link
                  to="/submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-civic-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-civic-600/30 hover:bg-civic-600 transition-all hover:-translate-y-0.5"
                >
                  <FilePlus2 className="h-5 w-5" />
                  {t('hero.registerBtn')}
                </Link>
                <Link
                  to="/track"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur hover:bg-white/20 transition-all"
                >
                  <Search className="h-5 w-5" />
                  {t('hero.trackBtn')}
                </Link>
              </div>

              {/* Quick ID Search Bar */}
              <form onSubmit={handleQuickTrack} className="mt-4 flex max-w-md rounded-xl bg-white/10 p-1.5 border border-white/20 backdrop-blur">
                <input
                  type="text"
                  value={trackInput}
                  onChange={(e) => setTrackInput(e.target.value)}
                  placeholder="Enter Complaint ID (e.g. GPC-2026-0001)"
                  className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-slate-300 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-white px-4 py-2 text-xs font-bold text-navy-900 hover:bg-slate-100 transition-colors"
                >
                  Track
                </button>
              </form>

              {/* Instant Demo Presentation Pills */}
              <div className="pt-2 flex flex-wrap items-center gap-2.5 text-xs">
                <span className="text-slate-300 font-medium">Presentation Demo Mode:</span>
                <button
                  onClick={() => handleDemo('citizen')}
                  className="rounded-lg border border-civic-400/40 bg-civic-500/20 px-3 py-1.5 font-semibold text-civic-100 hover:bg-civic-500/30 transition-colors"
                >
                  {t('hero.demoCitizen')}
                </button>
                <button
                  onClick={() => handleDemo('staff')}
                  className="rounded-lg border border-emerald-300/40 bg-emerald-500/20 px-3 py-1.5 font-semibold text-emerald-100 hover:bg-emerald-500/30 transition-colors"
                >
                  {t('hero.demoStaff')}
                </button>
                <button
                  onClick={() => handleDemo('admin')}
                  className="rounded-lg border border-sky-400/40 bg-sky-500/20 px-3 py-1.5 font-semibold text-sky-100 hover:bg-sky-500/30 transition-colors"
                >
                  {t('hero.demoAdmin')}
                </button>
              </div>
            </div>

            {/* Hero Right: Live Stat Grid */}
            <div className="lg:col-span-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-xs font-semibold uppercase tracking-wider">{t('stats.total')}</span>
                    <FileText className="h-5 w-5 text-sky-300" />
                  </div>
                  <p className="mt-3 text-3xl font-extrabold text-white">
                    <AnimatedCounter value={publicData.stats.total} />
                  </p>
                  <p className="mt-1 text-xs text-slate-300">Across 6 Gram Panchayat wards</p>
                </div>

                <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/15 p-5 backdrop-blur-md">
                  <div className="flex items-center justify-between text-emerald-200">
                    <span className="text-xs font-semibold uppercase tracking-wider">{t('stats.resolved')}</span>
                    <CheckCircle2 className="h-5 w-5 text-emerald-300" />
                  </div>
                  <p className="mt-3 text-3xl font-extrabold text-white">
                    <AnimatedCounter value={publicData.stats.resolved} />
                  </p>
                  <p className="mt-1 text-xs text-emerald-200">{publicData.stats.resolutionRate}% verified closure</p>
                </div>

                <div className="rounded-2xl border border-amber-400/25 bg-amber-500/15 p-5 backdrop-blur-md">
                  <div className="flex items-center justify-between text-amber-200">
                    <span className="text-xs font-semibold uppercase tracking-wider">{t('stats.pending')}</span>
                    <AlertTriangle className="h-5 w-5 text-amber-300" />
                  </div>
                  <p className="mt-3 text-3xl font-extrabold text-white">
                    <AnimatedCounter value={publicData.stats.pending} />
                  </p>
                  <p className="mt-1 text-xs text-amber-200">Actively tracked by officers</p>
                </div>

                <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-xs font-semibold uppercase tracking-wider">{t('stats.avgTime')}</span>
                    <Clock className="h-5 w-5 text-civic-300" />
                  </div>
                  <p className="mt-3 text-3xl font-extrabold text-white">
                    <AnimatedCounter value={publicData.stats.avgResolutionDays} suffix={` ${t('stats.days')}`} />
                  </p>
                  <p className="mt-1 text-xs text-slate-300">Fast civic SLA turnaround</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHY GRAMCONNECT: PROBLEM VS DIGITAL GOVERNANCE (PPT Slides 2, 3, 4 & 11) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-civic-600 dark:text-civic-400">
                Why GramConnect
              </span>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white">
                Replacing Paper Delays with Transparent Village Governance
              </h2>
            </div>
            <Link
              to="/about"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-700 hover:text-civic-600 dark:text-sky-400 shrink-0"
            >
              Architecture & Project Details <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="rounded-2xl border border-rose-100 bg-rose-50/40 p-5 dark:border-rose-900/40 dark:bg-rose-950/20">
              <p className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                The Problem Today
              </p>
              <ul className="mt-3 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                <li>• <strong>Manual process:</strong> Paper complaints often get lost</li>
                <li>• <strong>No tracking:</strong> Villagers cannot check progress</li>
                <li>• <strong>Delays:</strong> No deadlines keep issues pending for months</li>
                <li>• <strong>No accountability:</strong> No log of who handled a case</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-civic-200 bg-civic-50/50 p-5 dark:border-civic-900/40 dark:bg-civic-950/20">
              <p className="text-xs font-bold uppercase tracking-wider text-civic-700 dark:text-civic-300">
                Portal Objectives & Benefits
              </p>
              <ul className="mt-3 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                <li>• <strong>24×7 Online Filing:</strong> Submit anytime from home</li>
                <li>• <strong>Live Tracking ID:</strong> Real-time status & SMS/Email alerts</li>
                <li>• <strong>Right Official Routing:</strong> Assigned to dept & staff</li>
                <li>• <strong>Paperless Records:</strong> Audit trail & analytics reports</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-navy-100 bg-navy-50/50 p-5 dark:border-navy-800 dark:bg-navy-950/40">
              <p className="text-xs font-bold uppercase tracking-wider text-navy-800 dark:text-sky-300">
                Three-Role Workflow
              </p>
              <ul className="mt-3 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                <li>• <strong>Citizen:</strong> Register (Mobile OTP), file, track & rate</li>
                <li>• <strong>Panchayat Staff:</strong> Verify, assign, update & close cases</li>
                <li>• <strong>Admin / Officer:</strong> Manage depts, monitor overdue & reports</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-civic-600 dark:text-civic-400">
              Civic Services
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white">
              {t('sections.popularCategories')}
            </h2>
          </div>
          <Link
            to="/submit"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-700 hover:text-civic-600 dark:text-sky-400"
          >
            Submit under any category <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const count = publicData.categoryCounts?.[cat.name] || 0;
            return (
              <Link
                key={cat.name}
                to={`/submit?category=${encodeURIComponent(cat.name)}`}
                className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card hover:shadow-elevated hover:-translate-y-0.5 transition-all dark:border-slate-800 dark:bg-slate-900"
              >
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${cat.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-navy-900 group-hover:text-civic-600 dark:text-white transition-colors truncate">
                    {t(`categories.${cat.name}`, cat.name)}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {count} {count === 1 ? 'complaint' : 'complaints'} logged
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:translate-x-1 group-hover:text-civic-600 transition-all" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-white py-14 border-y border-slate-200 dark:bg-slate-900/50 dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-civic-600 dark:text-civic-400">
              Simple 4-Step Process
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white">
              {t('sections.howItWorks')}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Designed for every villager—whether on a smartphone or desktop—with full transparency from submission to resolution.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.num}
                  className="relative rounded-2xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-800 text-white shadow-sm">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-2xl font-black text-slate-200 dark:text-slate-800">{s.num}</span>
                  </div>
                  <h3 className="text-base font-bold text-navy-900 dark:text-white">{s.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{s.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* RECENT PUBLIC COMPLAINTS & LIVE MAP PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-civic-600 dark:text-civic-400">
                  Privacy-Protected Feed
                </span>
                <h2 className="text-2xl font-extrabold text-navy-900 dark:text-white">
                  {t('sections.recentPublic')}
                </h2>
              </div>
              <Link to="/track" className="text-sm font-bold text-navy-700 hover:underline dark:text-sky-400">
                Track Any ID →
              </Link>
            </div>

            <div className="space-y-3.5">
              {(publicData.recentComplaints || []).map((c) => (
                <Link
                  key={c.complaintId}
                  to={`/track/${c.complaintId}`}
                  className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-card hover:border-navy-300 transition-all dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-navy-700 bg-navy-50 px-2.5 py-0.5 rounded-md dark:bg-navy-900 dark:text-sky-300">
                      {c.complaintId}
                    </span>
                    <div className="flex items-center gap-2">
                      <PriorityBadge priority={c.priority} />
                      <StatusBadge status={c.status} />
                    </div>
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-slate-900 dark:text-white line-clamp-1">
                    {c.title}
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span>{c.category}</span>
                    <span>•</span>
                    <span>
                      {c.village} ({c.ward})
                    </span>
                    <span>•</span>
                    <span>{formatDate(c.submittedAt)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-civic-600 dark:text-civic-400">
                  OpenStreetMap Civic View
                </span>
                <h2 className="text-2xl font-extrabold text-navy-900 dark:text-white">Public Issue Map</h2>
              </div>
              <Link to="/map" className="text-sm font-bold text-navy-700 hover:underline dark:text-sky-400">
                Full Map →
              </Link>
            </div>
            <ComplaintMap mode="view" markers={publicData.mapMarkers || []} height="430px" />
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-civic-600 shrink-0" />
              Locations are approximate to protect citizen privacy. Personal details are never shown publicly.
            </p>
          </div>
        </div>
      </section>

      {/* SUCCESS STORIES */}
      {publicData.successStories?.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-widest text-civic-600 dark:text-civic-400">
              Verified Citizen Feedback
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white">
              {t('sections.successStories')}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {publicData.successStories.map((story) => (
              <div
                key={story.complaintId}
                className="flex flex-col justify-between rounded-2xl border border-emerald-200/80 bg-gradient-to-b from-emerald-50/60 to-white p-5 shadow-card dark:border-emerald-900/50 dark:from-emerald-950/30 dark:to-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                      <Award className="h-3.5 w-3.5" /> Resolved
                    </span>
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: story.citizenFeedback?.rating || 5 }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-navy-900 dark:text-white line-clamp-2">
                    {story.title}
                  </h3>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 italic">
                    "{story.citizenFeedback?.comment || story.resolutionRemarks}"
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{story.village}</span>
                  <Link to={`/track/${story.complaintId}`} className="font-mono font-semibold text-navy-700 dark:text-sky-400">
                    {story.complaintId}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* EMERGENCY CONTACTS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-rose-600">24x7 Assistance</span>
            <h2 className="mt-1 text-2xl font-extrabold text-navy-900 dark:text-white">
              {t('sections.emergencyContacts')}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {emergencies.map((em) => {
              const Icon = em.icon;
              return (
                <div
                  key={em.name}
                  className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800 hover:shadow-md transition-shadow"
                >
                  <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${em.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="mt-3 text-xl font-extrabold text-navy-900 dark:text-white">{em.num}</p>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{em.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{em.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
