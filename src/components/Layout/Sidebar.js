import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSidebar } from '../../context/SidebarContext';
import './Sidebar.css';

function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { isOpen, closeSidebar } = useSidebar();

  const handleLogout = () => {
    logout();
    closeSidebar();
    navigate('/');
  };

  if (!user || user.role !== 'ADMIN') {
    return null;
  }

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={closeSidebar}></div>}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <nav className="sidebar-nav">
          <ul className="sidebar-menu">
            <li className="menu-section-title">Main</li>
            <li>
              <Link to="/admin/dashboard" className="sidebar-link" onClick={closeSidebar}>
                <span className="sidebar-icon">📊</span>
                <span className="sidebar-text">Dashboard</span>
              </Link>
            </li>
            
            <li className="menu-section-title">Management</li>
            <li>
              <Link to="/admin/lawyers" className="sidebar-link" onClick={closeSidebar}>
                <span className="sidebar-icon">⚖️</span>
                <span className="sidebar-text">Lawyer Management</span>
              </Link>
            </li>
            <li>
              <Link to="/lawyers/new" className="sidebar-link" onClick={closeSidebar}>
                <span className="sidebar-icon">➕</span>
                <span className="sidebar-text">Add New Lawyer</span>
              </Link>
            </li>
            <li>
              <Link to="/admin/staff" className="sidebar-link" onClick={closeSidebar}>
                <span className="sidebar-icon">👔</span>
                <span className="sidebar-text">Staff Management</span>
              </Link>
            </li>
            
            <li className="menu-section-title">Reports</li>
            <li>
              <Link to="/admin/reports" className="sidebar-link" onClick={closeSidebar}>
                <span className="sidebar-icon">📈</span>
                <span className="sidebar-text">Reports & Export</span>
              </Link>
            </li>
            
            <li className="menu-section-title">Account</li>
            <li>
              <Link to="/admin/profile" className="sidebar-link" onClick={closeSidebar}>
                <span className="sidebar-icon">👤</span>
                <span className="sidebar-text">Profile</span>
              </Link>
            </li>
            <li>
              <Link to="/admin/change-password" className="sidebar-link" onClick={closeSidebar}>
                <span className="sidebar-icon">🔐</span>
                <span className="sidebar-text">Change Password</span>
              </Link>
            </li>
            <li>
              <Link to="/admin/settings" className="sidebar-link" onClick={closeSidebar}>
                <span className="sidebar-icon">⚙️</span>
                <span className="sidebar-text">Settings</span>
              </Link>
            </li>
            
            <li className="sidebar-divider"></li>
            <li>
              <button onClick={handleLogout} className="sidebar-link sidebar-logout">
                <span className="sidebar-icon">🚪</span>
                <span className="sidebar-text">Logout</span>
              </button>
            </li>
          </ul>
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
