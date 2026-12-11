import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Search,
  Calendar,
  Building2,
  MapPin,
  RotateCcw,
  MessageSquare,
  Clock,
  CheckCircle2,
  UserCheck
} from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { StatusBadge, PriorityBadge } from '../components/common/StatusBadge';
import StatusTimeline from '../components/common/StatusTimeline';
import { formatDate, formatDateTime, getCategoryMeta } from '../utils/constants';

const SAMPLE_IDS = ['GPC-2026-0001', 'GPC-2026-0002', 'GPC-2026-0003', 'GPC-2026-0006', 'GPC-2026-0009'];

export default function TrackComplaintPage() {
  const { complaintId: paramId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [queryId, setQueryId] = useState(paramId || '');
  const [complaint, setComplaint] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reopenModal, setReopenModal] = useState(false);
  const [reopenReason, setReopenReason] = useState('');

  const fetchComplaint = async (idToFetch) => {
    if (!idToFetch?.trim()) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/complaints/track/${idToFetch.trim().toUpperCase()}`);
      setComplaint(data.complaint);
      setIsOwner(!!data.isOwner);
    } catch (err) {
      setComplaint(null);
      setError(err.response?.data?.message || 'Complaint not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (paramId) {
      setQueryId(paramId);
      fetchComplaint(paramId);
    }
  }, [paramId]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!queryId.trim()) return;
    navigate(`/track/${queryId.trim().toUpperCase()}`);
  };

  const handleReopen = async (e) => {
    e.preventDefault();
    if (!reopenReason.trim()) return toast.warning('Please explain why the issue needs reopening.');
    try {
      const { data } = await api.post(`/complaints/${complaint._id}/reopen`, { reason: reopenReason });
      setComplaint(data.complaint);
      setReopenModal(false);
      setReopenReason('');
      toast.success('Complaint reopened successfully.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not reopen complaint');
    }
  };

  const catMeta = getCategoryMeta(complaint?.category);
  const CatIcon = catMeta.icon;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Search Header */}
      <div className="rounded-3xl bg-gradient-to-r from-navy-900 to-navy-700 p-6 sm:p-8 text-white shadow-elevated">
        <h1 className="text-2xl sm:text-3xl font-extrabold">Track Your Complaint</h1>
        <p className="mt-1.5 text-sm text-slate-200">
          Enter your unique GramConnect Complaint ID to view real-time department progress and resolution remarks.
        </p>

        <form onSubmit={handleSearch} className="mt-5 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder="Enter Complaint ID (e.g. GPC-2026-0001)"
              className="w-full rounded-xl bg-white py-3 pl-11 pr-4 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-civic-500 px-6 py-3 text-sm font-bold text-white hover:bg-civic-600 transition-colors shadow-md"
          >
            Track Status
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-300">Sample IDs:</span>
          {SAMPLE_IDS.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => navigate(`/track/${id}`)}
              className="rounded-lg bg-white/10 px-2.5 py-1 font-mono font-semibold text-white hover:bg-white/20 transition-colors"
            >
              {id}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-navy-800 border-t-transparent" />
          <p className="mt-3 text-sm text-slate-500">Fetching complaint timeline...</p>
        </div>
      )}

      {error && !loading && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center dark:border-rose-900 dark:bg-rose-950/40">
          <p className="text-sm font-semibold text-rose-800 dark:text-rose-200">{error}</p>
        </div>
      )}

      {complaint && !loading && (
        <div className="space-y-6">
          {/* Complaint Overview Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5 dark:border-slate-800">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-sm font-extrabold text-navy-800 bg-navy-50 px-3 py-1 rounded-lg dark:bg-navy-900 dark:text-sky-300">
                    {complaint.complaintId}
                  </span>
                  <StatusBadge status={complaint.status} />
                  <PriorityBadge priority={complaint.priority} />
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-navy-900 dark:text-white">
                  {complaint.title}
                </h2>
              </div>

              {complaint.status === 'Resolved' && isOwner && (
                <button
                  onClick={() => setReopenModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-purple-300 bg-purple-50 px-4 py-2 text-xs font-bold text-purple-800 hover:bg-purple-100 dark:border-purple-800 dark:bg-purple-950/50 dark:text-purple-200"
                >
                  <RotateCcw className="h-4 w-4" /> Reopen Complaint
                </button>
              )}
            </div>

            <p className="mt-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {complaint.description}
            </p>

            {/* Key Info Grid */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <CatIcon className="h-4 w-4 text-navy-700 dark:text-sky-400" /> Category
                </div>
                <p className="mt-1 text-sm font-bold text-navy-900 dark:text-white">{complaint.category}</p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <MapPin className="h-4 w-4 text-civic-600" /> Location
                </div>
                <p className="mt-1 text-sm font-bold text-navy-900 dark:text-white">
                  {complaint.village} • {complaint.ward}
                </p>
                <p className="text-xs text-slate-500 truncate">{complaint.locationText}</p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <Building2 className="h-4 w-4 text-indigo-600" /> Assigned Department
                </div>
                <p className="mt-1 text-sm font-bold text-navy-900 dark:text-white">
                  {complaint.assignedDepartment?.name || 'Pending Verification'}
                </p>
                {complaint.assignedOfficer?.name && (
                  <p className="text-xs text-slate-500 inline-flex items-center gap-1 mt-0.5">
                    <UserCheck className="h-3 w-3" /> {complaint.assignedOfficer.name}
                  </p>
                )}
              </div>

              <div className="rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <Calendar className="h-4 w-4 text-amber-600" /> Timeline Dates
                </div>
                <p className="mt-1 text-xs font-semibold text-navy-900 dark:text-white">
                  Submitted: {formatDate(complaint.submittedAt)}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Expected: {complaint.expectedResolutionDate ? formatDate(complaint.expectedResolutionDate) : 'TBD'}
                </p>
              </div>
            </div>

            {/* Latest Official Update */}
            {complaint.resolutionRemarks && (
              <div className="mt-5 rounded-2xl border border-civic-200 bg-civic-50/60 p-4 dark:border-civic-900 dark:bg-civic-950/30">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-civic-700 dark:text-civic-400">
                  <MessageSquare className="h-4 w-4" /> Latest Official Update
                </div>
                <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
                  {complaint.resolutionRemarks}
                </p>
              </div>
            )}

            {/* Timeline Component */}
            <div className="mt-8">
              <StatusTimeline currentStatus={complaint.status} statusHistory={complaint.statusHistory} />
            </div>

            {!isOwner && complaint.status === 'Resolved' && (
              <p className="mt-6 text-xs text-slate-500">
                Are you the citizen who filed this complaint?{' '}
                <Link to="/login" className="font-bold text-navy-700 hover:underline dark:text-sky-400">
                  Sign in
                </Link>{' '}
                to reopen or rate the resolution.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Reopen Modal */}
      {reopenModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleReopen}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-elevated dark:bg-slate-900 dark:border dark:border-slate-800"
          >
            <h3 className="text-lg font-bold text-navy-900 dark:text-white">Reopen Resolved Complaint</h3>
            <p className="mt-1 text-xs text-slate-500">
              Explain what remains unresolved so the Gram Panchayat engineer can re-inspect.
            </p>
            <textarea
              rows={4}
              required
              value={reopenReason}
              onChange={(e) => setReopenReason(e.target.value)}
              placeholder="e.g. Water leakage started again after 2 days..."
              className="mt-4 w-full rounded-xl border border-slate-300 p-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <div className="mt-4 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setReopenModal(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold dark:border-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white hover:bg-purple-700"
              >
                Confirm Reopen
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
