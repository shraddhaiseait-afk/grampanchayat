import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Bell,
  User,
  PlusCircle,
  Search,
  LayoutGrid,
  List,
  CheckCircle2,
  Clock,
  XCircle,
  Star,
  Edit3,
  RotateCcw,
  MessageSquarePlus,
  X,
  CheckCheck
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';
import { StatusBadge, PriorityBadge } from '../../components/common/StatusBadge';
import StatusTimeline from '../../components/common/StatusTimeline';
import { CATEGORIES, STATUS_CONFIG, VILLAGES, WARDS, formatDate } from '../../utils/constants';

export default function CitizenDashboard() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const { t } = useLanguage();
  const location = useLocation();

  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState({ total: 0, resolved: 0, pending: 0, rejected: 0 });
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filters & view
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [viewMode, setViewMode] = useState('cards');

  // Active modal complaint
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [extraNote, setExtraNote] = useState('');
  const [reopenReason, setReopenReason] = useState('');
  const [rating, setRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');

  // Profile form
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    mobile: user?.mobile || '',
    village: user?.village || VILLAGES[0],
    ward: user?.ward || WARDS[0]
  });

  const activeSection = location.pathname.includes('/notifications')
    ? 'notifications'
    : location.pathname.includes('/profile')
    ? 'profile'
    : location.pathname.includes('/complaints')
    ? 'complaints'
    : 'overview';

  const loadData = async () => {
    setLoading(true);
    try {
      const [compRes, notifRes] = await Promise.all([
        api.get('/complaints/my', {
          params: { status: statusFilter, category: categoryFilter, search }
        }),
        api.get('/notifications')
      ]);
      setComplaints(compRes.data.complaints || []);
      setStats(compRes.data.stats || { total: 0, resolved: 0, pending: 0, rejected: 0 });
      setNotifications(notifRes.data.notifications || []);
      setUnreadCount(notifRes.data.unreadCount || 0);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter, categoryFilter, search]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        mobile: user.mobile || '',
        village: user.village || VILLAGES[0],
        ward: user.ward || WARDS[0]
      });
    }
  }, [user]);

  const navItems = [
    { to: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard, end: true },
    { to: '/dashboard/complaints', label: t('nav.myComplaints'), icon: FileText },
    { to: '/dashboard/notifications', label: t('nav.notifications'), icon: Bell, badge: unreadCount },
    { to: '/dashboard/profile', label: t('nav.profile'), icon: User }
  ];

  const openDetail = (c) => {
    setSelected(c);
    setEditing(false);
    setEditForm({
      title: c.title,
      description: c.description,
      category: c.category,
      locationText: c.locationText,
      priority: c.priority
    });
    setExtraNote('');
    setReopenReason('');
    setRating(c.citizenFeedback?.rating || 5);
    setFeedbackComment(c.citizenFeedback?.comment || '');
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put(`/complaints/${selected._id}`, editForm);
      setSelected(data.complaint);
      setEditing(false);
      toast.success('Complaint updated successfully');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to edit complaint');
    }
  };

  const handleCancelComplaint = async () => {
    if (!window.confirm('Cancel this complaint before processing?')) return;
    try {
      const { data } = await api.post(`/complaints/${selected._id}/cancel`, {
        reason: 'Cancelled by citizen from dashboard'
      });
      setSelected(data.complaint);
      toast.info('Complaint cancelled');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to cancel');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!extraNote.trim()) return;
    try {
      const { data } = await api.put(`/complaints/${selected._id}`, { additionalNote: extraNote });
      setSelected(data.complaint);
      setExtraNote('');
      toast.success('Additional information added');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add note');
    }
  };

  const handleReopen = async (e) => {
    e.preventDefault();
    if (!reopenReason.trim()) return toast.warning('Please enter a reason to reopen');
    try {
      const { data } = await api.post(`/complaints/${selected._id}/reopen`, { reason: reopenReason });
      setSelected(data.complaint);
      setReopenReason('');
      toast.success('Complaint reopened');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reopen');
    }
  };

  const handleFeedback = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post(`/complaints/${selected._id}/feedback`, {
        rating,
        comment: feedbackComment
      });
      setSelected(data.complaint);
      toast.success('Thank you for rating the resolution!');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit rating');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(profileForm);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const markRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  return (
    <DashboardLayout title="Citizen Service Dashboard" navItems={navItems}>
      {/* OVERVIEW & COMPLAINTS */}
      {(activeSection === 'overview' || activeSection === 'complaints') && (
        <div className="space-y-6">
          {activeSection === 'overview' && (
            <>
              {/* Welcome Banner */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-navy-900 to-navy-700 p-6 text-white shadow-card">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-civic-300">
                    Welcome back, {user?.village}
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold">Namaste, {user?.name}</h2>
                  <p className="mt-1 text-sm text-slate-300">
                    Track your active village grievances, provide updates, or file a new complaint.
                  </p>
                </div>
                <Link
                  to="/submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-civic-500 px-5 py-3 text-sm font-bold text-white hover:bg-civic-600 shadow-lg shrink-0"
                >
                  <PlusCircle className="h-5 w-5" /> New Complaint
                </Link>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-bold uppercase">Total Submitted</span>
                    <FileText className="h-5 w-5 text-navy-600 dark:text-sky-400" />
                  </div>
                  <p className="mt-2 text-3xl font-extrabold text-navy-900 dark:text-white">{stats.total}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-bold uppercase">Resolved</span>
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  </div>
                  <p className="mt-2 text-3xl font-extrabold text-emerald-600">{stats.resolved}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-bold uppercase">Pending / Active</span>
                    <Clock className="h-5 w-5 text-amber-600" />
                  </div>
                  <p className="mt-2 text-3xl font-extrabold text-amber-600">{stats.pending}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-bold uppercase">Rejected / Closed</span>
                    <XCircle className="h-5 w-5 text-rose-600" />
                  </div>
                  <p className="mt-2 text-3xl font-extrabold text-rose-600">{stats.rejected}</p>
                </div>
              </div>
            </>
          )}

          {/* Filter & Search Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by Complaint ID or title..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="All">All Statuses</option>
                {Object.keys(STATUS_CONFIG).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>

              <div className="flex rounded-xl border border-slate-200 p-0.5 dark:border-slate-700">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`rounded-lg p-1.5 ${viewMode === 'cards' ? 'bg-navy-800 text-white' : 'text-slate-500'}`}
                  title="Card View"
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`rounded-lg p-1.5 ${viewMode === 'table' ? 'bg-navy-800 text-white' : 'text-slate-500'}`}
                  title="Table View"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Complaints List */}
          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500">Loading your complaints...</div>
          ) : complaints.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">No complaints found matching your filters.</p>
              <Link
                to="/submit"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-civic-600 px-4 py-2 text-xs font-bold text-white"
              >
                <PlusCircle className="h-4 w-4" /> Register a Complaint
              </Link>
            </div>
          ) : viewMode === 'cards' ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {complaints.map((c) => (
                <div
                  key={c._id}
                  onClick={() => openDetail(c)}
                  className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-card hover:border-navy-400 transition-all dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-navy-700 bg-navy-50 px-2.5 py-0.5 rounded-md dark:bg-navy-900 dark:text-sky-300">
                      {c.complaintId}
                    </span>
                    <div className="flex items-center gap-2">
                      <PriorityBadge priority={c.priority} />
                      <StatusBadge status={c.status} />
                    </div>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-navy-900 dark:text-white line-clamp-1">{c.title}</h3>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2">{c.description}</p>
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      {c.category} • {c.ward}
                    </span>
                    <span>{formatDate(c.submittedAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/70">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Title</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {complaints.map((c) => (
                    <tr
                      key={c._id}
                      onClick={() => openDetail(c)}
                      className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <td className="px-4 py-3 font-mono text-xs font-bold text-navy-700 dark:text-sky-300">
                        {c.complaintId}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white max-w-xs truncate">
                        {c.title}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">{c.category}</td>
                      <td className="px-4 py-3">
                        <PriorityBadge priority={c.priority} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">{formatDate(c.submittedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Recent Activity on Overview */}
          {activeSection === 'overview' && notifications.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-extrabold text-navy-900 dark:text-white">Recent Activity & Alerts</h3>
                <Link to="/dashboard/notifications" className="text-xs font-bold text-civic-600 hover:underline">
                  View all
                </Link>
              </div>
              <div className="space-y-2.5">
                {notifications.slice(0, 3).map((n) => (
                  <div
                    key={n._id}
                    className="flex items-start justify-between gap-3 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60"
                  >
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">{n.title}</p>
                      <p className="text-slate-600 dark:text-slate-300 mt-0.5">{n.message}</p>
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0">{formatDate(n.createdAt)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* NOTIFICATIONS SECTION */}
      {activeSection === 'notifications' && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Notification Center</h2>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="inline-flex items-center gap-1.5 rounded-xl bg-navy-50 px-3 py-1.5 text-xs font-bold text-navy-800 hover:bg-navy-100 dark:bg-navy-900 dark:text-sky-300"
              >
                <CheckCheck className="h-4 w-4" /> Mark all as read
              </button>
            )}
          </div>
          <div className="mt-4 space-y-3">
            {notifications.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">No notifications yet.</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n._id}
                  onClick={() => !n.isRead && markRead(n._id)}
                  className={`cursor-pointer rounded-2xl border p-4 transition-colors ${
                    n.isRead
                      ? 'border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/40'
                      : 'border-navy-200 bg-navy-50/60 dark:border-navy-800 dark:bg-navy-950/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-navy-900 dark:text-white">{n.title}</span>
                    <span className="text-xs text-slate-400">{formatDate(n.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{n.message}</p>
                  {n.channels && (
                    <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        SMS: {n.channels.sms || 'Sent'}
                      </span>
                      <span className="rounded-md bg-sky-50 px-2 py-0.5 font-semibold text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                        Email: {n.channels.email || 'Sent'}
                      </span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* PROFILE SETTINGS */}
      {activeSection === 'profile' && (
        <div className="max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Citizen Profile Settings</h2>
          <p className="mt-1 text-xs text-slate-500">Keep your village and contact details accurate for officer updates.</p>

          <form onSubmit={handleProfileSave} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Email (Read-only)</label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-800/50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Mobile Number</label>
              <input
                type="tel"
                maxLength={10}
                value={profileForm.mobile}
                onChange={(e) => setProfileForm({ ...profileForm, mobile: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Village</label>
                <select
                  value={profileForm.village}
                  onChange={(e) => setProfileForm({ ...profileForm, village: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  {VILLAGES.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Ward</label>
                <select
                  value={profileForm.ward}
                  onChange={(e) => setProfileForm({ ...profileForm, ward: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  {WARDS.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="rounded-xl bg-navy-800 px-6 py-2.5 text-sm font-bold text-white hover:bg-navy-700"
            >
              Save Profile Changes
            </button>
          </form>
        </div>
      )}

      {/* COMPLAINT DETAIL MODAL */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-elevated dark:bg-slate-900 dark:border dark:border-slate-800">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-extrabold text-navy-800 bg-navy-50 px-2.5 py-1 rounded-lg dark:bg-navy-900 dark:text-sky-300">
                    {selected.complaintId}
                  </span>
                  <StatusBadge status={selected.status} />
                  <PriorityBadge priority={selected.priority} />
                </div>
                <h3 className="mt-2 text-xl font-extrabold text-navy-900 dark:text-white">{selected.title}</h3>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Citizen Actions Toolbar */}
            <div className="mt-4 flex flex-wrap gap-2">
              {selected.status === 'Submitted' && (
                <button
                  onClick={() => setEditing((e) => !e)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-navy-200 bg-navy-50 px-3 py-1.5 text-xs font-bold text-navy-800 hover:bg-navy-100 dark:border-navy-800 dark:bg-navy-900 dark:text-sky-200"
                >
                  <Edit3 className="h-3.5 w-3.5" /> {editing ? 'Close Edit' : 'Edit Before Verification'}
                </button>
              )}
              {['Submitted', 'Verified'].includes(selected.status) && (
                <button
                  onClick={handleCancelComplaint}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200"
                >
                  <XCircle className="h-3.5 w-3.5" /> Cancel Complaint
                </button>
              )}
            </div>

            {editing ? (
              <form onSubmit={handleSaveEdit} className="mt-4 space-y-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                <input
                  type="text"
                  required
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
                <textarea
                  rows={3}
                  required
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={editForm.category}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={editForm.locationText}
                    onChange={(e) => setEditForm({ ...editForm, locationText: e.target.value })}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-civic-600 px-4 py-2 text-xs font-bold text-white hover:bg-civic-700"
                >
                  Save Updated Details
                </button>
              </form>
            ) : (
              <div className="mt-4 space-y-4">
                <p className="text-sm text-slate-700 dark:text-slate-300">{selected.description}</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-slate-50 p-3.5 rounded-2xl dark:bg-slate-800/50">
                  <div>
                    <span className="text-slate-400">Location:</span>
                    <p className="font-semibold">
                      {selected.village}, {selected.ward}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">Department:</span>
                    <p className="font-semibold">{selected.assignedDepartment?.name || 'Pending'}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Expected Resolution:</span>
                    <p className="font-semibold">{formatDate(selected.expectedResolutionDate)}</p>
                  </div>
                </div>

                {selected.evidenceImages?.length > 0 && (
                  <div>
                    <p className="text-xs font-bold uppercase text-slate-500 mb-2">Uploaded Evidence</p>
                    <div className="flex flex-wrap gap-2">
                      {selected.evidenceImages.map((img, i) => (
                        <a key={i} href={img} target="_blank" rel="noreferrer">
                          <img src={img} alt="Evidence" className="h-20 w-20 rounded-xl object-cover border" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Add Additional Information */}
            {selected.status !== 'Rejected' && (
              <form onSubmit={handleAddNote} className="mt-5 flex gap-2">
                <input
                  type="text"
                  value={extraNote}
                  onChange={(e) => setExtraNote(e.target.value)}
                  placeholder="Add supplementary info or landmark note for the officer..."
                  className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-navy-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-navy-700"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" /> Add Note
                </button>
              </form>
            )}

            {selected.additionalInfo?.length > 0 && (
              <div className="mt-3 space-y-1.5">
                {selected.additionalInfo.map((info, idx) => (
                  <div key={idx} className="rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800">
                    <span className="font-bold">Citizen Note:</span> {info.note}
                  </div>
                ))}
              </div>
            )}

            {/* Reopen & Feedback when Resolved */}
            {selected.status === 'Resolved' && (
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <form
                  onSubmit={handleFeedback}
                  className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900 dark:bg-emerald-950/30"
                >
                  <p className="text-xs font-bold text-emerald-900 dark:text-emerald-200 mb-2">
                    Rate Resolution Experience
                  </p>
                  <div className="flex items-center gap-1.5 mb-2">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setRating(num)}
                        className={num <= rating ? 'text-amber-500' : 'text-slate-300'}
                      >
                        <Star className="h-5 w-5 fill-current" />
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                    placeholder="Share your feedback..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                  <button
                    type="submit"
                    className="mt-2 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    {selected.citizenFeedback ? 'Update Rating' : 'Submit Rating'}
                  </button>
                </form>

                <form
                  onSubmit={handleReopen}
                  className="rounded-2xl border border-purple-200 bg-purple-50/50 p-4 dark:border-purple-900 dark:bg-purple-950/30"
                >
                  <p className="text-xs font-bold text-purple-900 dark:text-purple-200 mb-2">
                    Issue Not Resolved? Reopen
                  </p>
                  <input
                    type="text"
                    value={reopenReason}
                    onChange={(e) => setReopenReason(e.target.value)}
                    placeholder="Reason for reopening..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                  <button
                    type="submit"
                    className="mt-2 inline-flex items-center gap-1 rounded-lg bg-purple-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-purple-700"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Reopen Complaint
                  </button>
                </form>
              </div>
            )}

            <div className="mt-6">
              <StatusTimeline currentStatus={selected.status} statusHistory={selected.statusHistory} />
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
