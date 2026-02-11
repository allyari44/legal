import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import './AdminDashboard.css';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

function AdminDashboard() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [lawyersByRegion, setLawyersByRegion] = useState([]);
  const [lawyersByStatus, setLawyersByStatus] = useState([]);
  const [areasOfLawCoverage, setAreasOfLawCoverage] = useState([]);
  const [licenseStatus, setLicenseStatus] = useState([]);
  const [verificationStatus, setVerificationStatus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalLawyers: 0,
    activeLicenses: 0,
    inactiveLicenses: 0,
    verifiedProfiles: 0,
    unverifiedProfiles: 0,
    totalStaff: 0,
    lastUpdate: new Date().toLocaleDateString()
  });

  useEffect(() => {
    if (user && user.role === 'ADMIN') {
      fetchAllDashboardData();
    }
  }, [user]);

  const fetchAllDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch lawyers
      const lawyersRes = await api.get('/lawyers/index.php?limit=1000');
      const lawyersData = Array.isArray(lawyersRes.data) ? lawyersRes.data : 
                         (lawyersRes.data.data ? lawyersRes.data.data : []);

      // Process statistics
      processLawyerStats(lawyersData);
      processRegionData(lawyersData);
      processAreasOfLaw(lawyersData);
      processLicenseStatus(lawyersData);
      processVerificationStatus(lawyersData);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const processLawyerStats = (lawyers) => {
    const activeLicenses = lawyers.filter(l => l.license_status === 'ACTIVE').length;
    const inactiveLicenses = lawyers.filter(l => l.license_status === 'INACTIVE').length;
    const verifiedProfiles = lawyers.filter(l => l.verified).length;
    const unverifiedProfiles = lawyers.filter(l => !l.verified).length;

    setStats({
      totalLawyers: lawyers.length,
      activeLicenses: activeLicenses,
      inactiveLicenses: inactiveLicenses,
      verifiedProfiles: verifiedProfiles,
      unverifiedProfiles: unverifiedProfiles,
      totalStaff: 0, // This would be calculated from staff API
      lastUpdate: new Date().toLocaleDateString()
    });

    setDashboardData({
      total_lawyers: lawyers.length,
      active_licenses: activeLicenses,
      verified_profiles: verifiedProfiles,
      pending_verification: unverifiedProfiles
    });
  };

  const processRegionData = (lawyers) => {
    const regionMap = {};
    lawyers.forEach(lawyer => {
      if (lawyer.locations && Array.isArray(lawyer.locations)) {
        lawyer.locations.forEach(location => {
          const region = location.region || 'Unknown';
          regionMap[region] = (regionMap[region] || 0) + 1;
        });
      }
    });

    const regionData = Object.entries(regionMap).map(([region, count]) => ({
      name: region,
      value: count
    }));

    setLawyersByRegion(regionData);
  };

  const processAreasOfLaw = (lawyers) => {
    const areaMap = {};
    lawyers.forEach(lawyer => {
      if (lawyer.areas_of_law && Array.isArray(lawyer.areas_of_law)) {
        lawyer.areas_of_law.forEach(area => {
          const areaName = area.area_name || 'Unknown';
          areaMap[areaName] = (areaMap[areaName] || 0) + 1;
        });
      }
    });

    const areaData = Object.entries(areaMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([area, count]) => ({
        name: area,
        value: count
      }));

    setAreasOfLawCoverage(areaData);
  };

  const processLicenseStatus = (lawyers) => {
    const statusMap = {
      'ACTIVE': 0,
      'INACTIVE': 0
    };

    lawyers.forEach(lawyer => {
      const status = lawyer.license_status || 'INACTIVE';
      if (status in statusMap) {
        statusMap[status]++;
      }
    });

    const statusData = Object.entries(statusMap).map(([status, count]) => ({
      name: status,
      value: count
    }));

    setLicenseStatus(statusData);
  };

  const processVerificationStatus = (lawyers) => {
    const verifiedCount = lawyers.filter(l => l.verified).length;
    const unverifiedCount = lawyers.length - verifiedCount;

    setVerificationStatus([
      { name: 'Verified', value: verifiedCount },
      { name: 'Unverified', value: unverifiedCount }
    ]);
  };

  if (loading) {
    return <div className="loading-container"><div className="loading">Loading dashboard...</div></div>;
  }

  if (user?.role !== 'ADMIN') {
    return <div className="error">Access denied. Admin privileges required.</div>;
  }

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <p className="last-update">Last updated: {stats.lastUpdate}</p>
      </div>

      {/* Quick Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card stat-card-primary">
          <div className="stat-number">{stats.totalLawyers}</div>
          <div className="stat-label">Total Lawyers</div>
          <div className="stat-icon">👥</div>
        </div>
        <div className="stat-card stat-card-success">
          <div className="stat-number">{stats.activeLicenses}</div>
          <div className="stat-label">Active Licenses</div>
          <div className="stat-icon">✓</div>
        </div>
        <div className="stat-card stat-card-warning">
          <div className="stat-number">{stats.inactiveLicenses}</div>
          <div className="stat-label">Inactive Licenses</div>
          <div className="stat-icon">⚠️</div>
        </div>
        <div className="stat-card stat-card-info">
          <div className="stat-number">{stats.verifiedProfiles}</div>
          <div className="stat-label">Verified Profiles</div>
          <div className="stat-icon">✅</div>
        </div>
        <div className="stat-card stat-card-danger">
          <div className="stat-number">{stats.unverifiedProfiles}</div>
          <div className="stat-label">Pending Verification</div>
          <div className="stat-icon">⏳</div>
        </div>
      </div>

      {/* Management Actions */}
      <div className="management-actions">
        <h2>Management Actions</h2>
        <div className="action-buttons-grid">
          <Link to="/admin/lawyers" className="action-btn action-btn-primary">
            <span className="btn-icon">📋</span>
            <span className="btn-text">Manage Lawyers</span>
          </Link>
          <Link to="/lawyers/new" className="action-btn action-btn-success">
            <span className="btn-icon">➕</span>
            <span className="btn-text">Add New Lawyer</span>
          </Link>
          <Link to="/admin/staff" className="action-btn action-btn-info">
            <span className="btn-icon">👔</span>
            <span className="btn-text">Staff Management</span>
          </Link>
          <Link to="/admin/reports" className="action-btn action-btn-warning">
            <span className="btn-icon">📊</span>
            <span className="btn-text">Reports & Export</span>
          </Link>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-grid">
        {/* Lawyers by Region */}
        <div className="chart-card">
          <h3>Lawyers by Region</h3>
          {lawyersByRegion.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={lawyersByRegion}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#0088FE" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="no-data">No data available</p>
          )}
        </div>

        {/* License Status */}
        <div className="chart-card">
          <h3>License Status Distribution</h3>
          {licenseStatus.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={licenseStatus}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {licenseStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="no-data">No data available</p>
          )}
        </div>

        {/* Verification Status */}
        <div className="chart-card">
          <h3>Verification Status</h3>
          {verificationStatus.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={verificationStatus}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {verificationStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="no-data">No data available</p>
          )}
        </div>

        {/* Areas of Law Coverage */}
        <div className="chart-card full-width">
          <h3>Top Areas of Law Coverage</h3>
          {areasOfLawCoverage.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={areasOfLawCoverage}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#00C49F" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="no-data">No data available</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
