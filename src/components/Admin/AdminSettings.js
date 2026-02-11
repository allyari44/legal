import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import './AdminSettings.css';

function AdminSettings() {
  const { user } = useAuth();
  const [settings, setSettings] = useState({
    emailNotifications: true,
    twoFactorAuth: false,
    loginAlerts: true,
    profileVisibility: 'private',
    theme: 'light',
  });
  const [loading, setLoading] = useState(false);

  const handleToggle = (setting) => {
    setSettings(prev => ({
      ...prev,
      [setting]: !prev[setting]
    }));
  };

  const handleSelectChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      // Settings are stored locally for now
      // TODO: Add API endpoint for persistent settings storage
      toast.success('Settings saved successfully');
      console.log('Settings:', settings);
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Error saving settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-settings">
      <div className="settings-card">
        <h2>Account Settings</h2>
        <p className="subtitle">Manage your account preferences and security settings</p>

        <div className="settings-sections">
          {/* Notifications Section */}
          <div className="settings-section">
            <div className="section-header">
              <h3>🔔 Notifications</h3>
            </div>
            <div className="settings-item">
              <div className="setting-content">
                <label className="setting-label">Email Notifications</label>
                <p className="setting-description">Receive notifications about system updates and activities</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.emailNotifications}
                  onChange={() => handleToggle('emailNotifications')}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>

            <div className="settings-item">
              <div className="setting-content">
                <label className="setting-label">Login Alerts</label>
                <p className="setting-description">Get notified when your account is accessed</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.loginAlerts}
                  onChange={() => handleToggle('loginAlerts')}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>

          {/* Security Section */}
          <div className="settings-section">
            <div className="section-header">
              <h3>🔐 Security</h3>
            </div>
            <div className="settings-item">
              <div className="setting-content">
                <label className="setting-label">Two-Factor Authentication</label>
                <p className="setting-description">Add an extra layer of security to your account</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.twoFactorAuth}
                  onChange={() => handleToggle('twoFactorAuth')}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>

          {/* Privacy Section */}
          <div className="settings-section">
            <div className="section-header">
              <h3>👥 Privacy</h3>
            </div>
            <div className="settings-item">
              <div className="setting-content">
                <label className="setting-label">Profile Visibility</label>
                <p className="setting-description">Control who can see your profile</p>
              </div>
              <select 
                name="profileVisibility"
                value={settings.profileVisibility}
                onChange={handleSelectChange}
                className="settings-select"
              >
                <option value="private">Private</option>
                <option value="staff">Staff Only</option>
                <option value="public">Public</option>
              </select>
            </div>
          </div>

          {/* Appearance Section */}
          <div className="settings-section">
            <div className="section-header">
              <h3>🎨 Appearance</h3>
            </div>
            <div className="settings-item">
              <div className="setting-content">
                <label className="setting-label">Theme</label>
                <p className="setting-description">Choose your preferred interface theme</p>
              </div>
              <select 
                name="theme"
                value={settings.theme}
                onChange={handleSelectChange}
                className="settings-select"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="auto">Auto (System)</option>
              </select>
            </div>
          </div>

          {/* General Section */}
          <div className="settings-section">
            <div className="section-header">
              <h3>ℹ️ General</h3>
            </div>
            <div className="settings-item">
              <div className="setting-content">
                <label className="setting-label">Account Information</label>
                <div className="account-info">
                  <p><strong>Username:</strong> {user?.username}</p>
                  <p><strong>Role:</strong> Administrator</p>
                  <p><strong>Account Created:</strong> January 15, 2024</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="settings-footer">
          <button 
            className="btn btn-primary"
            onClick={handleSave}
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save Settings'}
          </button>
          <button className="btn btn-secondary">
            Reset to Defaults
          </button>
        </div>
      </div>

      <div className="danger-zone">
        <h3>⚠️ Danger Zone</h3>
        <div className="danger-item">
          <div className="danger-content">
            <h4>Delete Account</h4>
            <p>Permanently delete your account and all associated data. This action cannot be undone.</p>
          </div>
          <button className="btn btn-danger">
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminSettings;
