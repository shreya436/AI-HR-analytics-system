import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Sparkles, Terminal, CheckCircle, Download } from 'lucide-react';

const AIRecommendation = () => {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [recommendation, setRecommendation] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await api.get('/employees');
        setEmployees(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchEmployees();
  }, []);

  const handleCheckboxChange = (emp) => {
    if (selectedEmployees.find(e => e._id === emp._id)) {
      setSelectedEmployees(selectedEmployees.filter(e => e._id !== emp._id));
    } else {
      setSelectedEmployees([...selectedEmployees, emp]);
    }
  };

  const handleSelectAll = () => {
    if (selectedEmployees.length === employees.length) {
      setSelectedEmployees([]);
    } else {
      setSelectedEmployees([...employees]);
    }
  };

  const generateRecommendations = async () => {
    if (selectedEmployees.length === 0) {
      setError('System Error: Select at least one entity for analysis.');
      return;
    }
    
    setLoading(true);
    setError('');
    setRecommendation('');

    try {
      const dataToAnalyze = selectedEmployees.map(({ name, department, skills, performanceScore, experience }) => ({
        name, department, skills, performanceScore, experience
      }));

      const res = await api.post('/ai/recommend', { employees: dataToAnalyze });
      setRecommendation(res.data.recommendation);
    } catch (err) {
      setError(err.response?.data?.msg || 'System Error: Neural link to AI failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!recommendation) return;
    const element = document.createElement("a");
    const file = new Blob([recommendation], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = "AI_HR_Analysis_Report.txt";
    document.body.appendChild(element); // Required for this to work in FireFox
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem', alignItems: 'start' }}>
      
      {/* Sidebar: Employee Selection */}
      <div className="glass-card">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-primary" style={{ letterSpacing: '1px' }}>TARGET ENTITIES</h2>
          <button onClick={handleSelectAll} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}>
            {selectedEmployees.length === employees.length ? 'DESELECT ALL' : 'SELECT ALL'}
          </button>
        </div>
        
        {employees.length === 0 ? (
          <p className="text-muted">No entities found in database.</p>
        ) : (
          <div style={{ maxHeight: '400px', overflowY: 'auto', paddingRight: '10px' }}>
            {employees.map(emp => (
              <label key={emp._id} style={{ display: 'flex', alignItems: 'center', padding: '1rem', marginBottom: '0.5rem', background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', cursor: 'pointer', transition: 'all 0.2s ease' }} 
              onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}>
                <input 
                  type="checkbox" 
                  checked={selectedEmployees.some(e => e._id === emp._id)}
                  onChange={() => handleCheckboxChange(emp)}
                  style={{ marginRight: '1rem', width: '18px', height: '18px', accentColor: 'var(--primary)' }}
                />
                <div>
                  <div className="font-semibold text-main">{emp.name}</div>
                  <div className="text-sm text-muted" style={{display: 'flex', gap: '8px', alignItems: 'center'}}>
                    <span style={{color: 'var(--secondary)'}}>{emp.department}</span> 
                    <span style={{width: '4px', height: '4px', background: 'var(--text-muted)', borderRadius: '50%'}}></span>
                    <span>Score: {emp.performanceScore}</span>
                  </div>
                </div>
                {selectedEmployees.some(e => e._id === emp._id) && (
                  <CheckCircle size={18} style={{marginLeft: 'auto', color: 'var(--primary)'}} />
                )}
              </label>
            ))}
          </div>
        )}
        
        <button 
          onClick={generateRecommendations} 
          className="btn btn-primary w-full mt-6"
          disabled={loading || selectedEmployees.length === 0}
          style={{ letterSpacing: '2px' }}
        >
          {loading ? <span className="loader" style={{width: '20px', height: '20px', borderWidth: '2px'}}></span> : <><Sparkles size={18} style={{marginRight: '8px'}} /> INITIALIZE AI</>}
        </button>
      </div>

      {/* Main Area: Recommendations Display */}
      <div className="glass-card" style={{ minHeight: '600px', display: 'flex', flexDirection: 'column' }}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-primary flex items-center">
            <Terminal size={28} style={{marginRight: '12px'}} /> Neural Insight Engine
          </h2>
          {recommendation && !loading && (
            <button onClick={handleDownload} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
              <Download size={18} className="mr-2" style={{marginRight: '8px'}} /> Export Report
            </button>
          )}
        </div>

        {error && <div className="mb-6" style={{ color: '#f87171', padding: '1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', borderRadius: '0.5rem', fontFamily: 'Courier New' }}>{error}</div>}

        {loading ? (
          <div className="text-center" style={{ margin: 'auto' }}>
            <div className="loader" style={{ width: '60px', height: '60px', borderWidth: '4px', borderColor: 'rgba(139, 92, 246, 0.2)', borderTopColor: 'var(--secondary)' }}></div>
            <p className="mt-6 text-muted font-bold tracking-widest" style={{ letterSpacing: '3px', animation: 'pulse 1.5s infinite' }}>ESTABLISHING NEURAL LINK...</p>
          </div>
        ) : recommendation ? (
          <div className="terminal-window" style={{ flexGrow: 1, whiteSpace: 'pre-wrap', lineHeight: '1.7', color: '#e2e8f0', overflowY: 'auto' }}>
            {recommendation.split('\n').map((line, i) => {
                if (line.startsWith('##')) return <h3 key={i} className="text-xl font-bold mt-6 mb-3" style={{color: 'var(--primary)', textShadow: '0 0 8px rgba(14, 165, 233, 0.6)'}}>&gt; {line.replace(/##/g, '').trim()}</h3>;
                if (line.startsWith('#')) return <h2 key={i} className="text-2xl font-bold mt-8 mb-4" style={{color: 'var(--secondary)'}}>{line.replace(/#/g, '').trim()}</h2>;
                if (line.startsWith('* ') || line.startsWith('- ')) return <li key={i} className="ml-4 mb-1"><span style={{color: 'var(--primary)'}}>-</span> {line.substring(2)}</li>;
                return <p key={i} className="mb-2">{line}</p>;
            })}
          </div>
        ) : (
          <div className="text-center text-muted" style={{ margin: 'auto' }}>
            <Sparkles size={64} style={{ opacity: 0.1, margin: '0 auto', marginBottom: '1.5rem', color: 'var(--primary)' }} />
            <h3 className="text-xl mb-2 font-semibold">SYSTEM STANDBY</h3>
            <p style={{ maxWidth: '400px', margin: '0 auto' }}>Select entities from the databank and initialize the AI engine to generate comprehensive performance and promotion vectors.</p>
          </div>
        )}
      </div>

    </div>
  );
};

export default AIRecommendation;
