import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSidebar } from '../../context/SidebarContext';
import ProfileDropdown from './ProfileDropdown';
import './Navbar.css';

function Navbar() {
  const { user } = useAuth();
  const { toggleSidebar } = useSidebar();

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          {user?.role === 'ADMIN' && (
            <button 
              onClick={toggleSidebar} 
              className="hamburger-menu"
              aria-label="Toggle menu"
              title="Toggle menu"
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          )}
          <Link to="/" className="navbar-brand">
            Legal Aid System
          </Link>
          
          <div className="navbar-links">
            {!user ? (
              <>
                <Link to="/">Search Lawyers</Link>
                <Link to="/login">Login</Link>
              </>
            ) : (
              <>
                {user.role === 'ADMIN' && <ProfileDropdown />}
                {user.role !== 'ADMIN' && (
                  <span className="navbar-user">Welcome, {user.username}</span>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

