import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-toastify';
import './AdminChangePassword.css';

function AdminChangePassword() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const validateForm = () => {
    if (!formData.currentPassword) {
      toast.error('Current password is required');
      return false;
    }
    if (!formData.newPassword) {
      toast.error('New password is required');
      return false;
    }
    if (formData.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return false;
    }
    if (formData.newPassword !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return false;
    }
    if (formData.newPassword === formData.currentPassword) {
      toast.error('New password must be different from current password');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      // Try router endpoint first, then fallback to direct PHP file
      let response;
      const payload = {
        current_password: formData.currentPassword,
        new_password: formData.newPassword,
      };

      try {
        response = await api.post('/admin/change-password', payload);
      } catch (routerError) {
        console.log('Router endpoint failed, trying direct PHP file...');
        response = await api.post('/admin/change-password.php', payload);
      }

      if (response.data.success) {
        toast.success('Password changed successfully');
        setFormData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
      } else {
        toast.error(response.data.message || 'Failed to change password');
      }
    } catch (error) {
      console.error('Error changing password:', error);
      console.error('Error response:', error.response?.data);
      toast.error(error.response?.data?.message || 'Error changing password. Please check the backend API.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="change-password">
      <div className="password-card">
        <h2>Change Password</h2>
        <p className="subtitle">Update your account password to keep it secure</p>

        <form onSubmit={handleSubmit} className="password-form">
          <div className="form-group">
            <label>Current Password</label>
            <div className="password-input-group">
              <input
                type={showPasswords.current ? 'text' : 'password'}
                name="currentPassword"
                value={formData.currentPassword}
                onChange={handleInputChange}
                placeholder="Enter your current password"
                disabled={loading}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => togglePasswordVisibility('current')}
                title="Toggle password visibility"
              >
                {showPasswords.current ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label>New Password</label>
            <div className="password-input-group">
              <input
                type={showPasswords.new ? 'text' : 'password'}
                name="newPassword"
                value={formData.newPassword}
                onChange={handleInputChange}
                placeholder="Enter your new password"
                disabled={loading}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => togglePasswordVisibility('new')}
                title="Toggle password visibility"
              >
                {showPasswords.new ? '🙈' : '👁️'}
              </button>
            </div>
            <small>At least 6 characters</small>
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <div className="password-input-group">
              <input
                type={showPasswords.confirm ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                placeholder="Confirm your new password"
                disabled={loading}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => togglePasswordVisibility('confirm')}
                title="Toggle password visibility"
              >
                {showPasswords.confirm ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <div className="password-strength">
            <p className="strength-label">Password Requirements:</p>
            <ul>
              <li className={formData.newPassword.length >= 6 ? 'met' : ''}>
                At least 6 characters
              </li>
              <li className={formData.newPassword !== formData.currentPassword && formData.newPassword ? 'met' : ''}>
                Different from current password
              </li>
              <li className={formData.newPassword === formData.confirmPassword && formData.newPassword ? 'met' : ''}>
                Passwords match
              </li>
            </ul>
          </div>

          <div className="form-actions">
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Changing Password...' : 'Change Password'}
            </button>
          </div>
        </form>

        <div className="password-info">
          <p>
            <strong>💡 Tip:</strong> Use a strong password with a mix of uppercase, lowercase, numbers, and special characters for better security.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AdminChangePassword;
