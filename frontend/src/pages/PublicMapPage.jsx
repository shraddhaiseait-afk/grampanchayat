import React, { useEffect, useState } from 'react';
import { ShieldCheck, Filter } from 'lucide-react';
import api from '../services/api';
import ComplaintMap from '../components/map/ComplaintMap';
import { CATEGORIES, STATUS_CONFIG } from '../utils/constants';

export default function PublicMapPage() {
  const [markers, setMarkers] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  useEffect(() => {
    api.get('/complaints/public').then((res) => {
      if (res.data?.mapMarkers) setMarkers(res.data.mapMarkers);
    });
  }, []);

  const filtered = markers.filter((m) => {
    if (statusFilter !== 'All' && m.status !== statusFilter) return false;
    if (categoryFilter !== 'All' && m.category !== categoryFilter) return false;
    return true;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white">
            Public Gram Panchayat Issue Map
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-civic-600 shrink-0" />
            Privacy-safe approximate locations • Zero personal citizen information exposed
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500">
            <Filter className="h-4 w-4" /> Filters:
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="All">All Statuses</option>
            {Object.keys(STATUS_CONFIG).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-900">
        <span className="font-bold text-slate-500 mr-1">Marker Legend:</span>
        {Object.entries(STATUS_CONFIG).map(([status, cfg]) => (
          <span key={status} className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: cfg.dot }} />
            {status}
          </span>
        ))}
        <span className="ml-auto font-bold text-navy-800 dark:text-sky-300">
          Showing {filtered.length} issues
        </span>
      </div>

      <ComplaintMap mode="view" markers={filtered} height="560px" />
    </div>
  );
}
