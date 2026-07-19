import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import ServiceCard from '../components/ServiceCard';
import api from '../services/api';
import { motion } from 'framer-motion';
import { FiArrowRight, FiCheckCircle, FiClock, FiGlobe, FiShield, FiStar } from 'react-icons/fi';

const categories = [
  'All',
  'Healthcare & Wellness',
  'Beauty & Personal Care',
  'Education & Training',
  'Corporate & Professional Services',
  'Home & Maintenance',
  'Creative & Arts',
  'Technology & Digital',
  'Sports & Fitness',
  'Other'
];

const Home = () => {
  const [services, setServices] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      const url = selectedCategory && selectedCategory !== 'All'
        ? `/services/category/${encodeURIComponent(selectedCategory)}`
        : '/services';
      const response = await api.get(url);
      // Backend returns { services } so we need to access response.data.services
      setServices(response.data.services || []);
    } catch (error) {
      console.error('Error fetching services:', error);
      setServices([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-600 via-indigo-600 to-fuchsia-600 dark:from-[#0b1b4a] dark:via-[#24124a] dark:to-[#0b1b4a]" />
        <div className="absolute inset-0 opacity-70">
          <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-white/15 blur-3xl" />
          <div className="absolute -bottom-28 left-1/4 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.2, 1, 0.2, 1] }}
            className="text-white text-center max-w-3xl mx-auto"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.05]">
              Book Appointments Easily
            </h1>
            <motion.p
              className="mt-5 text-lg sm:text-xl text-white/85"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.6 }}
            >
              Smooth scheduling with beautiful dashboards, real-time status updates, and trusted providers across multiple categories.
            </motion.p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/signup"
                className="btn-gradient inline-flex items-center justify-center gap-2 text-center"
                onMouseMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
                  e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
                }}
              >
                Get Started
                <FiArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold text-white bg-white/15 hover:bg-white/20 border border-white/20 backdrop-blur transition-colors"
              >
                Login
                <FiArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-left max-w-3xl mx-auto">
              {[
                { label: 'Fast booking', value: '1-min', icon: FiClock },
                { label: 'Secure', value: 'JWT', icon: FiShield },
                { label: 'Reliable', value: '99.9%', icon: FiCheckCircle },
                { label: 'Multi-domain', value: '10+', icon: FiGlobe },
              ].map((s) => {
                const Ico = s.icon;
                return (
                  <div key={s.label} className="rounded-2xl bg-white/12 border border-white/20 p-4 backdrop-blur">
                    <div className="flex items-center justify-between">
                      <div className="text-2xl font-extrabold">{s.value}</div>
                      <Ico className="h-4 w-4 text-white/85" />
                    </div>
                    <div className="mt-1 text-sm text-white/75">{s.label}</div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white/70 dark:bg-[#070A14]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
              Why choose us
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              Premium UX, smooth workflows, and delightful interactions — without changing your existing functionality.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { title: 'Premium UI', desc: 'Glass cards, gradients, micro-interactions and smooth transitions.' },
              { title: 'Role-based dashboards', desc: 'Admin, provider and customer experiences built for clarity.' },
              { title: 'Fast & responsive', desc: 'Mobile-first layout with lightweight animations.' },
            ].map((f, idx) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.05, duration: 0.5 }}
                className="card-glass p-6 sm:p-7"
              >
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary-500 to-fuchsia-500 text-white shadow-soft flex items-center justify-center">
                  <FiCheckCircle className="h-5 w-5" />
                </div>
                <div className="mt-4 text-lg font-extrabold text-slate-900 dark:text-white">{f.title}</div>
                <div className="mt-2 text-sm text-slate-600 dark:text-slate-300">{f.desc}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-slate-50 dark:bg-[#070A14]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                Browse by Category
              </h2>
              <p className="mt-2 text-slate-600 dark:text-slate-300">
                Filter services without leaving the page.
              </p>
            </div>
            <div className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              Selected: <span className="text-slate-900 dark:text-white">{selectedCategory}</span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  key={category}
                  onClick={() => setSelectedCategory(selectedCategory === category ? 'All' : category)}
                  className={[
                    'text-left rounded-2xl border p-4 transition-all duration-200',
                    'bg-white/70 dark:bg-white/5 backdrop-blur',
                    active
                      ? 'border-primary-400/60 ring-4 ring-primary-500/10'
                      : 'border-white/30 dark:border-white/10 hover:border-primary-300/60',
                  ].join(' ')}
                  aria-pressed={active}
                >
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {category}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                    {active ? 'Click to clear' : 'Click to filter'}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16 bg-slate-50 dark:bg-[#070A14]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold text-center text-slate-900 dark:text-white mb-12">
            {selectedCategory !== 'All' ? `${selectedCategory} Services` : 'All Services'}
          </h2>
          
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-flex items-center gap-3 rounded-2xl border border-white/20 bg-white/70 dark:bg-white/5 px-5 py-4 backdrop-blur shadow-soft">
                <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-slate-300/50 border-t-primary-500"></div>
                <p className="text-slate-700 dark:text-slate-200 font-semibold">Loading services...</p>
              </div>
            </div>
          ) : services.length === 0 ? (
            <div className="text-center py-12">
              <div className="max-w-md mx-auto card-glass p-8">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary-500 to-fuchsia-500 text-white shadow-soft flex items-center justify-center mx-auto">
                  <FiStar className="h-6 w-6" />
                </div>
                <div className="mt-4 text-lg font-extrabold text-slate-900 dark:text-white">No services yet</div>
                <div className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Try another category or check back soon.
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {services.map((service) => (
                <ServiceCard key={service._id} service={service} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-white/70 dark:bg-[#070A14]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
              Loved by users
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300">
              Premium feel with the same reliable functionality.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'Aarav', quote: 'Booking feels effortless now. The UI is so smooth and clean.' },
              { name: 'Meera', quote: 'The dashboards are easy to understand and the animations feel premium.' },
              { name: 'Rohan', quote: 'Fast, responsive, and modern—exactly like a SaaS app.' },
            ].map((t, idx) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.05, duration: 0.5 }}
                className="card-glass p-6"
              >
                <div className="flex items-center gap-2 text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <FiStar key={i} className="h-4 w-4" />
                  ))}
                </div>
                <div className="mt-3 text-slate-700 dark:text-slate-200">“{t.quote}”</div>
                <div className="mt-4 text-sm font-extrabold text-slate-900 dark:text-white">{t.name}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">Appointment Scheduler</h3>
              <p className="text-gray-300">
                Your trusted platform for booking professional appointments across various services.
              </p>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2">
                <li><Link to="/" className="text-gray-300 hover:text-white">Home</Link></li>
                <li><Link to="/login" className="text-gray-300 hover:text-white">Login</Link></li>
                <li><Link to="/signup" className="text-gray-300 hover:text-white">Sign Up</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Contact</h4>
              <p className="text-gray-300">
                Support: support@appointmentscheduler.com<br />
                Phone: +91 9876543210
              </p>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-700 text-center text-gray-400">
            <p>&copy; 2024 Appointment Scheduler. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
