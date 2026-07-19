import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { appointmentsService } from '../services/appointmentsService';
import { useAuth } from '../context/AuthContext';
import './MyAppointments.css';

const MyAppointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const isProvider = user?.role === 'provider';

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = isProvider
        ? await appointmentsService.getProviderAppointments()
        : await appointmentsService.getCustomerAppointments();
      setAppointments(response.appointments || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load appointments');
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  }, [isProvider]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const handleCancel = async (appointmentId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) {
      return;
    }

    try {
      await appointmentsService.cancelAppointment(appointmentId);
      setActionMessage('Appointment cancelled successfully');
      fetchAppointments();
    } catch (err) {
      setError(err.message || 'Failed to cancel appointment');
    }
  };

  const statusLabel = (status) => {
    if (status === 'accepted' || status === 'pending') {
      return 'upcoming';
    }
    return status;
  };

  const sortedAppointments = useMemo(
    () =>
      [...appointments].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
    [appointments]
  );

  if (loading) {
    return <div className="appointments-page-loading">Loading appointments...</div>;
  }

  return (
    <div className="my-appointments-page">
      <div className="my-appointments-header">
        <h1>My Appointments</h1>
        <p>
          {isProvider
            ? 'Track bookings scheduled with your services.'
            : 'Manage your upcoming and past service bookings.'}
        </p>
      </div>

      {error && <div className="appointments-alert appointments-alert-error">{error}</div>}
      {actionMessage && (
        <div className="appointments-alert appointments-alert-success">{actionMessage}</div>
      )}

      {sortedAppointments.length === 0 ? (
        <div className="appointments-empty">
          <h3>No appointments found</h3>
          <p>
            {isProvider
              ? 'Once customers book your services, they will appear here.'
              : 'Book a service to see your appointments here.'}
          </p>
          {!isProvider && (
            <Link className="appointments-link-btn" to="/customer-dashboard">
              Browse Services
            </Link>
          )}
        </div>
      ) : (
        <div className="appointments-grid">
          {sortedAppointments.map((appointment) => {
            const canCancel = ['pending', 'accepted'].includes(appointment.status);
            const canReschedule = !isProvider && ['pending', 'accepted'].includes(appointment.status);

            return (
              <article key={appointment._id} className="appointment-item">
                <div className="appointment-item-top">
                  <h3>{appointment.serviceName || appointment.serviceId?.name || 'Service'}</h3>
                  <span className={`appointment-status appointment-status-${appointment.status}`}>
                    {statusLabel(appointment.status)}
                  </span>
                </div>

                <div className="appointment-meta">
                  <p>
                    <strong>Date:</strong> {new Date(appointment.date).toLocaleDateString()}
                  </p>
                  <p>
                    <strong>Time:</strong> {appointment.timeSlot}
                  </p>
                  <p>
                    <strong>{isProvider ? 'Customer' : 'Provider'}:</strong>{' '}
                    {isProvider
                      ? appointment.customerName || appointment.customerId?.name || 'N/A'
                      : appointment.providerName || appointment.providerId?.businessName || appointment.providerId?.name || 'N/A'}
                  </p>
                </div>

                {(canCancel || canReschedule) && (
                  <div className="appointment-actions">
                    {canReschedule && appointment.serviceId?._id && (
                      <Link className="btn btn-secondary" to={`/service/${appointment.serviceId._id}`}>
                        Reschedule
                      </Link>
                    )}
                    {canCancel && (
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => handleCancel(appointment._id)}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyAppointments;
