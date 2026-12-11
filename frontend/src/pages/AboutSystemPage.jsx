import React from 'react';
import { Link } from 'react-router-dom';
import {
  FileWarning,
  Target,
  Users,
  UserCog,
  Shield,
  Layers,
  Database,
  Lock,
  Clock,
  Search,
  FolderCheck,
  Smartphone,
  Languages,
  Mic,
  FileBarChart2,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';

export default function AboutSystemPage() {
  const problems = [
    { title: 'Manual Process', desc: 'Complaints are written on paper registers and often get lost or misplaced.' },
    { title: 'No Tracking', desc: 'Villagers cannot see what happened to their submitted complaint.' },
    { title: 'Delays', desc: 'No deadlines or SLA tracking, so local issues stay pending for months.' },
    { title: 'No Accountability', desc: 'No clear record of which official handled or ignored a case.' }
  ];

  const objectives = [
    'Let villagers file complaints online, any time (24×7)',
    'Give every complaint a unique ID for tracking (e.g. GPC-2026-0001)',
    'Route each complaint to the right department and official',
    'Keep status and action history transparent with date and officer name',
    'Generate category, village, and time-based reports to help the Panchayat plan'
  ];

  const roles = [
    {
      title: '1. Citizen',
      icon: Users,
      color: 'bg-civic-50 text-civic-700 dark:bg-civic-950/60 dark:text-civic-300',
      items: ['Register with mobile & OTP', 'Log in securely', 'File complaints & upload photos', 'Track live status by ID', 'Reopen or give feedback & rating']
    },
    {
      title: '2. Panchayat Staff',
      icon: UserCog,
      color: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
      items: ['Verify submitted complaints', 'Assign cases to departments & officers', 'Update field progress', 'Close / resolve completed cases']
    },
    {
      title: '3. Admin / Officer',
      icon: Shield,
      color: 'bg-navy-50 text-navy-800 dark:bg-navy-900 dark:text-sky-200',
      items: ['Manage users, departments & categories', 'Monitor pending & overdue cases', 'View category, village & monthly reports', 'Export CSV governance reports']
    }
  ];

  const architecture = [
    { layer: 'Presentation Layer', tech: 'Responsive web pages for mobile & desktop (React, Tailwind CSS, Leaflet Maps, Recharts)' },
    { layer: 'Application Layer', tech: 'Server logic, JWT & OTP authentication, smart routing, complaint handling & REST APIs (Node.js / Express)' },
    { layer: 'Data Layer', tech: 'Users, Complaints, Departments, Status_Log, Feedback & Categories (MongoDB / Demo Persistence) + Photo Storage' },
    { layer: 'External Services', tech: 'SMS Gateway for OTP & status alerts, Email Service (SMTP), and Cloud Hosting' }
  ];

  const dbTables = [
    { name: 'Users', fields: 'user_id, name, mobile, role (citizen / staff / admin), village' },
    { name: 'Complaints', fields: 'complaint_id, user_id, category, description, status' },
    { name: 'Departments', fields: 'dept_id, name, officer, contact' },
    { name: 'Status_Log', fields: 'log_id, complaint_id, status, date, remarks' },
    { name: 'Feedback', fields: 'complaint_id, rating, comment' },
    { name: 'Categories', fields: 'category_id, name, default department' }
  ];

  const security = [
    { title: 'OTP Login', desc: 'Verified mobile numbers only via 6-digit time-limited SMS OTP.' },
    { title: 'Role-Based Access', desc: 'Citizens, Panchayat Staff, and Admins see only what their role allows.' },
    { title: 'Encrypted Passwords & HTTPS', desc: 'Bcrypt password hashing at rest and TLS/HTTPS in transit.' },
    { title: 'Audit Trail', desc: 'Every status change and official remark is permanently logged with date and officer name.' }
  ];

  const futureScope = [
    { title: 'Mobile App', desc: 'Dedicated Android app with offline complaint drafts for low-connectivity areas.', icon: Smartphone },
    { title: 'Local Languages', desc: 'Expanding beyond English & Kannada to Hindi and additional regional languages.', icon: Languages },
    { title: 'Voice Complaints', desc: 'Allow villagers to record a complaint simply by speaking in their local dialect.', icon: Mic },
    { title: 'Gram Sabha Reports', desc: 'Auto-generated pending and overdue case dossiers for Gram Sabha meetings.', icon: FileBarChart2 }
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-[#0e3c38] p-8 sm:p-10 text-white shadow-elevated">
        <span className="inline-block rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-civic-300">
          Project Overview & System Architecture
        </span>
        <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold">
          Digital Complaint Portal for Gram Panchayat
        </h1>
        <p className="mt-2 max-w-3xl text-sm sm:text-base text-slate-200 leading-relaxed">
          An online platform to register, track, and resolve village grievances—making the Gram Panchayat faster,
          paperless, transparent, and answerable to its citizens.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/submit"
            className="inline-flex items-center gap-2 rounded-xl bg-civic-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-civic-600"
          >
            Register a Complaint <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/login"
            className="rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/20"
          >
            Login / Demo Access
          </Link>
        </div>
      </div>

      {/* Problem Statement & Objectives */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-rose-600 font-extrabold text-sm uppercase tracking-wider">
            <FileWarning className="h-5 w-5" /> Problem Statement
          </div>
          <h2 className="mt-1 text-2xl font-extrabold text-navy-900 dark:text-white">Challenges in Paper-Based Redressal</h2>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {problems.map((p) => (
              <div key={p.title} className="rounded-2xl border border-rose-100 bg-rose-50/50 p-4 dark:border-rose-900/40 dark:bg-rose-950/20">
                <h3 className="text-sm font-bold text-navy-900 dark:text-white">{p.title}</h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-civic-600 font-extrabold text-sm uppercase tracking-wider">
            <Target className="h-5 w-5" /> Core Objectives
          </div>
          <h2 className="mt-1 text-2xl font-extrabold text-navy-900 dark:text-white">How GramConnect Solves This</h2>
          <ul className="mt-5 space-y-3">
            {objectives.map((obj, idx) => (
              <li key={idx} className="flex items-start gap-3 rounded-2xl bg-slate-50 p-3.5 text-sm dark:bg-slate-800/60">
                <CheckCircle2 className="h-5 w-5 text-civic-600 shrink-0 mt-0.5" />
                <span className="font-medium text-slate-800 dark:text-slate-200">{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Three User Roles */}
      <section>
        <div className="mb-6">
          <span className="text-xs font-bold uppercase tracking-widest text-civic-600">Proposed System</span>
          <h2 className="text-2xl font-extrabold text-navy-900 dark:text-white">Three User Roles & Responsibilities</h2>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {roles.map((r) => {
            const Icon = r.icon;
            return (
              <div key={r.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
                <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${r.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-extrabold text-navy-900 dark:text-white">{r.title}</h3>
                <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {r.items.map((it) => (
                    <li key={it} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-civic-500 shrink-0" />
                      <span>{it}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Architecture & Database Design */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-navy-700 dark:text-sky-400 font-extrabold text-sm uppercase tracking-wider">
            <Layers className="h-5 w-5" /> System Architecture
          </div>
          <div className="mt-5 space-y-3">
            {architecture.map((a) => (
              <div key={a.layer} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-sm font-bold text-navy-900 dark:text-white">{a.layer}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{a.tech}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-civic-600 font-extrabold text-sm uppercase tracking-wider">
            <Database className="h-5 w-5" /> Database Design (6 Entities)
          </div>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {dbTables.map((tb) => (
              <div key={tb.name} className="rounded-2xl bg-slate-50 p-4 border border-slate-200/70 dark:border-slate-800 dark:bg-slate-800/50">
                <p className="font-mono text-sm font-bold text-navy-800 dark:text-sky-300">{tb.name}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{tb.fields}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Security & Benefits */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-navy-800 dark:text-sky-300 font-extrabold text-sm uppercase tracking-wider">
            <Lock className="h-5 w-5" /> Security & Privacy
          </div>
          <p className="mt-1 text-xs text-slate-500">Villagers trust the portal only if their data is safe.</p>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {security.map((s) => (
              <div key={s.title} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-sm font-bold text-navy-900 dark:text-white">{s.title}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-navy-900 p-6 sm:p-8 text-white shadow-card space-y-4">
          <h2 className="text-xl font-extrabold">Key Governance Benefits</h2>
          <div className="flex items-start gap-3">
            <Clock className="h-5 w-5 text-civic-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm">24×7 Digital Filing</p>
              <p className="text-xs text-slate-300">Complaints can be filed any time from home without office queues.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Search className="h-5 w-5 text-sky-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm">Live Tracking</p>
              <p className="text-xs text-slate-300">Citizens see live progress with a unique Complaint ID and SMS/Email alerts.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <FolderCheck className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm">Paperless Records</p>
              <p className="text-xs text-slate-300">Searchable history of all cases, officer actions, and citizen feedback.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Future Scope */}
      <section>
        <div className="mb-6">
          <span className="text-xs font-bold uppercase tracking-widest text-civic-600">Roadmap</span>
          <h2 className="text-2xl font-extrabold text-navy-900 dark:text-white">Future Scope</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {futureScope.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50 text-navy-800 dark:bg-navy-900 dark:text-sky-300">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-navy-900 dark:text-white">{item.title}</h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
