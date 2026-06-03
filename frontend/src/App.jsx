// =============================================
// Main App Component
// Handles routing, authentication state, session validation
// =============================================

import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Users as UsersIcon } from 'lucide-react';
import { authAPI } from './services/api';
import Layout from './components/Layout';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import EmployeeManagement from './pages/EmployeeManagement';
import DepartmentManagement from './pages/DepartmentManagement';
import PositionManagement from './pages/PositionManagement';
import UserManagement from './pages/UserManagement';
import Reports from './pages/Reports';

// Protected Route wrapper
const ProtectedRoute = ({ user, children }) => {
  if (!user) {
    return <Navigate to="/" replace />;
  }
  return children;
};

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Check session on app load
  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await authAPI.validateSession();
        if (res.data.success) {
          setUser(res.data.user);
        }
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkSession();
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
    navigate('/');
  };

  if (loading) {
    return (
      <div className="app-loading">
        <div className="app-loading__content">
          <div className="app-loading__logo">
            <UsersIcon size={24} />
          </div>
          <h2>HRMS</h2>
          <p>Loading your dashboard...</p>
          <div className="app-loading__spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Landing Page */}
      <Route
        path="/"
        element={
          user ? <Navigate to="/dashboard" replace /> : <LandingPage />
        }
      />

      {/* Login Route */}
      <Route
        path="/login"
        element={
          user ? <Navigate to="/dashboard" replace /> : <Login onLogin={handleLogin} />
        }
      />

      {/* Forgot Password Route - accessible to all users */}
      <Route
        path="/forgot-password"
        element={<ForgotPassword />}
      />

      {/* Protected Routes with Layout */}
      <Route
        element={
          <ProtectedRoute user={user}>
            <Layout user={user} onLogout={handleLogout} />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/employees" element={<EmployeeManagement />} />
        <Route path="/departments" element={<DepartmentManagement />} />
        <Route path="/positions" element={<PositionManagement />} />
        <Route path="/users" element={<UserManagement />} />
        <Route path="/reports" element={<Reports />} />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
