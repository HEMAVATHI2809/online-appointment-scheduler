import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import {
  FiBell,
  FiChevronDown,
  FiHome,
  FiLayout,
  FiLogOut,
  FiMenu,
  FiMoon,
  FiSun,
  FiUser,
  FiX,
} from 'react-icons/fi';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const navLinks = useMemo(() => {
    if (!isAuthenticated) {
      return [
        { to: '/', label: 'Home', icon: FiHome },
        { to: '/login', label: 'Login', icon: FiUser },
      ];
    }

    if (user?.role === 'admin') {
      return [
        { to: '/admin-dashboard', label: 'Admin', icon: FiLayout },
        { to: '/profile', label: 'Profile', icon: FiUser },
      ];
    }
    if (user?.role === 'provider') {
      return [
        { to: '/provider-dashboard', label: 'Services', icon: FiLayout },
        { to: '/provider-bookings', label: 'Bookings', icon: FiLayout },
        { to: '/appointments', label: 'My Appointments', icon: FiLayout },
        { to: '/profile', label: 'Profile', icon: FiUser },
      ];
    }
    return [
      { to: '/customer-dashboard', label: 'Dashboard', icon: FiLayout },
      { to: '/appointments', label: 'My Appointments', icon: FiLayout },
      { to: '/profile', label: 'Profile', icon: FiUser },
    ];
  }, [isAuthenticated, user?.role]);

  return (
    <nav
      className={[
        'sticky top-0 z-40 transition-all duration-300',
        scrolled ? 'backdrop-blur-xl bg-white/70 dark:bg-[#070A14]/60 border-b border-white/20 dark:border-white/10 shadow-soft' : 'bg-transparent',
      ].join(' ')}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-fuchsia-500 text-white shadow-soft">
                <FiLayout className="h-5 w-5" />
              </span>
              <span className="text-lg sm:text-xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-primary-700 to-fuchsia-600 dark:from-white dark:via-primary-200 dark:to-fuchsia-200">
                Appointment Scheduler
              </span>
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-2">
            {navLinks.map((l) => {
              const ActiveIcon = l.icon;
              const active = isActive(l.to);
              return (
                <Link
                  key={l.to}
                  to={l.to}
                  className={[
                    'relative px-3 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors',
                    active
                      ? 'text-primary-700 dark:text-primary-200'
                      : 'text-slate-700 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white',
                  ].join(' ')}
                >
                  <ActiveIcon className="h-4 w-4" />
                  <span>{l.label}</span>
                  {active && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute left-2 right-2 -bottom-1 h-0.5 rounded-full bg-gradient-to-r from-primary-500 to-fuchsia-500"
                    />
                  )}
                </Link>
              );
            })}

            <button
              onClick={toggleTheme}
              className="ml-2 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/60 hover:bg-white/80 dark:bg-white/10 dark:hover:bg-white/15 backdrop-blur border border-white/20 dark:border-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500/60"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <FiMoon className="h-5 w-5" /> : <FiSun className="h-5 w-5" />}
            </button>

            {isAuthenticated && (
              <>
                <button
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/60 hover:bg-white/80 dark:bg-white/10 dark:hover:bg-white/15 backdrop-blur border border-white/20 dark:border-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500/60"
                  aria-label="Notifications"
                >
                  <FiBell className="h-5 w-5" />
                </button>

                <div className="ml-1 flex items-center gap-2 rounded-2xl bg-white/60 dark:bg-white/10 border border-white/20 dark:border-white/10 px-2 py-1 backdrop-blur">
                  <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary-500 to-fuchsia-500 text-white shadow-soft flex items-center justify-center">
                    <FiUser className="h-4 w-4" />
                  </div>
                  <div className="hidden lg:block leading-tight">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white max-w-[160px] truncate">
                      {user?.name}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300 capitalize">
                      {user?.role}
                    </div>
                  </div>
                  <FiChevronDown className="h-4 w-4 text-slate-600 dark:text-slate-200" />
                  <button
                    onClick={handleLogout}
                    className="ml-1 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-300 dark:hover:bg-red-500/10 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500/40"
                    aria-label="Logout"
                  >
                    <FiLogOut className="h-4 w-4" />
                    <span className="hidden xl:inline">Logout</span>
                  </button>
                </div>
              </>
            )}

            {!isAuthenticated && (
              <Link
                to="/signup"
                className="ml-2 btn-gradient text-sm"
                onMouseMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
                  e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
                }}
              >
                Sign up
              </Link>
            )}
          </div>

          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/60 hover:bg-white/80 dark:bg-white/10 dark:hover:bg-white/15 backdrop-blur border border-white/20 dark:border-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500/60"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <FiMoon className="h-5 w-5" /> : <FiSun className="h-5 w-5" />}
            </button>
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/60 hover:bg-white/80 dark:bg-white/10 dark:hover:bg-white/15 backdrop-blur border border-white/20 dark:border-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500/60"
              aria-label="Open menu"
            >
              {mobileOpen ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/20 dark:border-white/10 bg-white/70 dark:bg-[#070A14]/70 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-1">
            {navLinks.map((l) => {
              const Ico = l.icon;
              const active = isActive(l.to);
              return (
                <Link
                  key={l.to}
                  to={l.to}
                  className={[
                    'px-3 py-3 rounded-2xl text-sm font-semibold flex items-center gap-3 transition-colors',
                    active
                      ? 'bg-primary-500/10 text-primary-700 dark:text-primary-200'
                      : 'text-slate-800 hover:bg-white/70 dark:text-slate-100 dark:hover:bg-white/10',
                  ].join(' ')}
                >
                  <Ico className="h-4 w-4" />
                  <span>{l.label}</span>
                </Link>
              );
            })}

            {!isAuthenticated && (
              <Link
                to="/signup"
                className="mt-2 btn-gradient text-center"
                onMouseMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
                  e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
                }}
              >
                Create account
              </Link>
            )}

            {isAuthenticated && (
              <button
                onClick={handleLogout}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 font-semibold text-red-600 dark:text-red-200 bg-red-500/10 hover:bg-red-500/15 transition-colors"
              >
                <FiLogOut className="h-4 w-4" />
                Logout
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
