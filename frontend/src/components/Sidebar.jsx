// =============================================
// Sidebar Navigation Component
// =============================================

import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { PieChart, Users, Building2, Briefcase, UserCog, FileBarChart, Users as LogoIcon, ShieldQuestion } from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();

  const menuItems = [
    { path: '/dashboard', icon: PieChart, label: 'Dashboard' },
    { path: '/employees', icon: Users, label: 'Employees' },
    { path: '/departments', icon: Building2, label: 'Departments' },
    { path: '/positions', icon: Briefcase, label: 'Positions' },
    { path: '/users', icon: UserCog, label: 'Users' },
    { path: '/reports', icon: FileBarChart, label: 'Reports' }
  ];

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && <div className="sidebar-overlay" onClick={onClose}></div>}

      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__header">
          <div className="sidebar__logo">
            <LogoIcon size={20} />
          </div>
          <div className="sidebar__brand">
            <h2 className="sidebar__title">HRMS</h2>
            <p className="sidebar__subtitle">DAB Enterprise</p>
          </div>
        </div>

        <nav className="sidebar__nav">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
              }
              onClick={onClose}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__footer">
          <button
            className="sidebar__footer-btn"
            onClick={() => { navigate('/forgot-password'); onClose(); }}
          >
            <ShieldQuestion size={16} />
            <span>Password Recovery</span>
          </button>
          <p>&copy; 2024 DAB Enterprise</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
