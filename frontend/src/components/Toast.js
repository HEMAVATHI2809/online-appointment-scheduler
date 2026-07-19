import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCheckCircle, FiAlertTriangle, FiInfo, FiXCircle, FiX } from 'react-icons/fi';

const Toast = ({ message, type, onClose, duration = 3000 }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const meta = useMemo(() => {
    switch (type) {
      case 'success':
        return { icon: FiCheckCircle, ring: 'ring-green-500/25', bar: 'bg-green-400', bg: 'from-green-500/20 via-emerald-500/15 to-teal-500/10' };
      case 'error':
        return { icon: FiXCircle, ring: 'ring-red-500/25', bar: 'bg-red-400', bg: 'from-red-500/20 via-rose-500/15 to-pink-500/10' };
      case 'warning':
        return { icon: FiAlertTriangle, ring: 'ring-orange-500/25', bar: 'bg-orange-400', bg: 'from-orange-500/20 via-amber-500/15 to-yellow-500/10' };
      case 'info':
        return { icon: FiInfo, ring: 'ring-blue-500/25', bar: 'bg-blue-400', bg: 'from-blue-500/20 via-indigo-500/15 to-fuchsia-500/10' };
      default:
        return { icon: FiInfo, ring: 'ring-slate-500/25', bar: 'bg-slate-300', bg: 'from-slate-500/20 via-slate-500/15 to-slate-500/10' };
    }
  }, [type]);

  const Icon = meta.icon;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, x: 24, y: -6, filter: 'blur(6px)' }}
          animate={{ opacity: 1, x: 0, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, x: 24, y: -6, filter: 'blur(6px)' }}
          transition={{ duration: 0.28, ease: [0.2, 1, 0.2, 1] }}
          className="fixed top-4 right-4 z-50 w-[min(420px,calc(100vw-2rem))]"
          role="status"
          aria-live="polite"
        >
          <div className={`relative overflow-hidden rounded-2xl border border-white/20 bg-white/70 dark:bg-white/8 backdrop-blur-xl shadow-glow ring-1 ${meta.ring}`}>
            <div className={`absolute inset-0 bg-gradient-to-br ${meta.bg}`} />
            <div className="relative flex gap-3 p-4">
              <div className="mt-0.5 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/60 dark:bg-white/10">
                <Icon className="h-5 w-5 text-slate-900/80 dark:text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {type?.toUpperCase?.() || 'INFO'}
                </div>
                <div className="mt-0.5 text-sm text-slate-700 dark:text-slate-200 break-words">
                  {message}
                </div>
              </div>
              <button
                onClick={() => {
                  setIsVisible(false);
                  setTimeout(onClose, 280);
                }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/50 hover:bg-white/70 dark:bg-white/10 dark:hover:bg-white/15 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500/60"
                aria-label="Close notification"
              >
                <FiX className="h-4 w-4 text-slate-700 dark:text-slate-200" />
              </button>
            </div>
            <motion.div
              className={`h-1 ${meta.bar}`}
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: duration / 1000, ease: 'linear' }}
              style={{ transformOrigin: 'left' }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Toast;
