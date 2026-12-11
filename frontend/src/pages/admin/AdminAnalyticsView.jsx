import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { Download, Calendar, CheckCircle2, Clock, TrendingUp, FileBarChart2, AlertTriangle } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const PIE_COLORS = ['#0B2545', '#16A34A', '#0284C7', '#D97706', '#6366F1', '#E11D48', '#0D9488', '#8B5CF6', '#64748B'];

export default function AdminAnalyticsView() {
  const toast = useToast();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/analytics', {
        params: {
          startDate: startDate || undefined,
          endDate: endDate || undefined
        }
      });
      setAnalytics(data);
    } catch {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [startDate, endDate]);

  const handleDownloadCsv = async () => {
    try {
      const response = await api.get('/admin/analytics/export', {
        params: { startDate: startDate || undefined, endDate: endDate || undefined },
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `gramconnect-report-${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('CSV report downloaded');
    } catch {
      toast.error('Unable to export CSV report');
    }
  };

  if (loading || !analytics) {
    return <div className="p-12 text-center text-sm text-slate-500">Computing analytics & reports...</div>;
  }

  const { summary, monthlyTrend, categoryDistribution, wardDistribution, villageDistribution = [], deptPerformance, overdueComplaints = [] } = analytics;
  const resolvedVsPendingData = [
    { name: 'Resolved', value: summary.resolved, fill: '#16A34A' },
    { name: 'Pending / Active', value: summary.pending, fill: '#D97706' },
    { name: 'Rejected / Closed', value: summary.rejected, fill: '#E11D48' }
  ];

  return (
    <div className="space-y-6">
      {/* Filter & Export Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500">
            <Calendar className="h-4 w-4" /> Date Range:
          </span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
          />
          <span className="text-xs text-slate-400">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
          />
          {(startDate || endDate) && (
            <button
              onClick={() => {
                setStartDate('');
                setEndDate('');
              }}
              className="text-xs font-bold text-rose-600 hover:underline"
            >
              Clear
            </button>
          )}
        </div>

        <button
          onClick={handleDownloadCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-civic-600 px-4 py-2 text-xs font-bold text-white hover:bg-civic-700 shadow-sm"
        >
          <Download className="h-4 w-4" /> Download CSV Report
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
            <span>Total Complaints</span>
            <FileBarChart2 className="h-5 w-5 text-navy-700 dark:text-sky-400" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-navy-900 dark:text-white">{summary.total}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
            <span>Resolution Rate</span>
            <TrendingUp className="h-5 w-5 text-civic-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-civic-600">{summary.resolutionRate}%</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
            <span>Avg. Resolution</span>
            <Clock className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-amber-600">{summary.avgResolutionDays} days</p>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5 dark:border-rose-900/50 dark:bg-rose-950/30">
          <div className="flex items-center justify-between text-rose-700 dark:text-rose-300 text-xs font-bold uppercase">
            <span>Overdue Cases</span>
            <AlertTriangle className="h-5 w-5 text-rose-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-rose-600">{summary.overdue || 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
            <span>Resolved Count</span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-emerald-600">{summary.resolved}</p>
        </div>
      </div>

      {/* Row 1: Monthly Trend & Category Pie */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-extrabold text-navy-900 dark:text-white mb-4">
            Complaints Received vs Resolved per Month
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="received" name="Received" fill="#0B2545" radius={[6, 6, 0, 0]} />
                <Bar dataKey="resolved" name="Resolved" fill="#16A34A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-extrabold text-navy-900 dark:text-white mb-4">
            Complaint Categories Distribution
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDistribution}
                  dataKey="total"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  {categoryDistribution.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Ward-wise Distribution & Resolved vs Pending */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-extrabold text-navy-900 dark:text-white mb-4">
            Ward-wise Complaint Distribution
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wardDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="ward" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="resolved" stackId="a" name="Resolved" fill="#16A34A" />
                <Bar dataKey="pending" stackId="a" name="Pending" fill="#F59E0B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-extrabold text-navy-900 dark:text-white mb-4">
            Resolved vs Pending Overview
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={resolvedVsPendingData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={92}
                  label
                >
                  {resolvedVsPendingData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 3: Village-wise Statistics & Department Performance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-extrabold text-navy-900 dark:text-white mb-4">
            Village-wise Complaint Statistics
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={villageDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="village" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="resolved" name="Resolved" fill="#16A34A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="overdue" name="Overdue" fill="#E11D48" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-extrabold text-navy-900 dark:text-white mb-4">
            Department Performance (Assigned vs Resolved & Avg Days)
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={deptPerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="assigned" name="Total Assigned" stroke="#0B2545" strokeWidth={2.5} />
                <Line type="monotone" dataKey="resolved" name="Resolved" stroke="#16A34A" strokeWidth={2.5} />
                <Line type="monotone" dataKey="avgResolutionDays" name="Avg Days" stroke="#D97706" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Overdue / Gram Sabha Monitoring Summary */}
      {overdueComplaints.length > 0 && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5 dark:border-rose-900/50 dark:bg-rose-950/20">
          <h3 className="text-sm font-extrabold text-rose-800 dark:text-rose-200 mb-3">
            Overdue Cases Requiring Immediate Action ({overdueComplaints.length})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-rose-700 dark:text-rose-300 uppercase border-b border-rose-200 dark:border-rose-900">
                <tr>
                  <th className="py-2 pr-4">ID</th>
                  <th className="py-2 pr-4">Title</th>
                  <th className="py-2 pr-4">Village / Ward</th>
                  <th className="py-2 pr-4">Department</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Due Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-100 dark:divide-rose-900/40">
                {overdueComplaints.map((oc) => (
                  <tr key={oc.complaintId}>
                    <td className="py-2 pr-4 font-mono font-bold text-navy-900 dark:text-white">{oc.complaintId}</td>
                    <td className="py-2 pr-4 font-semibold">{oc.title}</td>
                    <td className="py-2 pr-4">{oc.village} ({oc.ward})</td>
                    <td className="py-2 pr-4">{oc.assignedDepartment}</td>
                    <td className="py-2 pr-4 font-bold text-rose-700 dark:text-rose-300">{oc.status}</td>
                    <td className="py-2">{new Date(oc.expectedResolutionDate).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
