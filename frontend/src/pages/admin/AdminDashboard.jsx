import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Building2,
  UserCheck,
  Users,
  BarChart3,
  Settings,
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Plus,
  X,
  RotateCcw,
  Sparkles
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import AdminAnalyticsView from './AdminAnalyticsView';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge, PriorityBadge } from '../../components/common/StatusBadge';
import StatusTimeline from '../../components/common/StatusTimeline';
import { CATEGORIES, STATUS_CONFIG, VILLAGES, WARDS, formatDate } from '../../utils/constants';

export default function AdminDashboard() {
  const toast = useToast();
  const { t } = useLanguage();
  const { isAdmin } = useAuth();
  const location = useLocation();

  const activeSection = location.pathname.includes('/complaints')
    ? 'complaints'
    : location.pathname.includes('/departments')
    ? 'departments'
    : location.pathname.includes('/officers')
    ? 'officers'
    : location.pathname.includes('/citizens')
    ? 'citizens'
    : location.pathname.includes('/reports')
    ? 'reports'
    : location.pathname.includes('/settings')
    ? 'settings'
    : 'overview';

  const [complaints, setComplaints] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [citizens, setCitizens] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Complaint filters
  const [filters, setFilters] = useState({
    search: '',
    village: 'All',
    ward: 'All',
    category: 'All',
    priority: 'All',
    status: 'All',
    overdue: false
  });

  // Action Drawer
  const [selected, setSelected] = useState(null);
  const [actionForm, setActionForm] = useState({
    status: 'Verified',
    assignedDepartment: '',
    assignedOfficer: '',
    priority: 'Medium',
    expectedResolutionDate: '',
    remark: ''
  });

  // Create modals
  const [newDept, setNewDept] = useState({ name: '', code: '', headOfficerName: '', contactPhone: '', slaDays: 5 });
  const [newOfficer, setNewOfficer] = useState({ name: '', designation: '', email: '', mobile: '', department: '' });
  const [newCategory, setNewCategory] = useState({ name: '', nameKn: '', description: '', defaultDepartmentCode: '' });

  const isComplaintOverdue = (c) =>
    !['Resolved', 'Rejected'].includes(c.status) &&
    c.expectedResolutionDate &&
    new Date(c.expectedResolutionDate).getTime() < Date.now();

  const loadAll = async () => {
    setLoading(true);
    try {
      const requests = [
        api.get('/admin/complaints', { params: filters }),
        api.get('/admin/departments'),
        api.get('/admin/officers'),
        api.get('/admin/categories'),
        isAdmin ? api.get('/admin/citizens') : Promise.resolve({ data: { citizens: [] } })
      ];
      const [compRes, deptRes, offRes, catRes, citRes] = await Promise.all(requests);
      setComplaints(compRes.data.complaints || []);
      setDepartments(deptRes.data.departments || []);
      setOfficers(offRes.data.officers || []);
      setCategories(catRes.data.categories || []);
      setCitizens(citRes.data.citizens || []);
    } catch {
      toast.error('Failed to load admin console data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [filters, isAdmin]);

  const navItems = [
    { to: '/admin', label: t('adminMenu.overview'), icon: LayoutDashboard, end: true },
    { to: '/admin/complaints', label: t('adminMenu.complaints'), icon: FileText },
    { to: '/admin/departments', label: t('adminMenu.departments'), icon: Building2 },
    { to: '/admin/officers', label: t('adminMenu.officers'), icon: UserCheck },
    ...(isAdmin ? [{ to: '/admin/citizens', label: t('adminMenu.citizens'), icon: Users }] : []),
    { to: '/admin/reports', label: t('adminMenu.reports'), icon: BarChart3 },
    ...(isAdmin ? [{ to: '/admin/settings', label: t('adminMenu.settings'), icon: Settings }] : [])
  ];

  const openComplaintDrawer = (c) => {
    setSelected(c);
    setActionForm({
      status: c.status,
      assignedDepartment: c.assignedDepartment?._id || '',
      assignedOfficer: c.assignedOfficer?._id || '',
      priority: c.priority,
      expectedResolutionDate: c.expectedResolutionDate ? c.expectedResolutionDate.slice(0, 10) : '',
      remark: ''
    });
  };

  const handleUpdateComplaint = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.patch(`/admin/complaints/${selected._id}/status`, actionForm);
      setSelected(data.complaint);
      toast.success(`Updated ${data.complaint.complaintId} to ${data.complaint.status}`);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleAddDepartment = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/departments', newDept);
      toast.success('Department created');
      setNewDept({ name: '', code: '', headOfficerName: '', contactPhone: '', slaDays: 5 });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add department');
    }
  };

  const handleAddOfficer = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/officers', { ...newOfficer, assignedWards: ['Ward 1', 'Ward 2'] });
      toast.success('Officer added');
      setNewOfficer({ name: '', designation: '', email: '', mobile: '', department: '' });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add officer');
    }
  };

  const handleToggleCitizen = async (citizen) => {
    try {
      await api.patch(`/admin/citizens/${citizen._id}`, { isActive: !citizen.isActive });
      toast.info(`Citizen account ${!citizen.isActive ? 'activated' : 'deactivated'}`);
      loadAll();
    } catch {
      toast.error('Failed to update citizen');
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/categories', newCategory);
      toast.success('Category added');
      setNewCategory({ name: '', nameKn: '', description: '' });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add category');
    }
  };

  const handleToggleCategory = async (cat) => {
    await api.put(`/admin/categories/${cat._id}`, { isActive: !cat.isActive });
    toast.info(`Category ${!cat.isActive ? 'enabled' : 'disabled'}`);
    loadAll();
  };

  const handleResetDemo = async () => {
    if (!window.confirm('Reset all demo data back to the 18 sample complaints?')) return;
    await api.post('/admin/demo/reset');
    toast.success('Demo database restored!');
    loadAll();
  };

  const totalCount = complaints.length;
  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;
  const overdueCount = complaints.filter(isComplaintOverdue).length;
  const emergencyCount = complaints.filter((c) => c.priority === 'Emergency' && c.status !== 'Resolved').length;
  const pendingCount = complaints.filter((c) => !['Resolved', 'Rejected'].includes(c.status)).length;

  return (
    <DashboardLayout
      title={isAdmin ? 'Gram Panchayat Administration' : 'Panchayat Staff Operations Console'}
      navItems={navItems}
    >
      {/* OVERVIEW */}
      {activeSection === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
                <span>Total Grievances</span>
                <FileText className="h-5 w-5 text-navy-700 dark:text-sky-400" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-navy-900 dark:text-white">{totalCount}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
                <span>Active / Pending</span>
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-amber-600">{pendingCount}</p>
            </div>
            <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-5 shadow-card dark:border-rose-900/50 dark:bg-rose-950/30">
              <div className="flex items-center justify-between text-xs font-bold uppercase text-rose-700 dark:text-rose-300">
                <span>Overdue Cases</span>
                <AlertTriangle className="h-5 w-5 text-rose-600" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-rose-600">{overdueCount}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
                <span>Emergency Open</span>
                <AlertTriangle className="h-5 w-5 text-orange-600" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-orange-600">{emergencyCount}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900 col-span-2 lg:col-span-1">
              <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
                <span>Resolved</span>
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-emerald-600">{resolvedCount}</p>
            </div>
          </div>

          {/* Priority Action Queue */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-extrabold text-navy-900 dark:text-white mb-4">
              Urgent & Recent Action Queue
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800">
                  <tr>
                    <th className="px-4 py-2.5">ID</th>
                    <th className="px-4 py-2.5">Issue</th>
                    <th className="px-4 py-2.5">Village / Ward</th>
                    <th className="px-4 py-2.5">Priority</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {complaints.slice(0, 8).map((c) => (
                    <tr key={c._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-navy-700 dark:text-sky-300">
                        {c.complaintId}
                      </td>
                      <td className="px-4 py-3 font-semibold max-w-xs truncate">{c.title}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {c.village} ({c.ward})
                      </td>
                      <td className="px-4 py-3">
                        <PriorityBadge priority={c.priority} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => openComplaintDrawer(c)}
                          className="rounded-lg bg-navy-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-navy-700"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* COMPLAINTS MANAGEMENT */}
      {activeSection === 'complaints' && (
        <div className="space-y-5">
          {/* Filter Bar */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                placeholder="Search ID, title, landmark..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>

            <select
              value={filters.village}
              onChange={(e) => setFilters({ ...filters, village: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="All">All Villages</option>
              {VILLAGES.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>

            <select
              value={filters.ward}
              onChange={(e) => setFilters({ ...filters, ward: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="All">All Wards</option>
              {WARDS.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>

            <select
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="All">All Priorities</option>
              {['Low', 'Medium', 'High', 'Emergency'].map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="All">All Statuses</option>
              {Object.keys(STATUS_CONFIG).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <label className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 text-xs font-bold text-rose-800 cursor-pointer dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
              <input
                type="checkbox"
                checked={filters.overdue}
                onChange={(e) => setFilters({ ...filters, overdue: e.target.checked })}
                className="rounded text-rose-600"
              />
              Overdue Only
            </label>
          </div>

          {/* Complaints Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Title & Category</th>
                  <th className="px-4 py-3">Citizen</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Dept / Officer</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-slate-400">
                      Loading complaints...
                    </td>
                  </tr>
                ) : complaints.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-slate-400">
                      No complaints match current filters.
                    </td>
                  </tr>
                ) : (
                  complaints.map((c) => (
                    <tr key={c._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-navy-800 dark:text-sky-300">
                        <div>{c.complaintId}</div>
                        {isComplaintOverdue(c) && (
                          <span className="mt-1 inline-block rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                            OVERDUE
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 max-w-xs">
                        <p className="font-bold text-slate-900 dark:text-white truncate">{c.title}</p>
                        <p className="text-xs text-slate-500">{c.category}</p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {c.isAnonymous ? (
                          <span className="italic text-slate-400">Anonymous</span>
                        ) : (
                          <span>{c.citizenId?.name || 'Citizen'}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                        {c.village} • {c.ward}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <p className="font-semibold">{c.assignedDepartment?.code || '—'}</p>
                        <p className="text-slate-500 truncate max-w-[140px]">
                          {c.assignedOfficer?.name || 'Unassigned'}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <PriorityBadge priority={c.priority} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => openComplaintDrawer(c)}
                          className="rounded-lg bg-navy-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-navy-700"
                        >
                          Update
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DEPARTMENTS */}
      {activeSection === 'departments' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {departments.map((d) => (
              <div
                key={d._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-navy-50 px-2.5 py-1 font-mono text-xs font-bold text-navy-800 dark:bg-navy-900 dark:text-sky-300">
                    {d.code}
                  </span>
                  <span className="text-xs font-semibold text-civic-600">SLA: {d.slaDays} days</span>
                </div>
                <h3 className="mt-3 text-base font-bold text-navy-900 dark:text-white">{d.name}</h3>
                <p className="mt-1 text-xs text-slate-500">{d.description}</p>
                <p className="mt-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Head: {d.headOfficerName || '—'} • {d.contactPhone}
                </p>
              </div>
            ))}
          </div>

          {isAdmin && (
            <form
              onSubmit={handleAddDepartment}
              className="lg:col-span-4 h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-card space-y-3 dark:border-slate-800 dark:bg-slate-900"
            >
              <h3 className="text-sm font-extrabold text-navy-900 dark:text-white flex items-center gap-1.5">
                <Plus className="h-4 w-4 text-civic-600" /> Add Department
              </h3>
              <input
                type="text"
                required
                placeholder="Department Name"
                value={newDept.name}
                onChange={(e) => setNewDept({ ...newDept, name: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="text"
                required
                placeholder="Code (e.g. IRRIG)"
                value={newDept.code}
                onChange={(e) => setNewDept({ ...newDept, code: e.target.value.toUpperCase() })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="text"
                placeholder="Head Officer Name"
                value={newDept.headOfficerName}
                onChange={(e) => setNewDept({ ...newDept, headOfficerName: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="text"
                placeholder="Contact Phone"
                value={newDept.contactPhone}
                onChange={(e) => setNewDept({ ...newDept, contactPhone: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              <button type="submit" className="w-full rounded-xl bg-navy-800 py-2.5 text-xs font-bold text-white">
                Create Department
              </button>
            </form>
          )}
        </div>
      )}

      {/* OFFICERS */}
      {activeSection === 'officers' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800">
                <tr>
                  <th className="px-4 py-3">Officer</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Wards</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {officers.map((o) => (
                  <tr key={o._id}>
                    <td className="px-4 py-3">
                      <p className="font-bold text-navy-900 dark:text-white">{o.name}</p>
                      <p className="text-xs text-slate-500">{o.designation}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold">{o.department?.name || '—'}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      <p>{o.mobile}</p>
                      <p>{o.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">{(o.assignedWards || []).join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {isAdmin && (
            <form
              onSubmit={handleAddOfficer}
              className="lg:col-span-4 h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-card space-y-3 dark:border-slate-800 dark:bg-slate-900"
            >
              <h3 className="text-sm font-extrabold text-navy-900 dark:text-white flex items-center gap-1.5">
                <Plus className="h-4 w-4 text-civic-600" /> Add Field Officer
              </h3>
              <input
                type="text"
                required
                placeholder="Officer Name"
                value={newOfficer.name}
                onChange={(e) => setNewOfficer({ ...newOfficer, name: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="text"
                required
                placeholder="Designation"
                value={newOfficer.designation}
                onChange={(e) => setNewOfficer({ ...newOfficer, designation: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="email"
                required
                placeholder="Official Email"
                value={newOfficer.email}
                onChange={(e) => setNewOfficer({ ...newOfficer, email: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="tel"
                required
                placeholder="Mobile Number"
                value={newOfficer.mobile}
                onChange={(e) => setNewOfficer({ ...newOfficer, mobile: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              <select
                required
                value={newOfficer.department}
                onChange={(e) => setNewOfficer({ ...newOfficer, department: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <button type="submit" className="w-full rounded-xl bg-navy-800 py-2.5 text-xs font-bold text-white">
                Add Officer
              </button>
            </form>
          )}
        </div>
      )}

      {/* CITIZENS */}
      {activeSection === 'citizens' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800">
              <tr>
                <th className="px-4 py-3">Citizen</th>
                <th className="px-4 py-3">Village & Ward</th>
                <th className="px-4 py-3">Mobile</th>
                <th className="px-4 py-3">Complaints</th>
                <th className="px-4 py-3">Account Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {citizens.map((cit) => (
                <tr key={cit._id}>
                  <td className="px-4 py-3">
                    <p className="font-bold text-navy-900 dark:text-white">{cit.name}</p>
                    <p className="text-xs text-slate-500">{cit.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {cit.village} • {cit.ward}
                  </td>
                  <td className="px-4 py-3 text-xs">{cit.mobile}</td>
                  <td className="px-4 py-3 text-xs font-semibold">
                    {cit.totalComplaints} total ({cit.resolvedComplaints} resolved)
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleToggleCitizen(cit)}
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        cit.isActive !== false
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                      }`}
                    >
                      {cit.isActive !== false ? 'Active' : 'Suspended'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* REPORTS & ANALYTICS */}
      {activeSection === 'reports' && <AdminAnalyticsView />}

      {/* SETTINGS (Categories + Demo Reset) */}
      {activeSection === 'settings' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-extrabold text-navy-900 dark:text-white mb-4">
              Manage Complaint Categories
            </h2>
            <div className="space-y-2.5">
              {categories.map((cat) => (
                <div
                  key={cat._id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                >
                  <div>
                    <p className="text-sm font-bold text-navy-900 dark:text-white">
                      {cat.name} {cat.nameKn && <span className="text-slate-400 font-normal">({cat.nameKn})</span>}
                    </p>
                    <p className="text-xs text-slate-500">
                      {cat.description}
                      {cat.defaultDepartmentCode && (
                        <span className="ml-2 font-mono font-semibold text-navy-700 dark:text-sky-300">
                          • Default Dept: {cat.defaultDepartmentCode}
                        </span>
                      )}
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggleCategory(cat)}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      cat.isActive !== false
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {cat.isActive !== false ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-5">
            <form
              onSubmit={handleAddCategory}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card space-y-3 dark:border-slate-800 dark:bg-slate-900"
            >
              <h3 className="text-sm font-extrabold text-navy-900 dark:text-white">Add Complaint Category</h3>
              <input
                type="text"
                required
                placeholder="Category Name (English)"
                value={newCategory.name}
                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="text"
                placeholder="Kannada Name (ಕನ್ನಡ)"
                value={newCategory.nameKn}
                onChange={(e) => setNewCategory({ ...newCategory, nameKn: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="text"
                placeholder="Short Description"
                value={newCategory.description}
                onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              <select
                value={newCategory.defaultDepartmentCode}
                onChange={(e) => setNewCategory({ ...newCategory, defaultDepartmentCode: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="">Default Department (Optional)</option>
                {departments.map((d) => (
                  <option key={d._id} value={d.code}>
                    {d.name} ({d.code})
                  </option>
                ))}
              </select>
              <button type="submit" className="w-full rounded-xl bg-navy-800 py-2.5 text-xs font-bold text-white">
                Add Category
              </button>
            </form>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900 dark:bg-amber-950/30">
              <h3 className="text-sm font-extrabold text-amber-900 dark:text-amber-200">Demo Presentation Tools</h3>
              <p className="mt-1 text-xs text-amber-800 dark:text-amber-300">
                Restore the database back to the clean 18 sample complaints before a project demo.
              </p>
              <button
                onClick={handleResetDemo}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADMIN ACTION DRAWER / MODAL */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-elevated dark:bg-slate-900 dark:border dark:border-slate-800">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-extrabold text-navy-800 bg-navy-50 px-2.5 py-1 rounded-lg dark:bg-navy-900 dark:text-sky-300">
                    {selected.complaintId}
                  </span>
                  <StatusBadge status={selected.status} />
                  <PriorityBadge priority={selected.priority} />
                </div>
                <h3 className="mt-2 text-lg font-extrabold text-navy-900 dark:text-white">{selected.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Filed by: {selected.isAnonymous ? 'Anonymous' : selected.citizenId?.name} • {selected.village} ({selected.ward}) • {formatDate(selected.submittedAt)}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 text-sm text-slate-700 dark:text-slate-300">{selected.description}</p>
            <p className="mt-1 text-xs font-semibold text-slate-500">Landmark: {selected.locationText}</p>

            {selected.suggestedPriority && (
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200">
                <Sparkles className="h-3.5 w-3.5" />
                Smart Engine Suggested Priority: <strong>{selected.suggestedPriority}</strong>
              </div>
            )}

            {selected.evidenceImages?.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-bold uppercase text-slate-500 mb-2">Citizen Evidence</p>
                <div className="flex flex-wrap gap-2">
                  {selected.evidenceImages.map((img, i) => (
                    <a key={i} href={img} target="_blank" rel="noreferrer">
                      <img src={img} alt="Evidence" className="h-20 w-20 rounded-xl object-cover border" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Admin Update Form */}
            <form
              onSubmit={handleUpdateComplaint}
              className="mt-6 rounded-2xl border border-navy-100 bg-slate-50 p-5 space-y-4 dark:border-slate-800 dark:bg-slate-800/50"
            >
              <h4 className="text-sm font-extrabold text-navy-900 dark:text-white">
                Official Resolution & Assignment
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Update Status</label>
                  <select
                    value={actionForm.status}
                    onChange={(e) => setActionForm({ ...actionForm, status: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
                  >
                    {Object.keys(STATUS_CONFIG).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Confirm / Override Priority
                  </label>
                  <select
                    value={actionForm.priority}
                    onChange={(e) => setActionForm({ ...actionForm, priority: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
                  >
                    {['Low', 'Medium', 'High', 'Emergency'].map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Assign Department</label>
                  <select
                    value={actionForm.assignedDepartment}
                    onChange={(e) => setActionForm({ ...actionForm, assignedDepartment: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="">-- Select Department --</option>
                    {departments.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Assign Officer</label>
                  <select
                    value={actionForm.assignedOfficer}
                    onChange={(e) => setActionForm({ ...actionForm, assignedOfficer: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="">-- Select Officer --</option>
                    {officers.map((o) => (
                      <option key={o._id} value={o._id}>
                        {o.name} ({o.department?.code || 'Staff'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Expected Resolution Date
                  </label>
                  <input
                    type="date"
                    value={actionForm.expectedResolutionDate}
                    onChange={(e) => setActionForm({ ...actionForm, expectedResolutionDate: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Official Remarks (Sent to Citizen)
                </label>
                <textarea
                  rows={2}
                  value={actionForm.remark}
                  onChange={(e) => setActionForm({ ...actionForm, remark: e.target.value })}
                  placeholder="Enter inspection findings, assigned crew details, or resolution summary..."
                  className="w-full rounded-xl border border-slate-300 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold dark:border-slate-700"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-civic-600 px-5 py-2 text-xs font-bold text-white hover:bg-civic-700 shadow-sm"
                >
                  Save & Notify Citizen
                </button>
              </div>
            </form>

            <div className="mt-6">
              <StatusTimeline currentStatus={selected.status} statusHistory={selected.statusHistory} />
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
