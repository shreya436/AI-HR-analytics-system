import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { Search, Plus, Trash2, Edit, Award, TrendingUp, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const Dashboard = () => {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async (searchTerm = '') => {
    setLoading(true);
    try {
      const endpoint = searchTerm ? `/employees/search?department=${searchTerm}` : '/employees';
      const res = await api.get(endpoint);
      setEmployees(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchEmployees(search);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await api.delete(`/employees/${id}`);
        setEmployees(employees.filter(emp => emp._id !== id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const getDepartmentData = () => {
    const deps = {};
    employees.forEach(emp => {
      if (!deps[emp.department]) {
        deps[emp.department] = { name: emp.department, totalScore: 0, count: 0 };
      }
      deps[emp.department].totalScore += emp.performanceScore;
      deps[emp.department].count += 1;
    });
    return Object.values(deps).map(d => ({
      name: d.name,
      avgScore: Math.round(d.totalScore / d.count)
    }));
  };

  const getSmartBadge = (emp) => {
    if (emp.performanceScore >= 90) return <span className="badge" style={{background: 'rgba(250, 204, 21, 0.1)', color: '#facc15', borderColor: '#facc15'}}><Award size={12} className="mr-1" /> Star Performer</span>;
    if (emp.performanceScore >= 80 && emp.experience <= 2) return <span className="badge" style={{background: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', borderColor: '#38bdf8'}}><TrendingUp size={12} className="mr-1" /> High Potential</span>;
    if (emp.performanceScore < 60) return <span className="badge" style={{background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderColor: '#ef4444'}}><AlertCircle size={12} className="mr-1" /> Needs Training</span>;
    return null;
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Employee Directory</h1>
        <Link to="/employee/new" className="btn btn-primary">
          <Plus size={18} className="mr-2" /> Add Employee
        </Link>
      </div>

      {/* Analytics Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <h3 className="text-muted text-sm font-bold tracking-widest mb-2 uppercase">Total Employees</h3>
          <p className="text-3xl font-bold text-primary">{employees.length}</p>
        </div>
        <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <h3 className="text-muted text-sm font-bold tracking-widest mb-2 uppercase">Avg Performance</h3>
          <p className="text-3xl font-bold" style={{color: 'var(--secondary)'}}>
            {employees.length > 0 ? (employees.reduce((acc, emp) => acc + emp.performanceScore, 0) / employees.length).toFixed(1) : '0'}
          </p>
        </div>
        <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <h3 className="text-muted text-sm font-bold tracking-widest mb-2 uppercase">Top Department</h3>
          <p className="text-xl font-bold text-main mt-2">
            {employees.length > 0 ? 
              Object.entries(employees.reduce((acc, emp) => { acc[emp.department] = (acc[emp.department] || 0) + 1; return acc; }, {})).sort((a,b) => b[1]-a[1])[0][0] 
              : 'N/A'
            }
          </p>
        </div>
      </div>

      {employees.length > 0 && (
        <div className="glass-card mb-8 p-6">
          <h3 className="text-xl font-bold mb-4 text-primary">Department Performance Analytics</h3>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={getDepartmentData()} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <XAxis dataKey="name" stroke="var(--text-muted)" tick={{fill: 'var(--text-muted)'}} />
                <YAxis stroke="var(--text-muted)" tick={{fill: 'var(--text-muted)'}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--primary)', borderRadius: 'var(--radius-md)' }}
                  itemStyle={{ color: 'var(--primary)' }}
                />
                <Bar dataKey="avgScore" radius={[4, 4, 0, 0]}>
                  {getDepartmentData().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={`hsl(199, 89%, ${40 + (index * 10)}%)`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="glass-card mb-8 p-4">
        <form onSubmit={handleSearch} className="flex gap-4">
          <input 
            type="text" 
            placeholder="Search by Department..." 
            className="form-input" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            <Search size={18} />
          </button>
          {search && (
            <button type="button" onClick={() => {setSearch(''); fetchEmployees('');}} className="btn btn-secondary">
              Clear
            </button>
          )}
        </form>
      </div>

      {loading ? (
        <div className="text-center mt-8"><span className="loader"></span></div>
      ) : employees.length === 0 ? (
        <div className="glass-card text-center text-muted">No employees found.</div>
      ) : (
        <div className="grid-cards">
          {employees.map(emp => (
            <div key={emp._id} className="glass-card">
              <h3 className="text-xl font-bold mb-2">{emp.name}</h3>
              <p className="text-muted mb-2">{emp.email}</p>
              
              <div className="flex justify-between mb-4">
                <span className="badge">{emp.department}</span>
                <span className="badge badge-success">
                  Score: {emp.performanceScore}
                </span>
              </div>

              {/* Automated Smart Badging */}
              {getSmartBadge(emp) && (
                <div className="mb-4">
                  {getSmartBadge(emp)}
                </div>
              )}
              
              <div className="mb-4">
                <p className="text-sm font-semibold mb-2" style={{color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px'}}>Skills:</p>
                <div className="flex flex-wrap gap-2" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {emp.skills.map((skill, i) => (
                    <span key={i} className="badge" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-main)', border: '1px solid var(--border-color)' }}>{skill}</span>
                  ))}
                </div>
              </div>

              <div className="flex justify-between mt-4 border-t pt-4" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <span className="text-sm text-muted">{emp.experience} Yrs Exp</span>
                <div className="flex gap-2" style={{ display: 'flex', gap: '0.5rem' }}>
                  <Link to={`/employee/edit/${emp._id}`} className="btn btn-secondary" style={{ padding: '0.5rem' }}>
                    <Edit size={16} />
                  </Link>
                  <button onClick={() => handleDelete(emp._id)} className="btn btn-danger" style={{ padding: '0.5rem' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
