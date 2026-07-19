import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { servicesService } from '../services/servicesService';
import { appointmentsService } from '../services/appointmentsService';
import { paymentService } from '../services/paymentService';
import { formatCurrency } from '../utils/formatCurrency';
import { loadRazorpay } from '../utils/loadRazorpay';
import Toast from '../components/Toast';
import './CustomerDashboard.css';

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

const CustomerDashboard = () => {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [toast, setToast] = useState(null);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [razorpayLoading, setRazorpayLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const [bookingData, setBookingData] = useState({
    serviceId: '',
    date: '',
    timeSlot: '',
    notes: ''
  });

  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      const response = await servicesService.getAllServices();
      setServices(response.services || []);
    } catch (err) {
      console.error('Error fetching services:', err);
      setError(err.response?.data?.message || 'Failed to load services');
      setServices([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const filterServices = useCallback(() => {
    let filtered = services;

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(service => service.category === selectedCategory);
    }

    if (searchTerm) {
      filtered = filtered.filter(service =>
        service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.providerId?.businessName?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredServices(filtered);
  }, [services, searchTerm, selectedCategory]);

  const handleServiceClick = (service) => {
    setSelectedService(service);
    setBookingData({
      serviceId: service._id,
      date: '',
      timeSlot: '',
      notes: ''
    });
    setPaymentSuccess(false);
    setShowBookingForm(true);
    setAvailableTimeSlots([]);
    setError('');
  };

  const handleDateChange = async (date) => {
    setBookingData(prev => ({ ...prev, date, timeSlot: '' }));

    if (date && selectedService) {
      try {
        const response = await appointmentsService.getAvailableTimeSlots(
          selectedService.providerId._id,
          date
        );
        setAvailableTimeSlots(response.availableSlots || []);
      } catch (err) {
        console.error('Failed to fetch available time slots:', err);
        setAvailableTimeSlots([]);
      }
    }
  };

  const resetBookingState = () => {
    setShowBookingForm(false);
    setSelectedService(null);
    setPaymentSuccess(false);
    setProcessingPayment(false);
    setBookingData({
      serviceId: '',
      date: '',
      timeSlot: '',
      notes: ''
    });
  };

  const closeModal = () => {
    if (processingPayment) return;
    resetBookingState();
    setError('');
    setSuccess('');
  };

  const cancelUnpaidBooking = async (bookingId) => {
    if (!bookingId) return;
    try {
      await appointmentsService.cancelAppointment(bookingId);
    } catch (err) {
      console.error('Failed to cancel unpaid booking:', err);
    }
  };

  const openRazorpayCheckout = (orderData, bookingId) => {
    const options = {
      key: orderData.keyId || process.env.REACT_APP_RAZORPAY_KEY_ID,
      amount: orderData.amount,
      currency: orderData.currency || 'INR',
      name: 'Appointment Scheduler',
      description: selectedService.name,
      order_id: orderData.orderId,
      prefill: {
        name: user?.name || '',
        email: user?.email || '',
      },
      theme: {
        color: '#7c3aed',
      },
      method: {
        netbanking: true,
        card: false,
        upi: false,
        wallet: false,
      },
      config: {
        display: {
          blocks: {
            banks: {
              name: 'Pay via Netbanking',
              instruments: [{ method: 'netbanking' }],
            },
          },
          sequence: ['block.banks'],
          preferences: {
            show_default_blocks: false,
          },
        },
      },
      handler: async (response) => {
        try {
          await paymentService.verifyPayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            bookingId,
          });

          setPaymentSuccess(true);
          setSuccess('Payment successful — booking confirmed!');
          setToast({
            message: 'Payment successful — booking confirmed!',
            type: 'success',
            autoClose: 3500,
          });

          setTimeout(() => {
            resetBookingState();
            setSuccess('');
          }, 1800);
        } catch (verifyErr) {
          const verifyMessage = verifyErr.response?.data?.message || 'Payment verification failed. Please contact support.';
          setError(verifyMessage);
          setToast({ message: verifyMessage, type: 'error', autoClose: 4000 });
        } finally {
          setProcessingPayment(false);
        }
      },
      modal: {
        ondismiss: async () => {
          setProcessingPayment(false);
          setError('Payment cancelled. Your booking was not confirmed.');
          await cancelUnpaidBooking(bookingId);
        },
      },
    };

    const razorpay = new window.Razorpay(options);
    razorpay.on('payment.failed', async () => {
      setProcessingPayment(false);
      setError('Payment failed. Please try again.');
      await cancelUnpaidBooking(bookingId);
    });
    razorpay.open();
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (!bookingData.date || !bookingData.timeSlot) {
        throw new Error('Please select both date and time slot');
      }

      if (razorpayLoading) {
        throw new Error('Payment gateway is still loading. Please wait a moment.');
      }

      if (!window.Razorpay) {
        await loadRazorpay();
      }

      setProcessingPayment(true);

      const formattedDate = new Date(bookingData.date).toISOString().split('T')[0];

      const orderData = await paymentService.createOrder(selectedService.price, {
        serviceId: selectedService._id,
        date: formattedDate,
        timeSlot: bookingData.timeSlot,
        notes: bookingData.notes || '',
      });

      openRazorpayCheckout(orderData, orderData.bookingId);
    } catch (err) {
      setProcessingPayment(false);
      const errorMessage = err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'Failed to start payment. Please try again.';
      setError(errorMessage);
      console.error('Booking error:', err.response?.data || err);
    }
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  useEffect(() => {
    filterServices();
  }, [filterServices]);

  useEffect(() => {
    if (!showBookingForm) return undefined;

    let cancelled = false;
    setRazorpayLoading(true);
    loadRazorpay()
      .then(() => {
        if (!cancelled) setRazorpayLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setRazorpayLoading(false);
          setError('Failed to load payment gateway. Please try again.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [showBookingForm]);

  const bookingModal = showBookingForm && selectedService ? (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="booking-modal-title">
      <div className="modal">
        <div className="modal-header">
          <h2 id="booking-modal-title">Book Appointment</h2>
          <button
            type="button"
            className="close-btn"
            onClick={closeModal}
            disabled={processingPayment}
            aria-label="Close booking modal"
          >
            ×
          </button>
        </div>

        <div className="service-summary">
          <h3>{selectedService.name}</h3>
          <p>{selectedService.providerId?.businessName || selectedService.providerId?.name}</p>
          <p className="price-duration">
            {formatCurrency(selectedService.price)} • {selectedService.duration} minutes
          </p>
        </div>

        {paymentSuccess ? (
          <div className="payment-success-state">
            <div className="payment-checkmark" aria-hidden="true">
              <svg viewBox="0 0 52 52">
                <circle className="payment-checkmark-circle" cx="26" cy="26" r="25" fill="none" />
                <path className="payment-checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
              </svg>
            </div>
            <p>Payment successful — booking confirmed!</p>
          </div>
        ) : (
          <form onSubmit={handleBookingSubmit} className="booking-form">
            <div className="modal-body">
              {error && <div className="modal-alert modal-alert-error">{error}</div>}
              {razorpayLoading && (
                <div className="modal-alert modal-alert-info">Loading secure payment gateway…</div>
              )}

              <div className="form-group">
                <label htmlFor="booking-date">Select Date *</label>
                <input
                  id="booking-date"
                  type="date"
                  value={bookingData.date}
                  onChange={(e) => handleDateChange(e.target.value)}
                  min={getMinDate()}
                  required
                  disabled={processingPayment}
                />
              </div>

              <div className="form-group">
                <label htmlFor="booking-time">Select Time Slot *</label>
                <select
                  id="booking-time"
                  value={bookingData.timeSlot}
                  onChange={(e) => setBookingData(prev => ({ ...prev, timeSlot: e.target.value }))}
                  required
                  disabled={!bookingData.date || processingPayment}
                >
                  <option value="">Choose a time slot</option>
                  {availableTimeSlots.length === 0 && bookingData.date ? (
                    <option disabled>No available slots</option>
                  ) : (
                    availableTimeSlots.map(slot => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))
                  )}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="booking-notes">Additional Notes (optional)</label>
                <textarea
                  id="booking-notes"
                  value={bookingData.notes}
                  onChange={(e) => setBookingData(prev => ({ ...prev, notes: e.target.value }))}
                  rows="3"
                  placeholder="Any special requests or information..."
                  disabled={processingPayment}
                />
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={processingPayment || razorpayLoading}
              >
                {processingPayment ? (
                  <span className="btn-loading">
                    <span className="spinner" aria-hidden="true" />
                    Processing…
                  </span>
                ) : (
                  `Confirm Booking — ${formatCurrency(selectedService.price)}`
                )}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={closeModal}
                disabled={processingPayment}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  ) : null;

  return (
    <div className="customer-dashboard">
      <div className="dashboard-header">
        <h1>Welcome, {user?.name}!</h1>
        <p>Browse services and create your next booking</p>
      </div>

      {error && !showBookingForm && <div className="alert alert-error">{error}</div>}
      {success && !showBookingForm && <div className="alert alert-success">{success}</div>}

      <div className="filters-section">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search services, providers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="category-filter">
          <label htmlFor="category-select">Category:</label>
          <select
            id="category-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="category-select"
          >
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="main-content">
        <div className="services-section">
          <h2>Available Services</h2>
          {loading ? (
            <div className="loading">Loading services...</div>
          ) : filteredServices.length === 0 ? (
            <div className="no-services">
              <h3>No services found</h3>
              <p>Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="services-grid">
              {filteredServices.map(service => (
                <div key={service._id} className="service-card">
                  {service.image && (
                    <div className="service-image">
                      <img src={service.image} alt={service.name} />
                    </div>
                  )}

                  <div className="service-content">
                    <div className="service-header">
                      <h3>{service.name}</h3>
                      <span className="category-badge">{service.category}</span>
                    </div>

                    <div className="provider-info">
                      <strong>{service.providerId?.businessName || service.providerId?.name}</strong>
                      {service.providerId?.address?.city && (
                        <span className="location">{service.providerId.address.city}</span>
                      )}
                    </div>

                    <div className="service-details">
                      <span className="price">{formatCurrency(service.price)}</span>
                      <span className="duration">{service.duration} min</span>
                    </div>

                    <button
                      className="btn btn-primary book-btn"
                      onClick={() => handleServiceClick(service)}
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {bookingModal && createPortal(bookingModal, document.body)}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          duration={toast.autoClose || 3000}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default CustomerDashboard;
