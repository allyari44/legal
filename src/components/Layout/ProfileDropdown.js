import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './ProfileDropdown.css';

function ProfileDropdown() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const closeDropdown = () => {
    setIsOpen(false);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        closeDropdown();
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleProfileClick = () => {
    navigate('/admin/profile');
    closeDropdown();
  };

  const handlePasswordClick = () => {
    navigate('/admin/change-password');
    closeDropdown();
  };

  const handleSettingsClick = () => {
    navigate('/admin/settings');
    closeDropdown();
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    closeDropdown();
  };

  if (!user || user.role !== 'ADMIN') {
    return null;
  }

  return (
    <div className="profile-dropdown" ref={dropdownRef}>
      <button 
        className="profile-button"
        onClick={toggleDropdown}
        title="Profile Menu"
      >
        <span className="profile-avatar">👤</span>
        <span className="profile-name">{user.username}</span>
        <span className={`profile-arrow ${isOpen ? 'open' : ''}`}>▼</span>
      </button>

      {isOpen && (
        <div className="profile-menu">
          <div className="profile-menu-header">
            <span className="profile-label">{user.username}</span>
            <span className="profile-role">Admin</span>
          </div>
          <div className="profile-menu-divider"></div>
          <button className="profile-menu-item" onClick={handleProfileClick}>
            <span className="menu-icon">👤</span>
            <span>View Profile</span>
          </button>
          <button className="profile-menu-item" onClick={handlePasswordClick}>
            <span className="menu-icon">🔐</span>
            <span>Change Password</span>
          </button>
          <button className="profile-menu-item" onClick={handleSettingsClick}>
            <span className="menu-icon">⚙️</span>
            <span>Settings</span>
          </button>
          <div className="profile-menu-divider"></div>
          <button className="profile-menu-item logout-item" onClick={handleLogout}>
            <span className="menu-icon">🚪</span>
            <span>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default ProfileDropdown;
