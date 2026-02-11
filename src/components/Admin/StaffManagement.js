import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-toastify';
import './StaffManagement.css';

function StaffManagement() {
  const [staff, setStaff] = useState([]);
  const [filteredStaff, setFilteredStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    role: '',
    lawyerId: ''
  });
  
  const [formData, setFormData] = useState({
    lawyer_id: '',
    name: '',
    role: 'Lawyer', // Advocate, Lawyer, Paralegal, Intern
    gender: '',
    age: '',
    education_level: '',
    specialization: '',
    years_of_practice: '',
    practicing_certificate_status: 'Active'
  });

  const [lawyers, setLawyers] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, staff]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch staff
      const staffRes = await api.get('/staff/index.php?limit=1000');
      const staffData = Array.isArray(staffRes.data) ? staffRes.data : 
                        (staffRes.data.data ? staffRes.data.data : []);
      setStaff(staffData);

      // Fetch lawyers for the dropdown
      const lawyersRes = await api.get('/lawyers/index.php?limit=1000');
      const lawyersData = Array.isArray(lawyersRes.data) ? lawyersRes.data : 
                          (lawyersRes.data.data ? lawyersRes.data.data : []);
      setLawyers(lawyersData);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch staff data');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = staff;

    if (filters.search) {
      filtered = filtered.filter(s =>
        s.name.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    if (filters.role) {
      filtered = filtered.filter(s => s.role === filters.role);
    }

    if (filters.lawyerId) {
      filtered = filtered.filter(s => s.lawyer_id == filters.lawyerId);
    }

    setFilteredStaff(filtered);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'age' || name === 'years_of_practice' ? (value ? parseInt(value) : '') : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.lawyer_id || !formData.name || !formData.role) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      if (editingId) {
        await api.put(`/staff/${editingId}`, formData);
        toast.success('Staff member updated successfully');
      } else {
        await api.post('/staff/index.php', formData);
        toast.success('Staff member added successfully');
      }

      setShowForm(false);
      setEditingId(null);
      setFormData({
        lawyer_id: '',
        name: '',
        role: 'Lawyer',
        gender: '',
        age: '',
        education_level: '',
        specialization: '',
        years_of_practice: '',
        practicing_certificate_status: 'Active'
      });
      fetchData();
    } catch (error) {
      console.error('Error saving staff:', error);
      toast.error(error.response?.data?.message || 'Failed to save staff member');
    }
  };

  const handleEdit = (member) => {
    setFormData(member);
    setEditingId(member.staff_id);
    setShowForm(true);
  };

  const handleDelete = async (staffId) => {
    if (window.confirm('Are you sure you want to delete this staff member?')) {
      try {
        await api.delete(`/staff/${staffId}`);
        toast.success('Staff member deleted successfully');
        fetchData();
      } catch (error) {
        console.error('Error deleting staff:', error);
        toast.error('Failed to delete staff member');
      }
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      lawyer_id: '',
      name: '',
      role: 'Lawyer',
      gender: '',
      age: '',
      education_level: '',
      specialization: '',
      years_of_practice: '',
      practicing_certificate_status: 'Active'
    });
  };

  if (loading) {
    return <div className="loading">Loading staff data...</div>;
  }

  return (
    <div className="staff-management">
      <div className="page-header">
        <h1>Staff Management</h1>
        {!showForm && (
          <button 
            onClick={() => setShowForm(true)} 
            className="btn btn-primary"
          >
            + Add New Staff Member
          </button>
        )}
      </div>

      {/* Staff Form */}
      {showForm && (
        <div className="form-container">
          <h2>{editingId ? 'Edit Staff Member' : 'Add New Staff Member'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-section">
              <h3>Basic Information</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label>Lawyer/Organization *</label>
                  <select
                    name="lawyer_id"
                    value={formData.lawyer_id}
                    onChange={handleFormChange}
                    required
                    className="form-input"
                  >
                    <option value="">Select Lawyer/Organization</option>
                    {lawyers.map(l => (
                      <option key={l.lawyer_id} value={l.lawyer_id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleFormChange}
                    required
                    className="form-input"
                    placeholder="Full name"
                  />
                </div>

                <div className="form-group">
                  <label>Role *</label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleFormChange}
                    required
                    className="form-input"
                  >
                    <option value="">Select Role</option>
                    <option value="Advocate">Advocate</option>
                    <option value="Lawyer">Lawyer</option>
                    <option value="Paralegal">Paralegal</option>
                    <option value="Intern">Intern/Volunteer</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Gender</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleFormChange}
                    className="form-input"
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Age</label>
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleFormChange}
                    className="form-input"
                    placeholder="Age"
                    min="18"
                    max="100"
                  />
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3>Professional Information</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label>Education Level</label>
                  <select
                    name="education_level"
                    value={formData.education_level}
                    onChange={handleFormChange}
                    className="form-input"
                  >
                    <option value="">Select Education Level</option>
                    <option value="High School">High School</option>
                    <option value="Diploma">Diploma</option>
                    <option value="Bachelor's Degree">Bachelor's Degree</option>
                    <option value="Master's Degree">Master's Degree</option>
                    <option value="PhD">PhD</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Specialization</label>
                  <input
                    type="text"
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleFormChange}
                    className="form-input"
                    placeholder="Area of specialization"
                  />
                </div>

                <div className="form-group">
                  <label>Years of Practice</label>
                  <input
                    type="number"
                    name="years_of_practice"
                    value={formData.years_of_practice}
                    onChange={handleFormChange}
                    className="form-input"
                    placeholder="Years"
                    min="0"
                  />
                </div>

                <div className="form-group">
                  <label>Practicing Certificate Status</label>
                  <select
                    name="practicing_certificate_status"
                    value={formData.practicing_certificate_status}
                    onChange={handleFormChange}
                    className="form-input"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="N/A">N/A</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update' : 'Add'} Staff Member
              </button>
              <button type="button" onClick={handleCancel} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      {!showForm && (
        <div className="filters-section">
          <h3>Filters</h3>
          <div className="filters-grid">
            <div className="filter-group">
              <label>Search by Name</label>
              <input
                type="text"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                placeholder="Search..."
                className="filter-input"
              />
            </div>

            <div className="filter-group">
              <label>Role</label>
              <select
                value={filters.role}
                onChange={(e) => handleFilterChange('role', e.target.value)}
                className="filter-select"
              >
                <option value="">All Roles</option>
                <option value="Advocate">Advocate</option>
                <option value="Lawyer">Lawyer</option>
                <option value="Paralegal">Paralegal</option>
                <option value="Intern">Intern/Volunteer</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Organization</label>
              <select
                value={filters.lawyerId}
                onChange={(e) => handleFilterChange('lawyerId', e.target.value)}
                className="filter-select"
              >
                <option value="">All Organizations</option>
                {lawyers.map(l => (
                  <option key={l.lawyer_id} value={l.lawyer_id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <button 
                onClick={() => setFilters({ search: '', role: '', lawyerId: '' })}
                className="btn btn-secondary"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Results Count */}
      {!showForm && (
        <div className="results-info">
          <p>Showing <strong>{filteredStaff.length}</strong> of <strong>{staff.length}</strong> staff members</p>
        </div>
      )}

      {/* Staff Table */}
      {!showForm && (
        <div className="table-container">
          {filteredStaff.length > 0 ? (
            <table className="staff-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Organization</th>
                  <th>Gender</th>
                  <th>Education</th>
                  <th>Specialization</th>
                  <th>Experience</th>
                  <th>Certificate</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStaff.map(member => {
                  const lawyer = lawyers.find(l => l.lawyer_id == member.lawyer_id);
                  return (
                    <tr key={member.staff_id}>
                      <td><strong>{member.name}</strong></td>
                      <td><span className={`badge badge-role badge-role-${member.role.toLowerCase()}`}>{member.role}</span></td>
                      <td>{lawyer?.name || 'N/A'}</td>
                      <td>{member.gender || 'N/A'}</td>
                      <td>{member.education_level || 'N/A'}</td>
                      <td>{member.specialization || 'N/A'}</td>
                      <td>{member.years_of_practice || 0} years</td>
                      <td>
                        <span className={`badge badge-cert badge-cert-${member.practicing_certificate_status?.toLowerCase().replace('/', '-') || 'na'}`}>
                          {member.practicing_certificate_status || 'N/A'}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            onClick={() => handleEdit(member)}
                            className="btn btn-sm btn-primary"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(member.staff_id)}
                            className="btn btn-sm btn-danger"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="no-results">
              <p>No staff members found matching your filters.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default StaffManagement;
