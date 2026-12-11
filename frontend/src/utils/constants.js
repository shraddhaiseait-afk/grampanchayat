import {
  Droplets,
  Construction,
  Lightbulb,
  Trash2,
  Waves,
  Zap,
  HeartPulse,
  Landmark,
  FileText,
  Clock,
  CheckCircle2,
  UserCheck,
  Wrench,
  ShieldCheck,
  XCircle,
  RotateCcw
} from 'lucide-react';

export const VILLAGES = [
  'Kallur Gram Panchayat',
  'Hosahalli',
  'Mallasandra',
  'Devapura',
  'Byrapura',
  'Nallur'
];

export const WARDS = ['Ward 1', 'Ward 2', 'Ward 3', 'Ward 4', 'Ward 5', 'Ward 6'];

export const VILLAGE_COORDS = {
  'Kallur Gram Panchayat': { lat: 13.2927, lng: 77.5389 },
  Hosahalli: { lat: 13.3018, lng: 77.5418 },
  Mallasandra: { lat: 13.2882, lng: 77.5352 },
  Devapura: { lat: 13.2975, lng: 77.5469 },
  Byrapura: { lat: 13.2838, lng: 77.5326 },
  Nallur: { lat: 13.2864, lng: 77.5441 }
};

export const CATEGORIES = [
  { name: 'Water Supply', icon: Droplets, color: 'text-sky-600 bg-sky-50 dark:bg-sky-950/60 dark:text-sky-300' },
  { name: 'Roads and Potholes', icon: Construction, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-300' },
  { name: 'Street Lights', icon: Lightbulb, color: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-950/60 dark:text-yellow-300' },
  { name: 'Garbage and Sanitation', icon: Trash2, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300' },
  { name: 'Drainage', icon: Waves, color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-950/60 dark:text-cyan-300' },
  { name: 'Electricity', icon: Zap, color: 'text-orange-600 bg-orange-50 dark:bg-orange-950/60 dark:text-orange-300' },
  { name: 'Public Health', icon: HeartPulse, color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/60 dark:text-rose-300' },
  { name: 'Government Services', icon: Landmark, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 dark:text-indigo-300' },
  { name: 'Other', icon: FileText, color: 'text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-300' }
];

export const getCategoryMeta = (name) => {
  return CATEGORIES.find((c) => c.name === name) || CATEGORIES[CATEGORIES.length - 1];
};

export const STATUS_CONFIG = {
  Submitted: {
    color: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
    dot: '#64748b',
    icon: Clock
  },
  Verified: {
    color: 'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800',
    dot: '#0284c7',
    icon: ShieldCheck
  },
  Assigned: {
    color: 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-800',
    dot: '#4f46e5',
    icon: UserCheck
  },
  'In Progress': {
    color: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800',
    dot: '#d97706',
    icon: Wrench
  },
  Resolved: {
    color: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800',
    dot: '#16a34a',
    icon: CheckCircle2
  },
  Rejected: {
    color: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800',
    dot: '#e11d48',
    icon: XCircle
  },
  Reopened: {
    color: 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950/70 dark:text-purple-300 dark:border-purple-800',
    dot: '#9333ea',
    icon: RotateCcw
  }
};

export const PRIORITY_CONFIG = {
  Low: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  Medium: 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300',
  High: 'bg-orange-100 text-orange-800 dark:bg-orange-950/70 dark:text-orange-300',
  Emergency: 'bg-rose-600 text-white shadow-sm'
};

export const TRACKING_STAGES = ['Submitted', 'Verified', 'Assigned', 'In Progress', 'Resolved'];

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};
