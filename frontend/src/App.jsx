import React from 'react';
import { BrowserRouter, HashRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';

import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import SubmitComplaintPage from './pages/SubmitComplaintPage';
import TrackComplaintPage from './pages/TrackComplaintPage';
import PublicMapPage from './pages/PublicMapPage';
import AboutSystemPage from './pages/AboutSystemPage';
import CitizenDashboard from './pages/citizen/CitizenDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

function PublicShell() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

function ProtectedRoute({ allowedRoles = null }) {
  const { user, loading, isAuthenticated } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-navy-800 border-t-transparent" />
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || 'Unexpected rendering error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 text-slate-900">
          <div className="max-w-md rounded-2xl border border-rose-200 bg-white p-6 shadow-lg text-center space-y-3">
            <h1 className="text-lg font-bold text-rose-700">Something went wrong loading GramConnect</h1>
            <p className="text-xs text-slate-600">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-xl bg-navy-800 px-4 py-2 text-xs font-bold text-white"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const useHash = import.meta.env.VITE_USE_HASH_ROUTER === 'true';
  const RouterWrapper = useHash ? HashRouter : BrowserRouter;
  const routerProps = useHash ? {} : { basename: import.meta.env.BASE_URL };

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <ToastProvider>
            <AuthProvider>
              <RouterWrapper {...routerProps}>
              <Routes>
                {/* Public Portal Routes */}
                <Route element={<PublicShell />}>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/submit" element={<SubmitComplaintPage />} />
                  <Route path="/track" element={<TrackComplaintPage />} />
                  <Route path="/track/:complaintId" element={<TrackComplaintPage />} />
                  <Route path="/map" element={<PublicMapPage />} />
                  <Route path="/about" element={<AboutSystemPage />} />
                </Route>

                {/* Citizen Protected Dashboard */}
                <Route element={<ProtectedRoute />}>
                  <Route path="/dashboard" element={<CitizenDashboard />} />
                  <Route path="/dashboard/complaints" element={<CitizenDashboard />} />
                  <Route path="/dashboard/notifications" element={<CitizenDashboard />} />
                  <Route path="/dashboard/profile" element={<CitizenDashboard />} />
                </Route>

                {/* Panchayat Staff & Admin Protected Console */}
                <Route element={<ProtectedRoute allowedRoles={['staff', 'admin']} />}>
                  <Route path="/admin" element={<AdminDashboard />} />
                  <Route path="/admin/complaints" element={<AdminDashboard />} />
                  <Route path="/admin/departments" element={<AdminDashboard />} />
                  <Route path="/admin/officers" element={<AdminDashboard />} />
                  <Route path="/admin/citizens" element={<AdminDashboard />} />
                  <Route path="/admin/reports" element={<AdminDashboard />} />
                  <Route path="/admin/settings" element={<AdminDashboard />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              </RouterWrapper>
            </AuthProvider>
          </ToastProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
