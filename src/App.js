import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Login from './components/Auth/Login';
import LawyerList from './components/Lawyers/LawyerList';
import LawyerDetail from './components/Lawyers/LawyerDetail';
import LawyerForm from './components/Lawyers/LawyerForm';
import PublicSearch from './components/Public/PublicSearch';
import PublicLawyerDetail from './components/Public/PublicLawyerDetail';
import AdminProfile from './components/Admin/AdminProfile';
import AdminChangePassword from './components/Admin/AdminChangePassword';
import AdminSettings from './components/Admin/AdminSettings';
import AdminDashboard from './components/Admin/AdminDashboard';
import LawyerManagement from './components/Admin/LawyerManagement';
import StaffManagement from './components/Admin/StaffManagement';
import AdminReports from './components/Admin/AdminReports';
import Navbar from './components/Layout/Navbar';
import AdminLayout from './components/Layout/AdminLayout';
import ErrorBoundary from './components/ErrorBoundary';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SidebarProvider } from './context/SidebarContext';
import './App.css';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="loading-container"><div className="loading">Loading...</div></div>;
  }
  
  return user ? children : <Navigate to="/login" />;
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="loading-container"><div className="loading">Loading...</div></div>;
  }
  
  return user && user.role === 'ADMIN' ? children : <Navigate to="/" />;
}

function RootRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading-container"><div className="loading">Loading...</div></div>;
  }

  // If admin user is logged in, redirect to dashboard
  if (user && user.role === 'ADMIN') {
    return <Navigate to="/dashboard" />;
  }

  // Otherwise show public search
  return <PublicSearch />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRoute />} />
      <Route path="/lawyer/:id" element={<PublicLawyerDetail />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/dashboard"
        element={
          <AdminRoute>
            <AdminLayout>
              <AdminDashboard />
            </AdminLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/lawyers"
        element={
          <PrivateRoute>
            <AdminLayout>
              <LawyerList />
            </AdminLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/lawyers/new"
        element={
          <AdminRoute>
            <AdminLayout>
              <LawyerForm />
            </AdminLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/lawyers/:id/edit"
        element={
          <AdminRoute>
            <AdminLayout>
              <LawyerForm />
            </AdminLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/lawyers/:id"
        element={
          <PrivateRoute>
            <AdminLayout>
              <LawyerDetail />
            </AdminLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/profile"
        element={
          <AdminRoute>
            <AdminLayout>
              <AdminProfile />
            </AdminLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/change-password"
        element={
          <AdminRoute>
            <AdminLayout>
              <AdminChangePassword />
            </AdminLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/settings"
        element={
          <AdminRoute>
            <AdminLayout>
              <AdminSettings />
            </AdminLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/dashboard"
        element={
          <AdminRoute>
            <AdminLayout>
              <AdminDashboard />
            </AdminLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/lawyers"
        element={
          <AdminRoute>
            <AdminLayout>
              <LawyerManagement />
            </AdminLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/staff"
        element={
          <AdminRoute>
            <AdminLayout>
              <StaffManagement />
            </AdminLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/reports"
        element={
          <AdminRoute>
            <AdminLayout>
              <AdminReports />
            </AdminLayout>
          </AdminRoute>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SidebarProvider>
          <Router>
            <div className="App">
              <Navbar />
              <AppRoutes />
              <ToastContainer position="top-right" autoClose={3000} />
            </div>
          </Router>
        </SidebarProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;

