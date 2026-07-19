import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiCalendar, FiClock, FiStar, FiTag, FiUser } from 'react-icons/fi';
import { formatCurrency } from '../utils/formatCurrency';

const ServiceCard = ({ service }) => {
  const providerName = service?.providerId?.businessName || service?.providerId?.name || 'Provider';
  const price = typeof service?.price === 'number' ? service.price : (service?.price ? Number(service.price) : null);
  const duration = service?.duration ? Number(service.duration) : null;
  const timeSlotsCount = service?.availableTimeSlots && Array.isArray(service.availableTimeSlots) ? service.availableTimeSlots.length : 0;

  const gradient = useMemo(() => {
    const options = [
      'from-primary-500 via-indigo-500 to-fuchsia-500',
      'from-emerald-500 via-cyan-500 to-blue-500',
      'from-orange-500 via-rose-500 to-fuchsia-500',
      'from-violet-500 via-fuchsia-500 to-rose-500',
    ];
    const idx = (service?._id?.split?.('').reduce?.((a, c) => a + c.charCodeAt(0), 0) || 0) % options.length;
    return options[idx];
  }, [service?._id]);

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.2 }}
      className="group relative rounded-2xl p-[1px] bg-gradient-to-br from-white/40 to-white/10 dark:from-white/15 dark:to-white/5 shadow-soft"
    >
      <div className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br ${gradient}`} />
      <div className="relative rounded-2xl overflow-hidden border border-white/20 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur-xl">
        <div className="relative h-36">
          {service?.image ? (
            <img
              src={service.image}
              alt={service?.name || 'Service'}
              className="h-36 w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
              loading="lazy"
            />
          ) : (
            <div className={`h-36 w-full bg-gradient-to-br ${gradient} opacity-90`} />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent" />

          <div className="absolute top-3 left-3 flex flex-wrap gap-2">
            <span className="badge bg-white/70 text-slate-900">
              <FiTag className="h-3.5 w-3.5" />
              {service?.category || 'Service'}
            </span>
            {price != null && !Number.isNaN(price) && (
              <span className="badge bg-white/20 text-white border border-white/20 backdrop-blur">
                {formatCurrency(price)}
              </span>
            )}
            {duration != null && !Number.isNaN(duration) && (
              <span className="badge bg-white/20 text-white border border-white/20 backdrop-blur">
                <FiClock className="h-3.5 w-3.5" />
                {duration}m
              </span>
            )}
          </div>

          <div className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/20 border border-white/20 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
            <FiStar className="h-3.5 w-3.5 text-yellow-300" />
            4.9
          </div>
        </div>

        <div className="p-6">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {service?.name}
          </h3>

          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
            {service?.description}
          </p>

          <div className="mt-4 grid gap-2">
            <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/60 dark:bg-white/10 border border-white/20 dark:border-white/10">
                <FiUser className="h-4 w-4" />
              </span>
              <span className="min-w-0 truncate">
                <span className="text-slate-500 dark:text-slate-300">Provider:</span> {providerName}
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/60 dark:bg-white/10 border border-white/20 dark:border-white/10">
                <FiCalendar className="h-4 w-4" />
              </span>
              <span className="min-w-0 truncate">
                <span className="text-slate-500 dark:text-slate-300">Days:</span>{' '}
                {service?.availableDays?.length ? service.availableDays.join(', ') : 'Not specified'}
              </span>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-300">
              {timeSlotsCount} slots available
            </div>
            <Link
              to={`/service/${service._id}`}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-soft transition-transform active:scale-[0.98] hover:scale-[1.02]"
              style={{
                background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 55%, #ec4899 100%)',
              }}
              aria-label={`View details for ${service?.name || 'service'}`}
            >
              View
              <FiArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ServiceCard;
