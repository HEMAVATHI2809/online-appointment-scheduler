import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';
import { motion } from 'framer-motion';
import { FiEye, FiEyeOff, FiLock, FiMail, FiShield, FiUser } from 'react-icons/fi';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'customer'
  });
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const strength = useMemo(() => {
    const p = formData.password || '';
    const score =
      (p.length >= 8 ? 1 : 0) +
      (/[A-Z]/.test(p) ? 1 : 0) +
      (/[0-9]/.test(p) ? 1 : 0) +
      (/[^A-Za-z0-9]/.test(p) ? 1 : 0);
    const labels = ['Too weak', 'Weak', 'Good', 'Strong', 'Very strong'];
    const colors = ['bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-emerald-400', 'bg-emerald-400'];
    return { score, label: labels[score], color: colors[score], pct: (score / 4) * 100 };
  }, [formData.password]);

  const heroDots = useMemo(
    () => [
      { top: '10%', left: '12%', delay: 0.1 },
      { top: '28%', left: '24%', delay: 0.3 },
      { top: '56%', left: '14%', delay: 0.2 },
      { top: '74%', left: '30%', delay: 0.45 },
      { top: '18%', left: '70%', delay: 0.28 },
      { top: '44%', left: '78%', delay: 0.18 },
      { top: '72%', left: '68%', delay: 0.5 }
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

    if (formData.password !== formData.confirmPassword) {
      setToast({ message: 'Passwords do not match', type: 'error' });
      setLoading(false);
      return;
    }

    try {
      const result = await signup({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      });
      
      if (result.success) {
        setToast({ message: 'Account created successfully!', type: 'success' });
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

      {heroDots.map((p, idx) => (
        <motion.div
          key={idx}
          className="absolute"
          style={{ top: p.top, left: p.left }}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: p.delay, duration: 0.6 }}
        >
          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 4 + idx * 0.4, repeat: Infinity, ease: 'easeInOut' }}
            className="h-10 w-10 rounded-2xl bg-white/15 backdrop-blur border border-white/20 shadow-soft flex items-center justify-center"
          >
            <FiShield className="h-5 w-5 text-white/80" />
          </motion.div>
        </motion.div>
      ))}

      <div className="relative z-10 flex items-center justify-center min-h-screen p-6 sm:p-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.2, 1, 0.2, 1] }}
          className="w-full max-w-lg card-glass p-7 sm:p-8"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Create account
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-primary-700 dark:text-primary-200 hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary-500 to-fuchsia-500 text-white shadow-soft flex items-center justify-center">
              <FiUser className="h-5 w-5" />
            </div>
          </div>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div className="field">
              <span className="field-icon" aria-hidden="true">
                <FiUser className="h-4 w-4" />
              </span>
              <input
                id="name"
                name="name"
                type="text"
                required
                placeholder="Full name"
                className="field-input"
                value={formData.name}
                onChange={handleChange}
              />
              <label htmlFor="name" className="field-label">Full name</label>
            </div>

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
                <FiShield className="h-4 w-4" />
              </span>
              <select
                id="role"
                name="role"
                required
                className="field-input appearance-none pr-10"
                value={formData.role}
                onChange={handleChange}
              >
                <option value="customer">Customer</option>
                <option value="provider">Service Provider</option>
              </select>
              <label htmlFor="role" className="field-label">I am a</label>
              <span className="absolute right-3 top-[18px] text-slate-400 dark:text-slate-200 pointer-events-none">
                ▾
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="field">
                <span className="field-icon" aria-hidden="true">
                  <FiLock className="h-4 w-4" />
                </span>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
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

              <div className="field">
                <span className="field-icon" aria-hidden="true">
                  <FiLock className="h-4 w-4" />
                </span>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  placeholder="Confirm password"
                  className="field-input pr-12"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
                <label htmlFor="confirmPassword" className="field-label">Confirm password</label>
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  className="absolute right-3 top-[14px] inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/40 hover:bg-white/60 dark:bg-white/10 dark:hover:bg-white/15 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500/60"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-white/20 bg-white/45 dark:bg-white/5 p-4">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Password strength
                </div>
                <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {strength.label}
                </div>
              </div>
              <div className="mt-3 h-2 w-full rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${strength.color}`}
                  style={{ width: `${strength.pct}%` }}
                />
              </div>
              <div className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                Use 8+ chars, uppercase, number, and symbol for best security.
              </div>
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
                    Creating...
                  </span>
                ) : (
                  'Register'
                )}
              </span>
            </button>

            <div className="flex items-center justify-between text-sm">
              <Link to="/" className="font-semibold text-slate-700 dark:text-slate-200 hover:underline">
                Back to Home
              </Link>
              <span className="text-slate-500 dark:text-slate-300">Secure JWT signup</span>
            </div>
          </form>
        </motion.div>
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

export default Signup;
