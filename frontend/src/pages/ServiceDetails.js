import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Toast from '../components/Toast';
import api from '../services/api';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiCalendar, FiClock, FiInfo, FiMapPin, FiStar, FiUser } from 'react-icons/fi';

const ServiceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const fetchService = useCallback(async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const response = await api.get(`/services/${id}`);
      // Handle both response structures: response.data.service or response.data
      const serviceData = response.data.service || response.data;
      
      // Ensure arrays exist with default empty arrays
      if (serviceData) {
        serviceData.availableDays = Array.isArray(serviceData.availableDays) 
          ? serviceData.availableDays 
          : [];
        serviceData.availableTimeSlots = Array.isArray(serviceData.availableTimeSlots) 
          ? serviceData.availableTimeSlots 
          : [];
      }
      
      setService(serviceData);
    } catch (error) {
      console.error('Error fetching service:', error);
      setToast({ message: 'Service not found', type: 'error' });
      setTimeout(() => navigate('/'), 2000);
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    if (id) {
      fetchService();
    }
  }, [id, fetchService]);

  const handleBookAppointment = () => {
    navigate(`/booking/${id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="inline-flex items-center gap-3 rounded-2xl border border-white/20 bg-white/70 dark:bg-white/5 px-5 py-4 backdrop-blur shadow-soft">
          <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-slate-300/50 border-t-primary-500"></div>
          <p className="text-slate-700 dark:text-slate-200 font-semibold">Loading service details...</p>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card-glass p-8 text-center">
          <div className="text-lg font-extrabold text-slate-900 dark:text-white">Service not found</div>
          <div className="mt-2 text-sm text-slate-600 dark:text-slate-300">Return to the home page and try again.</div>
          <button className="mt-5 btn-gradient" onClick={() => navigate('/')}>
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="absolute inset-x-0 top-0 h-72 bg-gradient-to-br from-primary-600 via-indigo-600 to-fuchsia-600 opacity-15 dark:opacity-25 pointer-events-none" />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/70 dark:bg-white/5 px-4 py-2.5 backdrop-blur hover:bg-white/80 dark:hover:bg-white/10 transition-colors text-slate-800 dark:text-slate-100"
          aria-label="Go back"
        >
          <FiArrowLeft className="h-4 w-4" />
          Back
        </button>

        {/* Service Details */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.2, 1, 0.2, 1] }}
          className="card-glass overflow-hidden"
        >
          <div className="relative h-44 sm:h-52">
            {service?.image ? (
              <img src={service.image} alt={service.name} className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-primary-500 via-indigo-500 to-fuchsia-500 opacity-80" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/20 border border-white/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                  <FiStar className="h-3.5 w-3.5 text-yellow-300" />
                  4.9
                </div>
                <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-white drop-shadow-sm truncate">
                  {service.name}
                </h1>
                <div className="mt-1 text-sm text-white/85 flex items-center gap-2">
                  <FiUser className="h-4 w-4" />
                  <span className="truncate">{service.providerId?.businessName || service.providerId?.name}</span>
                </div>
              </div>
              <div className="hidden sm:flex flex-col items-end gap-2">
                <span className="badge bg-white/20 text-white border border-white/20 backdrop-blur">
                  {service.category}
                </span>
                {(service.providerId?.address?.city || service.providerId?.address?.state) && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-white/20 px-3 py-1 text-xs font-semibold text-white/90 backdrop-blur">
                    <FiMapPin className="h-3.5 w-3.5" />
                    {service.providerId?.address?.city || service.providerId?.address?.state}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            {/* Header */}
            {/* Description */}
            <div className="mb-8">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <FiInfo className="h-5 w-5 text-primary-600 dark:text-primary-300" />
                About this service
              </h2>
              <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                {service.description || 'No description available.'}
              </p>
            </div>

            {/* Availability */}
            <div className="mb-8">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <FiCalendar className="h-5 w-5 text-primary-600 dark:text-primary-300" />
                Availability
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mb-2">
                    Available Days
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {service.availableDays && service.availableDays.length > 0 ? (
                      service.availableDays.map((day, index) => (
                        <span
                          key={index}
                          className="badge bg-white/55 dark:bg-white/10 text-slate-800 dark:text-slate-100 border border-white/20"
                        >
                          {day}
                        </span>
                      ))
                    ) : (
                      <p className="text-gray-500 dark:text-gray-400 text-sm">No available days specified</p>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                    <FiClock className="h-4 w-4 text-primary-600 dark:text-primary-300" />
                    Time Slots
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {service.availableTimeSlots && service.availableTimeSlots.length > 0 ? (
                      service.availableTimeSlots.map((slot, index) => (
                        <div
                          key={index}
                          className="rounded-2xl border border-white/20 bg-white/55 dark:bg-white/10 px-3 py-2 text-sm text-center text-slate-800 dark:text-slate-100"
                        >
                          {slot}
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 dark:text-gray-400 text-sm col-span-2">No time slots specified</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Book Appointment Button */}
            <div className="border-t border-white/20 dark:border-white/10 pt-6">
              <button
                onClick={handleBookAppointment}
                className="w-full btn-gradient text-lg py-3"
                onMouseMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
                  e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
                }}
              >
                Book Appointment
              </button>
            </div>
          </div>
        </motion.div>

        {/* Additional Information */}
        <div className="mt-8 card-glass p-6">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-4">
            Important Information
          </h2>
          <ul className="space-y-2 text-slate-700 dark:text-slate-200">
            <li className="flex items-start">
              <FiInfo className="w-5 h-5 mr-2 text-emerald-400 flex-shrink-0 mt-0.5" />
              <span>Double-booking prevention ensures your appointment time is reserved exclusively for you</span>
            </li>
            <li className="flex items-start">
              <FiInfo className="w-5 h-5 mr-2 text-emerald-400 flex-shrink-0 mt-0.5" />
              <span>You will receive a confirmation once the provider accepts your appointment</span>
            </li>
            <li className="flex items-start">
              <FiInfo className="w-5 h-5 mr-2 text-emerald-400 flex-shrink-0 mt-0.5" />
              <span>Cancel pending appointments anytime from your dashboard</span>
            </li>
          </ul>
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

export default ServiceDetails;
