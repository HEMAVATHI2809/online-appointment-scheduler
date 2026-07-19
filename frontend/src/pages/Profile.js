import React, { useMemo, useState } from 'react';
import { FiEdit2, FiSave, FiX, FiUpload } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import './Profile.css';

const phoneRegex = /^[\d\s\-+()]{7,20}$/;

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  const initialData = useMemo(() => ({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    profileImage: user?.profileImage || '',
    role: user?.role || '',
    description: user?.description || '',
    address: user?.address || '',
  }), [user]);

  const [formData, setFormData] = useState(initialData);

  React.useEffect(() => {
    setFormData(initialData);
  }, [initialData]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const onImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, profileImage: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    if (!formData.name.trim() || !formData.email.trim()) {
      return 'Name and email are required.';
    }
    if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      return 'Please enter a valid email address.';
    }
    if (formData.phone && !phoneRegex.test(formData.phone)) {
      return 'Please enter a valid phone number.';
    }
    return '';
  };

  const handleSave = async () => {
    const validationMessage = validate();
    if (validationMessage) {
      setError(validationMessage);
      setSuccess('');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        profileImage: formData.profileImage.trim(),
        address: formData.address.trim(),
      };

      if (user?.role === 'provider') {
        payload.description = formData.description.trim();
      }

      const response = await authService.updateMe(payload);
      updateProfile(response.user);
      setFormData({
        ...formData,
        role: response.user.role,
        description: response.user.description || '',
      });
      setSuccess('Profile updated successfully.');
      setIsEditing(false);
    } catch (err) {
      const message = err.response?.data?.errors?.map((e) => e.msg).join(', ')
        || err.response?.data?.message
        || 'Failed to update profile.';
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(initialData);
    setError('');
    setSuccess('');
    setIsEditing(false);
  };

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-card-header">
          <div>
            <h1>Profile Management</h1>
            <p>View and update your account details.</p>
          </div>
          {!isEditing ? (
            <button className="btn btn-primary" onClick={() => setIsEditing(true)}>
              <FiEdit2 /> Edit
            </button>
          ) : (
            <div className="profile-actions-inline">
              <button className="btn btn-secondary" onClick={handleCancel}>
                <FiX /> Cancel
              </button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                <FiSave /> {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          )}
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="profile-grid">
          <div className="profile-image-panel">
            <div className="profile-image-wrap">
              {formData.profileImage ? (
                <img src={formData.profileImage} alt="Profile" className="profile-image" />
              ) : (
                <div className="profile-image-placeholder">{formData.name?.[0]?.toUpperCase() || 'U'}</div>
              )}
            </div>
            {isEditing && (
              <>
                <label className="btn btn-secondary profile-upload-btn">
                  <FiUpload /> Upload
                  <input type="file" accept="image/*" onChange={onImageUpload} hidden />
                </label>
                <input
                  type="url"
                  name="profileImage"
                  value={formData.profileImage}
                  onChange={onChange}
                  placeholder="Or paste profile image URL"
                  className="profile-input"
                />
              </>
            )}
          </div>

          <div className="profile-form-grid">
            <div className="form-group">
              <label>Name *</label>
              <input className="profile-input" name="name" value={formData.name} onChange={onChange} disabled={!isEditing} />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input className="profile-input" type="email" name="email" value={formData.email} onChange={onChange} disabled={!isEditing} />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input className="profile-input" name="phone" value={formData.phone} onChange={onChange} disabled={!isEditing} />
            </div>
            <div className="form-group">
              <label>Role</label>
              <input className="profile-input" value={formData.role} readOnly />
            </div>
            <div className="form-group">
              <label>Address</label>
              <input className="profile-input" name="address" value={formData.address} onChange={onChange} disabled={!isEditing} />
            </div>
            {formData.role === 'provider' && (
              <div className="form-group profile-full-width">
                <label>Bio / Description</label>
                <textarea className="profile-input" rows="4" name="description" value={formData.description} onChange={onChange} disabled={!isEditing} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
