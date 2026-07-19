import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { servicesService } from '../services/servicesService';
import { formatCurrency } from '../utils/formatCurrency';
import './ProviderDashboard.css';

const ProviderDashboard = () => {
  const [services, setServices] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    category: 'Healthcare & Wellness',
    description: '',
    price: '',
    duration: '30',
    image: '',
    availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    availableTimeSlots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00']
  });

  const categories = [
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

  const daysOfWeek = [
    'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
  ];

  const timeSlots = [
    '08:00', '09:00', '10:00', '11:00', '12:00',
    '13:00', '14:00', '15:00', '16:00', '17:00',
    '18:00', '19:00', '20:00'
  ];

  useEffect(() => {
    fetchServices();
  }, []);

  useEffect(() => {
    if (!showAddForm) {
      return undefined;
    }

    const originalOverflow = document.body.style.overflow;
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        resetForm();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleEscape);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [showAddForm]);

  const fetchServices = async () => {
    try {
      const response = await servicesService.getProviderServices();
      setServices(response.services || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch services');
    } finally {
      setLoading(false);
    }
  };

  const getApiErrorMessage = (err, fallback) => {
    const data = err.response?.data;
    if (data?.errors?.length) {
      return data.errors.map((e) => e.msg).join(', ');
    }
    return data?.message || fallback;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.availableDays.length === 0) {
      setError('Please select at least one available day.');
      return;
    }

    if (formData.availableTimeSlots.length === 0) {
      setError('Please select at least one time slot.');
      return;
    }

    const payload = {
      ...formData,
      price: Number(formData.price),
      duration: Number(formData.duration),
      image: formData.image?.trim() || undefined,
    };

    try {
      if (editingService) {
        await servicesService.updateService(editingService._id, payload);
        setSuccess('Service updated successfully');
      } else {
        await servicesService.createService(payload);
        setSuccess('Service created successfully');
      }

      resetForm();
      fetchServices();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save service'));
    }
  };

  const handleEdit = (service) => {
    setEditingService(service);
    setFormData({
      name: service.name,
      category: service.category,
      description: service.description,
      price: service.price,
      duration: service.duration || '30',
      image: service.image || '',
      availableDays: service.availableDays,
      availableTimeSlots: service.availableTimeSlots
    });
    setShowAddForm(true);
  };

  const handleDelete = async (serviceId) => {
    if (!window.confirm('Are you sure you want to delete this service?')) return;
    
    try {
      await servicesService.deleteService(serviceId);
      setSuccess('Service deleted successfully');
      fetchServices();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete service');
    }
  };

  const toggleServiceStatus = async (serviceId) => {
    try {
      await servicesService.toggleServiceStatus(serviceId);
      setSuccess('Service status updated');
      fetchServices();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update service status');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: 'Healthcare & Wellness',
      description: '',
      price: '',
      duration: '30',
      image: '',
      availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      availableTimeSlots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00']
    });
    setEditingService(null);
    setShowAddForm(false);
    setError('');
    setSuccess('');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDayToggle = (day) => {
    setFormData(prev => ({
      ...prev,
      availableDays: prev.availableDays.includes(day)
        ? prev.availableDays.filter(d => d !== day)
        : [...prev.availableDays, day]
    }));
  };

  const handleTimeSlotToggle = (slot) => {
    setFormData(prev => ({
      ...prev,
      availableTimeSlots: prev.availableTimeSlots.includes(slot)
        ? prev.availableTimeSlots.filter(s => s !== slot)
        : [...prev.availableTimeSlots, slot]
    }));
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="provider-dashboard">
      <div className="dashboard-header">
        <h1>Provider Dashboard</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            setError('');
            setSuccess('');
            setShowAddForm(true);
          }}
        >
          Add New Service
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {showAddForm && createPortal(
        <div className="modal-overlay" onClick={resetForm} role="presentation">
          <div
            className="modal service-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header service-modal-header">
              <h2 id="service-modal-title">{editingService ? 'Edit Service' : 'Add Service'}</h2>
              <button className="close-btn" onClick={resetForm} aria-label="Close modal">×</button>
            </div>
            <form onSubmit={handleSubmit} className="service-form" id="service-modal-form">
              <div className="service-modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-group">
                  <label>Service Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

              <div className="form-group">
                <label>Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="3"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Price (₹)</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    placeholder="e.g. 500"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Duration (minutes)</label>
                  <input
                    type="number"
                    name="duration"
                    value={formData.duration}
                    onChange={handleInputChange}
                    min="15"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Image URL (optional)</label>
                <input
                  type="url"
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>Available Days <span className="required">*</span></label>
                <p className="field-hint">Select at least one day when this service is available.</p>
                <div className="checkbox-group checkbox-group-days">
                  {daysOfWeek.map(day => (
                    <label key={day} className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={formData.availableDays.includes(day)}
                        onChange={() => handleDayToggle(day)}
                      />
                      {day}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Available Time Slots <span className="required">*</span></label>
                <div className="checkbox-group">
                  {timeSlots.map(slot => (
                    <label key={slot} className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={formData.availableTimeSlots.includes(slot)}
                        onChange={() => handleTimeSlotToggle(slot)}
                      />
                      {slot}
                    </label>
                  ))}
                </div>
              </div>
              </div>

              <div className="form-actions service-modal-footer">
                <button type="button" className="btn btn-secondary" onClick={resetForm}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingService ? 'Update Service' : 'Create Service'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      <div className="services-list">
        <h2>My Services</h2>
        {services.length === 0 ? (
          <p className="no-services">You haven't added any services yet.</p>
        ) : (
          <div className="services-grid">
            {services.map(service => (
              <div key={service._id} className={`service-card ${!service.isActive ? 'inactive' : ''}`}>
                <div className="service-header">
                  <h3>{service.name}</h3>
                  <span className={`status-badge ${service.isActive ? 'active' : 'inactive'}`}>
                    {service.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="service-category">{service.category}</p>
                <p className="service-description">{service.description}</p>
                <div className="service-details">
                  <span className="price">{formatCurrency(service.price)}</span>
                  <span className="duration">{service.duration} min</span>
                </div>
                <div className="service-availability">
                  <p><strong>Days:</strong> {service.availableDays.join(', ')}</p>
                  <p><strong>Time Slots:</strong> {service.availableTimeSlots.join(', ')}</p>
                </div>
                <div className="service-actions">
                  <button
                    className="btn btn-sm btn-secondary"
                    onClick={() => handleEdit(service)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-sm btn-warning"
                    onClick={() => toggleServiceStatus(service._id)}
                  >
                    {service.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(service._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProviderDashboard;
