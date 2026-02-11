import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-toastify';
import './AdminProfile.css';

function AdminProfile() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    fullname: user?.fullname || '',
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      // Try router endpoint first, then fallback to direct PHP file
      let response;
      const payload = {
        email: profileData.email,
        fullname: profileData.fullname,
      };

      try {
        response = await api.post('/admin/profile', payload);
      } catch (routerError) {
        console.log('Router endpoint failed, trying direct PHP file...');
        response = await api.post('/admin/profile.php', payload);
      }

      if (response.data.success) {
        toast.success(response.data.message || 'Profile updated successfully');
        setIsEditing(false);
      } else {
        toast.error(response.data.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      console.error('Error response:', error.response?.data);
      toast.error(error.response?.data?.message || 'Error saving profile. Please check the backend API.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-profile">
      <div className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar-large">👤</div>
          <div className="profile-info">
            <h2>{user?.username}</h2>
            <p className="profile-role">Administrator</p>
          </div>
        </div>

        <div className="profile-content">
          <h3>Profile Information</h3>
          
          {!isEditing ? (
            <div className="profile-details">
              <div className="detail-item">
                <label>Username</label>
                <p>{profileData.username}</p>
              </div>
              <div className="detail-item">
                <label>Email</label>
                <p>{profileData.email || 'Not provided'}</p>
              </div>
              <div className="detail-item">
                <label>Full Name</label>
                <p>{profileData.fullname || 'Not provided'}</p>
              </div>
              <button className="btn btn-primary" onClick={() => setIsEditing(true)}>
                Edit Profile
              </button>
            </div>
          ) : (
            <div className="profile-form">
              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  name="username"
                  value={profileData.username}
                  onChange={handleInputChange}
                  disabled
                />
                <small>Cannot be changed</small>
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={profileData.email}
                  onChange={handleInputChange}
                  placeholder="Enter your email"
                  disabled={loading}
                />
              </div>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="fullname"
                  value={profileData.fullname}
                  onChange={handleInputChange}
                  placeholder="Enter your full name"
                  disabled={loading}
                />
              </div>
              <div className="form-actions">
                <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button className="btn btn-secondary" onClick={() => setIsEditing(false)} disabled={loading}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="profile-footer">
          <p className="last-login">Last login: Today at 3:45 PM</p>
        </div>
      </div>
    </div>
  );
}

export default AdminProfile;
