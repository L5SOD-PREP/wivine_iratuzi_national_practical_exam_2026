// =============================================
// Navbar Component
// =============================================

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { Menu, LogOut } from 'lucide-react';

const Navbar = ({ user, onLogout, onToggleSidebar }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authAPI.logout();
      onLogout();
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
      onLogout();
      navigate('/');
    }
  };

  return (
    <header className="navbar">
      <div className="navbar__left">
        <button className="navbar__toggle" onClick={onToggleSidebar}>
          <Menu size={18} />
        </button>
        <h1 className="navbar__title">Human Resource Management System</h1>
      </div>

      <div className="navbar__right">
        <div className="navbar__user">
          <div className="navbar__avatar">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="navbar__user-info">
            <span className="navbar__user-name">{user?.name || 'User'}</span>
            <span className="navbar__user-role">{user?.userName || ''}</span>
          </div>
        </div>
        <button className="navbar__logout-btn" onClick={handleLogout} title="Logout">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
