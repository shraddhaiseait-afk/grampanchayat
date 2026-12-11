import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  AlertTriangle,
  Upload,
  CheckCircle2,
  Copy,
  ArrowRight,
  EyeOff,
  Send,
  X
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ComplaintMap from '../components/map/ComplaintMap';
import { CATEGORIES, VILLAGES, WARDS, VILLAGE_COORDS } from '../utils/constants';

export default function SubmitComplaintPage() {
  const { user, isAuthenticated, demoLogin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialCat = searchParams.get('category') || CATEGORIES[0].name;

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: initialCat,
    village: user?.village || VILLAGES[0],
    ward: user?.ward || WARDS[0],
    locationText: '',
    priority: 'Medium',
    isAnonymous: false,
    submittedAt: new Date().toISOString().slice(0, 16)
  });

  const [coordinates, setCoordinates] = useState(
    VILLAGE_COORDS[user?.village || VILLAGES[0]] || { lat: 13.2927, lng: 77.5389 }
  );
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedComplaint, setSubmittedComplaint] = useState(null);

  // Sync user defaults once loaded
  useEffect(() => {
    if (user?.village) {
      setForm((prev) => ({ ...prev, village: user.village, ward: user.ward || prev.ward }));
      if (VILLAGE_COORDS[user.village]) setCoordinates(VILLAGE_COORDS[user.village]);
    }
  }, [user]);

  // Smart categorization, priority detection, and duplicate warning debounce
  useEffect(() => {
    if (form.title.trim().length < 4 && form.description.trim().length < 8) {
      setAnalysis(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.post('/complaints/analyze', {
          title: form.title,
          description: form.description,
          category: form.category,
          village: form.village,
          ward: form.ward
        });
        setAnalysis(data);
      } catch {
        // ignore silent smart check failure
      }
    }, 550);
    return () => clearTimeout(timer);
  }, [form.title, form.description, form.category, form.village, form.ward]);

  const handleVillageChange = (village) => {
    setForm((prev) => ({ ...prev, village }));
    if (VILLAGE_COORDS[village]) {
      setCoordinates(VILLAGE_COORDS[village]);
    }
  };

  const handleFiles = (e) => {
    const selected = Array.from(e.target.files || []).slice(0, 5);
    setFiles(selected);
    const urls = selected.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.warning('Please sign in first to submit your complaint.');
      navigate('/login', { state: { from: { pathname: '/submit' } } });
      return;
    }
    if (form.description.trim().length < 10) {
      return toast.error('Please provide at least 10 characters in the detailed description.');
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      fd.append('lat', coordinates.lat);
      fd.append('lng', coordinates.lng);
      files.forEach((f) => fd.append('evidence', f));

      const { data } = await api.post('/complaints', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setSubmittedComplaint(data.complaint);
      toast.success(`Complaint ${data.complaint.complaintId} registered successfully!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed. Please check fields.');
    } finally {
      setSubmitting(false);
    }
  };

  // Success Screen
  if (submittedComplaint) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14">
        <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-elevated dark:border-emerald-900 dark:bg-slate-900">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-300">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white">
            Complaint Submitted Successfully!
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Your grievance has been recorded and forwarded to the Gram Panchayat verification desk.
          </p>

          <div className="mt-6 rounded-2xl border border-navy-200 bg-navy-50/70 p-5 dark:border-navy-800 dark:bg-navy-950/60">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Your Unique Complaint ID</p>
            <div className="mt-2 flex items-center justify-center gap-3">
              <span className="font-mono text-2xl sm:text-3xl font-black text-navy-900 dark:text-white">
                {submittedComplaint.complaintId}
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(submittedComplaint.complaintId);
                  toast.info('Complaint ID copied!');
                }}
                className="rounded-lg bg-white p-2 text-navy-700 shadow-sm hover:bg-slate-100 dark:bg-slate-800 dark:text-sky-300"
                title="Copy ID"
              >
                <Copy className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to={`/track/${submittedComplaint.complaintId}`}
              className="inline-flex items-center gap-2 rounded-xl bg-civic-600 px-6 py-3 text-sm font-bold text-white hover:bg-civic-700 shadow-md"
            >
              Track Complaint Live <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/dashboard"
              className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-bold text-navy-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Go to My Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white">
            Register a Gram Panchayat Complaint
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Provide clear details and pin the exact spot on the map for faster field resolution.
          </p>
        </div>

        {!isAuthenticated && (
          <div className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
            <span>Sign in required to file.</span>
            <button
              type="button"
              onClick={async () => {
                await demoLogin('citizen');
                toast.success('Signed in as Demo Citizen');
              }}
              className="rounded-lg bg-amber-600 px-2.5 py-1 font-bold text-white hover:bg-amber-700"
            >
              Quick Demo Login
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 space-y-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card dark:border-slate-800 dark:bg-slate-900"
        >
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
              Complaint Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Drinking water pipeline leaking near Primary School"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
              Detailed Description *
            </label>
            <textarea
              rows={4}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Explain the issue, how long it has persisted, and any safety hazards..."
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Complaint Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Priority Level
              </label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Emergency">Emergency</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Village / Panchayat *
              </label>
              <select
                value={form.village}
                onChange={(e) => handleVillageChange(e.target.value)}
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
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Ward Number *
              </label>
              <select
                value={form.ward}
                onChange={(e) => setForm({ ...form, ward: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {WARDS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Date & Time
              </label>
              <input
                type="datetime-local"
                value={form.submittedAt}
                onChange={(e) => setForm({ ...form, submittedAt: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
              Specific Landmark / Street Location *
            </label>
            <input
              type="text"
              required
              value={form.locationText}
              onChange={(e) => setForm({ ...form, locationText: e.target.value })}
              placeholder="e.g. Opposite Cooperative Milk Dairy, Main Road"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {/* Interactive Map Picker */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
              Pin Issue Location on Map (Optional)
            </label>
            <ComplaintMap
              mode="picker"
              selectedPosition={coordinates}
              onSelectPosition={setCoordinates}
              height="290px"
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
              Upload Photo Evidence (JPG/PNG/WEBP, max 5 files)
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 hover:border-navy-500 transition-colors dark:border-slate-700 dark:bg-slate-800/40">
              <Upload className="h-6 w-6 text-slate-400" />
              <span className="mt-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Click to select photos from your phone or computer
              </span>
              <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={handleFiles} className="hidden" />
            </label>
            {previews.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-3">
                {previews.map((src, i) => (
                  <div key={i} className="relative h-20 w-20 rounded-xl overflow-hidden border border-slate-200">
                    <img src={src} alt="Evidence preview" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeFile(i)}
                      className="absolute top-1 right-1 rounded-full bg-black/70 p-0.5 text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Anonymous Toggle */}
          <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 cursor-pointer dark:border-slate-800 dark:bg-slate-800/50">
            <input
              type="checkbox"
              checked={form.isAnonymous}
              onChange={(e) => setForm({ ...form, isAnonymous: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-civic-600"
            />
            <EyeOff className="h-5 w-5 text-slate-500 shrink-0" />
            <div>
              <p className="text-sm font-bold text-navy-900 dark:text-white">Submit as Anonymous Citizen</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hide your name from public logs and status history while still tracking from your dashboard.
              </p>
            </div>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-navy-800 to-civic-600 py-3.5 text-sm font-bold text-white shadow-lg hover:opacity-95 disabled:opacity-60 transition-opacity"
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Submitting Complaint...' : 'Submit Complaint to Gram Panchayat'}
          </button>
        </form>

        {/* Smart Assistant Sidebar */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-3xl border border-navy-100 bg-gradient-to-b from-navy-50 to-white p-6 shadow-card dark:border-slate-800 dark:from-slate-900 dark:to-slate-900">
            <div className="flex items-center gap-2 text-navy-800 dark:text-sky-300 font-extrabold text-sm">
              <Sparkles className="h-5 w-5 text-civic-600" />
              Smart Civic Assistant
            </div>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
              As you type your title & description, GramConnect automatically detects category, urgency, and duplicate local issues.
            </p>

            {analysis ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-2xl bg-white p-4 border border-slate-200 dark:bg-slate-800 dark:border-slate-700">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Suggested Category</p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-navy-900 dark:text-white">
                      {analysis.suggestedCategory}
                    </span>
                    <span className="text-xs font-semibold text-civic-600">{analysis.categoryConfidence}% match</span>
                  </div>
                  {form.category !== analysis.suggestedCategory && (
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, category: analysis.suggestedCategory }))}
                      className="mt-2 rounded-lg bg-navy-800 px-3 py-1 text-xs font-bold text-white hover:bg-navy-700"
                    >
                      Apply Category
                    </button>
                  )}
                </div>

                <div className="rounded-2xl bg-white p-4 border border-slate-200 dark:bg-slate-800 dark:border-slate-700">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Suggested Priority</p>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-sm font-bold text-navy-900 dark:text-white">
                      {analysis.suggestedPriority}
                    </span>
                    {form.priority !== analysis.suggestedPriority && (
                      <button
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, priority: analysis.suggestedPriority }))}
                        className="rounded-lg bg-civic-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-civic-700"
                      >
                        Use {analysis.suggestedPriority}
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{analysis.priorityReason}</p>
                </div>

                {analysis.duplicates?.length > 0 && (
                  <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/50">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-900 dark:text-amber-200">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      Similar Active Issue Found Nearby
                    </div>
                    <p className="mt-1 text-xs text-amber-800 dark:text-amber-300">
                      A similar complaint already exists in {form.village}. You can track it instead of filing a duplicate:
                    </p>
                    <div className="mt-2.5 space-y-2">
                      {analysis.duplicates.map((dup) => (
                        <Link
                          key={dup.complaintId}
                          to={`/track/${dup.complaintId}`}
                          className="block rounded-xl bg-white/90 p-2.5 text-xs hover:bg-white dark:bg-slate-900"
                        >
                          <div className="flex justify-between font-bold text-navy-800 dark:text-sky-300">
                            <span className="font-mono">{dup.complaintId}</span>
                            <span>{dup.status}</span>
                          </div>
                          <p className="mt-0.5 text-slate-700 dark:text-slate-200 line-clamp-1">{dup.title}</p>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-400 dark:border-slate-700">
                Start typing a complaint title to see real-time smart suggestions.
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
