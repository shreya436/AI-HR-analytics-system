import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import EmployeeFormPage from './pages/EmployeeFormPage';
import AIRecommendation from './pages/AIRecommendation';

const PrivateRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem('token');
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <div className="app-container">
        <Navbar />
        <main className="container">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/" element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            } />
            <Route path="/employee/new" element={
              <PrivateRoute>
                <EmployeeFormPage />
              </PrivateRoute>
            } />
            <Route path="/employee/edit/:id" element={
              <PrivateRoute>
                <EmployeeFormPage />
              </PrivateRoute>
            } />
            <Route path="/ai-recommendations" element={
              <PrivateRoute>
                <AIRecommendation />
              </PrivateRoute>
            } />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
