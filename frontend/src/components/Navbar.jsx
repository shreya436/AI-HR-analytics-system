import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, LogOut, Users, Sparkles } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  const isAuthenticated = localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <Briefcase size={24} />
        <span>AI HR Analytics</span>
      </Link>
      
      <div className="nav-links">
        {isAuthenticated ? (
          <>
            <Link to="/" className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
              <Users size={18} className="mb-0 mr-2" style={{marginRight: '8px'}} /> Directory
            </Link>
            <Link to="/ai-recommendations" className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
              <Sparkles size={18} className="mb-0 mr-2" style={{marginRight: '8px'}} /> AI Insights
            </Link>
            <button onClick={handleLogout} className="btn btn-danger" style={{ padding: '0.5rem 1rem' }}>
              <LogOut size={18} style={{marginRight: '8px'}}/> Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-secondary">Login</Link>
            <Link to="/signup" className="btn btn-primary">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
