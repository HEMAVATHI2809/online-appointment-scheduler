import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { FiArrowLeft, FiCalendar, FiCheckCircle, FiClock, FiUser } from 'react-icons/fi';

const BookAppointment = () => {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [service, setService] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [toast, setToast] = useState(null);
  const [successAnim, setSuccessAnim] = useState(false);

  useEffect(() => {
    const fetchService = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/services/${serviceId}`);
        // Backend returns { service }
        setService(response.data.service);
      } catch (error) {
        console.error('Error fetching service:', error);
        setToast({ message: 'Service not found', type: 'error' });
        setTimeout(() => navigate('/customer-dashboard'), 2000);
      } finally {
        setLoading(false);
      }
    };

    if (serviceId) {
      fetchService();
    }
  }, [serviceId, navigate]);

  const getAvailableDates = () => {
    if (!service) return [];
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const dates = [];
    const maxDate = new Date(today);
    maxDate.setDate(maxDate.getDate() + 30); // Next 30 days

    for (let d = new Date(today); d <= maxDate; d.setDate(d.getDate() + 1)) {
      const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
      if (service.availableDays.includes(dayName)) {
        dates.push(new Date(d));
      }
    }
    
    return dates;
  };

  const getAvailableTimeSlots = () => {
    if (!service || !selectedDate) return [];
    return service.availableTimeSlots;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedDate || !selectedTimeSlot) {
      setToast({ message: 'Please select both date and time slot', type: 'error' });
      return;
    }

    setBooking(true);

    try {
      await api.post('/appointments', {
        serviceId: serviceId,
        date: selectedDate,
        timeSlot: selectedTimeSlot
      });

      setToast({ message: 'Appointment booked successfully!', type: 'success' });
      setSuccessAnim(true);
      setTimeout(() => {
        navigate('/customer-dashboard');
      }, 1500);
    } catch (error) {
      console.error('Error booking appointment:', error);
      setToast({
        message: error.response?.data?.message || 'Failed to book appointment',    
        type: 'error'
      });
    } finally {
      setBooking(false);
    }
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
          <div className="mt-2 text-sm text-slate-600 dark:text-slate-300">Please go back and try again.</div>
          <button className="mt-5 btn-gradient" onClick={() => navigate('/customer-dashboard')}>
            Back to dashboard
          </button>
        </div>
      </div>
    );
  }

  const availableDates = getAvailableDates();
  const availableTimeSlots = getAvailableTimeSlots();

  return (
    <div className="min-h-screen">
      <div className="absolute inset-x-0 top-0 h-72 bg-gradient-to-br from-primary-600 via-indigo-600 to-fuchsia-600 opacity-15 dark:opacity-25 pointer-events-none" />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="mb-6 inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/70 dark:bg-white/5 px-4 py-2.5 backdrop-blur hover:bg-white/80 dark:hover:bg-white/10 transition-colors text-slate-800 dark:text-slate-100"
            aria-label="Go back"
          >
            <FiArrowLeft className="h-4 w-4" />
            Back
          </button>
          
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            Book Appointment
          </h1>
          <p className="text-slate-600 dark:text-slate-300 mt-2">
            {service.name} with {service.providerId?.businessName || service.providerId?.name}
          </p>
        </div>

        {/* Stepper */}
        <div className="mb-8 grid grid-cols-3 gap-3">
          {[
            { title: 'Select date', done: !!selectedDate, icon: FiCalendar },
            { title: 'Select time', done: !!selectedTimeSlot, icon: FiClock },
            { title: 'Confirm', done: !!selectedDate && !!selectedTimeSlot, icon: FiCheckCircle },
          ].map((s) => {
            const Ico = s.icon;
            return (
              <div
                key={s.title}
                className={[
                  'rounded-2xl border backdrop-blur p-4 flex items-center gap-3',
                  s.done
                    ? 'border-emerald-400/40 bg-emerald-500/10'
                    : 'border-white/20 bg-white/70 dark:bg-white/5 dark:border-white/10',
                ].join(' ')}
              >
                <div
                  className={[
                    'h-10 w-10 rounded-2xl flex items-center justify-center',
                    s.done ? 'bg-emerald-500 text-white' : 'bg-white/60 dark:bg-white/10 border border-white/20 dark:border-white/10',
                  ].join(' ')}
                >
                  <Ico className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">{s.title}</div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">{s.done ? 'Done' : 'Pending'}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Service Summary */}
          <div className="lg:col-span-1">
            <div className="card-glass p-6">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-4">
                Service Details
              </h2>
              
              <div className="space-y-4">
                <div>
                  <h3 className="font-extrabold text-slate-900 dark:text-white">
                    {service.name}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {service.category}
                  </p>
                </div>
                
                <div>
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <FiUser className="h-4 w-4" />
                    Provider
                  </p>
                  <p className="text-slate-900 dark:text-white">
                    {service.providerId?.businessName || service.providerId?.name}
                  </p>
                </div>
                
                <div>
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Available Days
                  </p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {service.availableDays.map((day, index) => (
                      <span
                        key={index}
                        className="badge bg-white/55 dark:bg-white/10 text-slate-800 dark:text-slate-100 border border-white/20"
                      >
                        {day}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="card-glass p-6">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-6">
                Select Date & Time
              </h2>

              {/* Date Selection */}
              <div className="mb-6">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <FiCalendar className="h-4 w-4" />
                    Select Date
                  </label>
                  <span className="text-xs text-slate-500 dark:text-slate-300">Next 30 days</span>
                </div>
                
                {availableDates.length === 0 ? (
                  <p className="text-slate-600 dark:text-slate-300">
                    No available dates in the next 30 days.
                  </p>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                    {availableDates.map((date) => (
                      <motion.button
                        key={date.toISOString()}
                        type="button"
                        onClick={() => {
                          setSelectedDate(date.toISOString().split('T')[0]);
                          setSelectedTimeSlot(''); // Reset time slot when date changes
                        }}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        className={`p-3 text-center rounded-2xl border transition-colors backdrop-blur ${
                          selectedDate === date.toISOString().split('T')[0]
                            ? 'border-primary-400/60 bg-primary-500/10 text-primary-700 dark:text-primary-200 ring-4 ring-primary-500/10'
                            : 'border-white/20 bg-white/55 dark:bg-white/5 hover:bg-white/70 dark:hover:bg-white/10 text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        <div className="text-xs font-medium">
                          {date.toLocaleDateString('en-US', { weekday: 'short' })}
                        </div>
                        <div className="text-sm font-semibold">
                          {date.getDate()}
                        </div>
                        <div className="text-xs">
                          {date.toLocaleDateString('en-US', { month: 'short' })}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>

              {/* Time Slot Selection */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                  <FiClock className="h-4 w-4" />
                  Select Time Slot
                </label>
                
                {!selectedDate ? (
                  <p className="text-slate-600 dark:text-slate-300">
                    Please select a date first.
                  </p>
                ) : availableTimeSlots.length === 0 ? (
                  <p className="text-slate-600 dark:text-slate-300">
                    No available time slots for the selected date.
                  </p>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {availableTimeSlots.map((slot) => (
                      <motion.button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedTimeSlot(slot)}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        className={`p-3 text-center rounded-2xl border transition-colors backdrop-blur ${
                          selectedTimeSlot === slot
                            ? 'border-primary-400/60 bg-primary-500/10 text-primary-700 dark:text-primary-200 ring-4 ring-primary-500/10'
                            : 'border-white/20 bg-white/55 dark:bg-white/5 hover:bg-white/70 dark:hover:bg-white/10 text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {slot}
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>

              {/* Booking Summary */}
              <AnimatePresence>
                {selectedDate && selectedTimeSlot && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="mb-6 rounded-2xl border border-white/20 bg-white/55 dark:bg-white/5 p-5 backdrop-blur"
                  >
                    <h3 className="font-extrabold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                      <FiCheckCircle className="h-4 w-4 text-emerald-500" />
                      Booking Summary
                    </h3>
                    <div className="space-y-1 text-sm text-slate-700 dark:text-slate-200">
                      <p><span className="text-slate-500 dark:text-slate-300">Service:</span> {service.name}</p>
                      <p><span className="text-slate-500 dark:text-slate-300">Provider:</span> {service.providerId?.businessName || service.providerId?.name}</p>
                      <p><span className="text-slate-500 dark:text-slate-300">Date:</span> {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                      <p><span className="text-slate-500 dark:text-slate-300">Time:</span> {selectedTimeSlot}</p>
                      <p><span className="text-slate-500 dark:text-slate-300">Customer:</span> {user?.name}</p>
                      <p><span className="text-slate-500 dark:text-slate-300">Email:</span> {user?.email}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit Button */}
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="flex-1 rounded-xl px-4 py-3 font-semibold border border-white/20 bg-white/60 hover:bg-white/80 dark:bg-white/10 dark:hover:bg-white/15 backdrop-blur transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!selectedDate || !selectedTimeSlot || booking}
                  className="flex-1 btn-gradient disabled:opacity-50 disabled:cursor-not-allowed"
                  onMouseMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
                    e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
                  }}
                >
                  {booking ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white mr-2"></div>
                      Booking...
                    </div>
                  ) : (
                    'Confirm Booking'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {successAnim && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 grid place-items-center bg-black/30 backdrop-blur-sm"
            aria-hidden="true"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 10 }}
              transition={{ duration: 0.25, ease: [0.2, 1, 0.2, 1] }}
              className="card-glass p-8 text-center w-[min(420px,calc(100vw-2rem))]"
            >
              <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-500 text-white shadow-soft flex items-center justify-center">
                <FiCheckCircle className="h-7 w-7" />
              </div>
              <div className="mt-4 text-lg font-extrabold text-slate-900 dark:text-white">Booked!</div>
              <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">Redirecting to your dashboard…</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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

export default BookAppointment;
