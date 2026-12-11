import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  Sun,
  Moon,
  Languages,
  Menu,
  X,
  LogOut,
  User,
  LayoutDashboard,
  Shield,
  PhoneCall,
  CheckCheck
} from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, isStaff, isStaffOrAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    let mounted = true;
    const fetchNotifs = async () => {
      try {
        const { data } = await api.get('/notifications');
        if (mounted) {
          setNotifications(data.notifications || []);
          setUnreadCount(data.unreadCount || 0);
        }
      } catch {
        // ignore silent poll error
      }
    };
    fetchNotifs();
    const timer = setInterval(fetchNotifs, 20000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, [isAuthenticated]);

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinks = [
    { to: '/', label: t('nav.home') },
    { to: '/submit', label: t('nav.submit') },
    { to: '/track', label: t('nav.track') },
    { to: '/map', label: t('nav.map') },
    { to: '/about', label: t('nav.about') }
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
      {/* Top Official Utility Bar */}
      <div className="bg-navy-800 text-white text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 truncate">
            <span className="inline-block h-2 w-2 rounded-full bg-civic-500 shrink-0" />
            <span className="truncate font-medium text-slate-200">{t('govBanner')}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1 text-slate-300">
              <PhoneCall className="h-3.5 w-3.5 text-civic-400" />
              Helpline: 1800-425-8899
            </span>
            <button
              onClick={() => toggleLanguage()}
              className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-0.5 font-semibold hover:bg-white/20 transition-colors"
              title="Switch Language (English / ಕನ್ನಡ)"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{lang === 'en' ? 'ಕನ್ನಡ' : 'English'}</span>
            </button>
            <button
              onClick={toggleTheme}
              className="rounded-md bg-white/10 p-1 hover:bg-white/20 transition-colors"
              title="Toggle Light/Dark Mode"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5 text-amber-300" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="shrink-0">
          <Logo />
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-navy-50 text-navy-800 dark:bg-navy-800/70 dark:text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-navy-800 dark:text-slate-300 dark:hover:bg-slate-800'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden lg:flex items-center gap-2.5">
          {isAuthenticated ? (
            <>
              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setNotifOpen((o) => !o)}
                  className="relative rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3 shadow-elevated dark:border-slate-700 dark:bg-slate-900 z-50">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                      <span className="text-sm font-bold text-navy-800 dark:text-white">
                        {t('nav.notifications')}
                      </span>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllRead}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-civic-600 hover:underline"
                        >
                          <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                        </button>
                      )}
                    </div>
                    <div className="mt-2 max-h-64 overflow-y-auto space-y-2">
                      {notifications.length === 0 ? (
                        <p className="py-6 text-center text-xs text-slate-500">No notifications yet</p>
                      ) : (
                        notifications.slice(0, 6).map((n) => (
                          <div
                            key={n._id}
                            onClick={() => {
                              setNotifOpen(false);
                              if (n.complaintId) navigate(`/track/${n.complaintId}`);
                            }}
                            className={`cursor-pointer rounded-xl p-2.5 text-xs transition-colors ${
                              n.isRead
                                ? 'bg-slate-50 dark:bg-slate-800/50'
                                : 'bg-navy-50/70 border border-navy-100 dark:bg-navy-900/40 dark:border-navy-800'
                            }`}
                          >
                            <p className="font-semibold text-slate-900 dark:text-white">{n.title}</p>
                            <p className="mt-0.5 text-slate-600 dark:text-slate-300 line-clamp-2">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <Link
                to={isStaffOrAdmin ? '/admin' : '/dashboard'}
                className="inline-flex items-center gap-2 rounded-xl bg-navy-800 px-3.5 py-2 text-sm font-semibold text-white hover:bg-navy-700 transition-colors shadow-sm"
              >
                {isStaffOrAdmin ? <Shield className="h-4 w-4 text-civic-400" /> : <LayoutDashboard className="h-4 w-4" />}
                <span>{isAdmin ? t('nav.adminPortal') : isStaff ? t('nav.staffPortal') : t('nav.dashboard')}</span>
              </Link>

              <Link
                to={isAdmin ? '/admin/settings' : isStaff ? '/admin/complaints' : '/dashboard/profile'}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <User className="h-4 w-4" />
                <span className="max-w-[100px] truncate">{user?.name?.split(' ')[0]}</span>
              </Link>

              <button
                onClick={handleLogout}
                className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:hover:bg-rose-950/40"
                title={t('nav.logout')}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-navy-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
              >
                {t('nav.login')}
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-gradient-to-r from-navy-800 to-civic-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition-opacity"
              >
                {t('nav.register')}
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen((o) => !o)}
          className="lg:hidden rounded-lg p-2 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 dark:border-slate-800 dark:bg-slate-900">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block rounded-xl px-4 py-2.5 text-sm font-semibold ${
                  isActive
                    ? 'bg-navy-800 text-white'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to={isStaffOrAdmin ? '/admin' : '/dashboard'}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-navy-800 px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  {isAdmin ? t('nav.adminPortal') : isStaff ? t('nav.staffPortal') : t('nav.dashboard')}
                </Link>
                <button
                  onClick={handleLogout}
                  className="rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-600"
                >
                  {t('nav.logout')}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold dark:border-slate-700"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-civic-600 px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  {t('nav.register')}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
