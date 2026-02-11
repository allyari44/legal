import React from 'react';
import Sidebar from './Sidebar';
import './AdminLayout.css';

function AdminLayout({ children }) {
  return (
    <div className="admin-layout">
      <Sidebar />
      <main className="admin-layout-content">
        {children}
      </main>
    </div>
  );
}

export default AdminLayout;
