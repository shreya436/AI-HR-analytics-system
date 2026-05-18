import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { ArrowLeft } from 'lucide-react';

const EmployeeFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    skills: '',
    performanceScore: '',
    experience: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEdit) {
      fetchEmployee();
    }
  }, [id]);

  const fetchEmployee = async () => {
    try {
      // Actually, my backend search doesn't have get by ID, but wait I can get all and filter or modify backend
      // I'll fetch all and filter for now since it's a small app
      const res = await api.get('/employees');
      const emp = res.data.find(e => e._id === id);
      if (emp) {
        setFormData({
          ...emp,
          skills: emp.skills.join(', ')
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...formData,
        skills: formData.skills.split(',').map(s => s.trim()).filter(s => s),
        performanceScore: Number(formData.performanceScore),
        experience: Number(formData.experience)
      };

      if (isEdit) {
        await api.put(`/employees/${id}`, payload);
      } else {
        await api.post('/employees', payload);
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to save employee');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <Link to="/" className="btn btn-secondary mb-6" style={{ display: 'inline-flex', padding: '0.5rem 1rem' }}>
        <ArrowLeft size={18} className="mr-2" style={{marginRight: '8px'}} /> Back to Directory
      </Link>
      
      <div className="glass-card">
        <h2 className="text-2xl font-bold mb-6 text-primary">{isEdit ? 'Edit Employee' : 'Add New Employee'}</h2>
        
        {error && <div className="mb-4 text-center" style={{ color: '#EF4444' }}>{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} className="form-input" required />
          </div>
          
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} className="form-input" required disabled={isEdit} />
          </div>
          
          <div className="form-group">
            <label className="form-label">Department</label>
            <select name="department" value={formData.department} onChange={handleChange} className="form-input" required>
              <option value="">Select Department</option>
              <option value="Engineering">Engineering</option>
              <option value="HR">HR</option>
              <option value="Marketing">Marketing</option>
              <option value="Sales">Sales</option>
              <option value="Design">Design</option>
              <option value="Development">Development</option>
            </select>
          </div>
          
          <div className="form-group">
            <label className="form-label">Skills (comma separated)</label>
            <input type="text" name="skills" value={formData.skills} onChange={handleChange} placeholder="e.g. React, Node.js, MongoDB" className="form-input" required />
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Performance Score (0-100)</label>
              <input type="number" name="performanceScore" min="0" max="100" value={formData.performanceScore} onChange={handleChange} className="form-input" required />
            </div>
            
            <div className="form-group">
              <label className="form-label">Years of Experience</label>
              <input type="number" name="experience" min="0" value={formData.experience} onChange={handleChange} className="form-input" required />
            </div>
          </div>
          
          <button type="submit" className="btn btn-primary w-full mt-4" disabled={loading}>
            {loading ? <span className="loader"></span> : 'Save Employee'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EmployeeFormPage;
