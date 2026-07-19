import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';
import { motion } from 'framer-motion';
import { FiEye, FiEyeOff, FiLock, FiMail, FiPlusCircle } from 'react-icons/fi';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const heroIcons = useMemo(
    () => [
      { top: '12%', left: '10%', delay: 0.1, color: 'text-primary-300/70' },
      { top: '24%', left: '22%', delay: 0.35, color: 'text-fuchsia-300/70' },
      { top: '50%', left: '14%', delay: 0.2, color: 'text-indigo-300/70' },
      { top: '68%', left: '26%', delay: 0.42, color: 'text-emerald-300/70' },
      { top: '18%', left: '62%', delay: 0.28, color: 'text-rose-300/70' },
      { top: '42%', left: '72%', delay: 0.18, color: 'text-sky-300/70' },
      { top: '70%', left: '66%', delay: 0.5, color: 'text-violet-300/70' },
    ],
    []
  );

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await login(formData.email, formData.password);
      
      if (result.success) {
        setToast({ message: 'Login successful!', type: 'success' });
        setTimeout(() => {
          const role = result.user.role;
          if (role === 'admin') {
            navigate('/admin-dashboard');
          } else if (role === 'customer') {
            navigate('/customer-dashboard');
          } else if (role === 'provider') {
            navigate('/provider-dashboard');
          } else {
            navigate('/');
          }
        }, 1000);
      } else {
        setToast({ message: result.message, type: 'error' });
      }
    } catch (error) {
      setToast({ message: 'An unexpected error occurred', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary-600 via-indigo-600 to-fuchsia-600 dark:from-[#0b1b4a] dark:via-[#24124a] dark:to-[#0b1b4a]" />
      <div className="absolute inset-0 opacity-70">
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-white/20 blur-3xl" />
        <div className="absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-white/15 blur-3xl" />
        <div className="absolute -bottom-28 left-1/4 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
      </div>

      {heroIcons.map((p, idx) => (
        <motion.div
          key={idx}
          className={`absolute ${p.color}`}
          style={{ top: p.top, left: p.left }}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: p.delay, duration: 0.6 }}
        >
          <motion.div
            animate={{ y: [0, -10, 0], rotate: [0, 6, 0] }}
            transition={{ duration: 4 + idx * 0.4, repeat: Infinity, ease: 'easeInOut' }}
            className="h-10 w-10 rounded-2xl bg-white/15 backdrop-blur border border-white/20 shadow-soft flex items-center justify-center"
          >
            <FiPlusCircle className="h-5 w-5" />
          </motion.div>
        </motion.div>
      ))}

      <div className="relative z-10 grid lg:grid-cols-2 min-h-screen">
        <div className="hidden lg:flex items-center justify-center p-12">
          <motion.div
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: [0.2, 1, 0.2, 1] }}
            className="max-w-lg text-white"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/20 px-4 py-2 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-emerald-300" />
              <span className="text-sm font-semibold">Premium booking experience</span>
            </div>
            <h1 className="mt-6 text-5xl font-extrabold leading-tight">
              Welcome back.
              <span className="block text-white/90">Book smarter, faster.</span>
            </h1>
            <p className="mt-5 text-white/80 text-lg">
              A modern appointment platform for healthcare, wellness, beauty, education and professional services.
            </p>

            <div className="mt-10 grid grid-cols-3 gap-4">
              {[
                { label: 'Fast booking', value: '1-min' },
                { label: 'Trusted providers', value: 'Verified' },
                { label: 'Status updates', value: 'Realtime' },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl bg-white/12 border border-white/20 p-4 backdrop-blur">
                  <div className="text-2xl font-extrabold">{s.value}</div>
                  <div className="text-sm text-white/75 mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="flex items-center justify-center p-6 sm:p-10">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.2, 1, 0.2, 1] }}
            className="w-full max-w-md card-glass p-7 sm:p-8"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  Sign in
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  New here?{' '}
                  <Link to="/signup" className="font-semibold text-primary-700 dark:text-primary-200 hover:underline">
                    Create an account
                  </Link>
                </p>
              </div>
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary-500 to-fuchsia-500 text-white shadow-soft flex items-center justify-center">
                <FiLock className="h-5 w-5" />
              </div>
            </div>

            <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
              <div className="field">
                <span className="field-icon" aria-hidden="true">
                  <FiMail className="h-4 w-4" />
                </span>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="Email"
                  className="field-input"
                  value={formData.email}
                  onChange={handleChange}
                />
                <label htmlFor="email" className="field-label">Email address</label>
              </div>

              <div className="field">
                <span className="field-icon" aria-hidden="true">
                  <FiLock className="h-4 w-4" />
                </span>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  placeholder="Password"
                  className="field-input pr-12"
                  value={formData.password}
                  onChange={handleChange}
                />
                <label htmlFor="password" className="field-label">Password</label>
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-[14px] inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/40 hover:bg-white/60 dark:bg-white/10 dark:hover:bg-white/15 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500/60"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-gradient w-full"
                onMouseMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
                  e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
                }}
              >
                <span className="relative z-10 inline-flex items-center justify-center gap-2">
                  {loading ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      Signing in...
                    </span>
                  ) : (
                    'Login'
                  )}
                </span>
              </button>

              <div className="flex items-center justify-between text-sm">
                <Link to="/" className="font-semibold text-slate-700 dark:text-slate-200 hover:underline">
                  Back to Home
                </Link>
                <span className="text-slate-500 dark:text-slate-300">Secure JWT sign-in</span>
              </div>
            </form>
          </motion.div>
        </div>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default Login;
