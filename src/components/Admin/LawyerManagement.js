import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { toast } from 'react-toastify';
import './LawyerManagement.css';

function LawyerManagement() {
  const [lawyers, setLawyers] = useState([]);
  const [filteredLawyers, setFilteredLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    licenseStatus: '',
    verificationStatus: '',
    providerType: '',
    registrationStatus: ''
  });
  const [filterOptions, setFilterOptions] = useState({
    providerTypes: [],
    registrationStatuses: []
  });

  useEffect(() => {
    fetchLawyers();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, lawyers]);

  const fetchLawyers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/lawyers/index.php?limit=1000');
      const data = Array.isArray(response.data) ? response.data : 
                   (response.data.data ? response.data.data : []);
      setLawyers(data);

      // Extract filter options
      const providerTypes = [...new Set(data.map(l => l.provider_type).filter(Boolean))];
      const registrationStatuses = [...new Set(data.map(l => l.registration_status).filter(Boolean))];

      setFilterOptions({
        providerTypes,
        registrationStatuses
      });
    } catch (error) {
      console.error('Error fetching lawyers:', error);
      toast.error('Failed to fetch lawyers');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = lawyers;

    if (filters.search) {
      const q = (filters.search || '').toLowerCase();
      filtered = filtered.filter(l =>
        (l.name || '').toLowerCase().includes(q) ||
        (l.email || '').toLowerCase().includes(q)
      );
    }

    if (filters.licenseStatus) {
      filtered = filtered.filter(l => l.license_status === filters.licenseStatus);
    }

    if (filters.verificationStatus !== '') {
      const isVerified = filters.verificationStatus === 'verified';
      filtered = filtered.filter(l => l.verified === isVerified);
    }

    if (filters.providerType) {
      filtered = filtered.filter(l => l.provider_type === filters.providerType);
    }

    if (filters.registrationStatus) {
      filtered = filtered.filter(l => l.registration_status === filters.registrationStatus);
    }

    setFilteredLawyers(filtered);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleVerify = async (lawyerId, currentStatus) => {
    try {
      await api.put(`/lawyers/${lawyerId}`, {
        verified: !currentStatus
      });
      toast.success(`Profile ${!currentStatus ? 'verified' : 'unverified'} successfully`);
      fetchLawyers();
    } catch (error) {
      console.error('Error updating verification:', error);
      toast.error('Failed to update verification status');
    }
  };

  const handleDeactivate = async (lawyerId, currentStatus) => {
    if (window.confirm(`Are you sure you want to ${currentStatus === 'ACTIVE' ? 'deactivate' : 'activate'} this profile?`)) {
      try {
        await api.put(`/lawyers/${lawyerId}`, {
          license_status: currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
        });
        toast.success('License status updated successfully');
        fetchLawyers();
      } catch (error) {
        console.error('Error updating license status:', error);
        toast.error('Failed to update license status');
      }
    }
  };

  const handleDelete = async (lawyerId) => {
    if (window.confirm('Are you sure you want to delete this lawyer profile? This action cannot be undone.')) {
      try {
        await api.delete(`/lawyers/${lawyerId}`);
        toast.success('Lawyer profile deleted successfully');
        fetchLawyers();
      } catch (error) {
        console.error('Error deleting lawyer:', error);
        toast.error('Failed to delete lawyer profile');
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading lawyer profiles...</div>;
  }

  return (
    <div className="lawyer-management">
      <div className="page-header">
        <h1>Lawyer Management</h1>
        <Link to="/lawyers/new" className="btn btn-primary">
          + Add New Lawyer
        </Link>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <h3>Filters</h3>
        <div className="filters-grid">
          <div className="filter-group">
            <label>Search by Name or Email</label>
            <input
              type="text"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              placeholder="Search..."
              className="filter-input"
            />
          </div>

          <div className="filter-group">
            <label>License Status</label>
            <select
              value={filters.licenseStatus}
              onChange={(e) => handleFilterChange('licenseStatus', e.target.value)}
              className="filter-select"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Verification Status</label>
            <select
              value={filters.verificationStatus}
              onChange={(e) => handleFilterChange('verificationStatus', e.target.value)}
              className="filter-select"
            >
              <option value="">All</option>
              <option value="verified">Verified</option>
              <option value="unverified">Unverified</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Provider Type</label>
            <select
              value={filters.providerType}
              onChange={(e) => handleFilterChange('providerType', e.target.value)}
              className="filter-select"
            >
              <option value="">All Types</option>
              {filterOptions.providerTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Registration Status</label>
            <select
              value={filters.registrationStatus}
              onChange={(e) => handleFilterChange('registrationStatus', e.target.value)}
              className="filter-select"
            >
              <option value="">All</option>
              {filterOptions.registrationStatuses.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <button 
              onClick={() => setFilters({
                search: '',
                licenseStatus: '',
                verificationStatus: '',
                providerType: '',
                registrationStatus: ''
              })}
              className="btn btn-secondary"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="results-info">
        <p>Showing <strong>{filteredLawyers.length}</strong> of <strong>{lawyers.length}</strong> lawyers</p>
      </div>

      {/* Lawyers Table */}
      <div className="table-container">
        {filteredLawyers.length > 0 ? (
          <table className="lawyers-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Provider Type</th>
                <th>Contact</th>
                <th>License Status</th>
                <th>Verified</th>
                <th>Registration</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredLawyers.map(lawyer => (
                <tr key={lawyer.lawyer_id}>
                  <td className="name-cell">
                    <strong>{lawyer.name}</strong>
                  </td>
                  <td>{lawyer.provider_type}</td>
                  <td className="contact-cell">
                    <div className="contact-info">
                      {lawyer.email && <span>📧 {lawyer.email}</span>}
                      {lawyer.phone && <span>📱 {lawyer.phone}</span>}
                    </div>
                  </td>
                  <td>
                    <span className={`badge badge-${lawyer.license_status === 'ACTIVE' ? 'success' : 'danger'}`}>
                      {lawyer.license_status}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${lawyer.verified ? 'primary' : 'warning'}`}>
                      {lawyer.verified ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                  <td>{lawyer.registration_status}</td>
                  <td>
                    <div className="action-buttons">
                      <Link
                        to={`/lawyers/${lawyer.lawyer_id}`}
                        className="btn btn-sm btn-info"
                        title="View details"
                      >
                        View
                      </Link>
                      <Link
                        to={`/lawyers/${lawyer.lawyer_id}/edit`}
                        className="btn btn-sm btn-primary"
                        title="Edit profile"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleVerify(lawyer.lawyer_id, lawyer.verified)}
                        className={`btn btn-sm btn-${lawyer.verified ? 'warning' : 'success'}`}
                        title={lawyer.verified ? 'Unverify' : 'Verify'}
                      >
                        {lawyer.verified ? 'Unverify' : 'Verify'}
                      </button>
                      <button
                        onClick={() => handleDeactivate(lawyer.lawyer_id, lawyer.license_status)}
                        className={`btn btn-sm btn-${lawyer.license_status === 'ACTIVE' ? 'danger' : 'success'}`}
                        title={lawyer.license_status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                      >
                        {lawyer.license_status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        onClick={() => handleDelete(lawyer.lawyer_id)}
                        className="btn btn-sm btn-delete"
                        title="Delete profile"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="no-results">
            <p>No lawyers found matching your filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default LawyerManagement;
