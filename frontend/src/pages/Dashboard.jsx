// =============================================
// Dashboard Page
// Displays key metrics and overview
// =============================================

import React, { useState, useEffect } from 'react';
import { employeeAPI, departmentAPI, positionAPI } from '../services/api';
import { Users, Building2, Briefcase, Clock, Loader, AlertCircle, UserCog, FileBarChart } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalDepartments: 0,
    totalPositions: 0,
    employeesOnLeave: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [empRes, deptRes, posRes] = await Promise.all([
        employeeAPI.getAll(),
        departmentAPI.getAll(),
        positionAPI.getAll()
      ]);

      const employees = empRes.data.data || [];
      const onLeave = employees.filter(emp => emp.EmpStatus === 'On Leave');

      setStats({
        totalEmployees: employees.length,
        totalDepartments: (deptRes.data.data || []).length,
        totalPositions: (posRes.data.data || []).length,
        employeesOnLeave: onLeave.length
      });
    } catch (error) {
      setError('Failed to load dashboard data');
      console.error('Dashboard error:', error);
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    {
      title: 'Total Employees',
      value: stats.totalEmployees,
      icon: Users,
      color: '#047857'
    },
    {
      title: 'Departments',
      value: stats.totalDepartments,
      icon: Building2,
      color: '#4ADE80'
    },
    {
      title: 'Positions',
      value: stats.totalPositions,
      icon: Briefcase,
      color: '#047857'
    },
    {
      title: 'On Leave',
      value: stats.employeesOnLeave,
      icon: Clock,
      color: '#F472B6'
    }
  ];

  if (loading) {
    return (
      <div className="page">
        <div className="loading">
          <Loader size={20} className="spin" />
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page__header">
        <h2>Dashboard</h2>
        <p>Overview of DAB Enterprise HRMS</p>
      </div>

      {error && (
        <div className="alert alert--error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="dashboard-cards">
        {cards.map((card, index) => (
          <div className="dashboard-card" key={index}>
            <div
              className="dashboard-card__icon"
              style={{ backgroundColor: `${card.color}15`, color: card.color }}
            >
              <card.icon size={22} />
            </div>
            <div className="dashboard-card__info">
              <span className="dashboard-card__value">{card.value}</span>
              <span className="dashboard-card__title">{card.title}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-welcome">
        <div className="welcome-card">
          <h3>Welcome to HRMS</h3>
          <p>
            DAB Enterprise LTD's Human Resource Management System provides comprehensive
            tools for managing employees, departments, positions, and generating reports.
          </p>
          <div className="welcome-features">
            <div className="feature-item">
              <UserCog size={18} />
              <span>Employee Management</span>
            </div>
            <div className="feature-item">
              <Building2 size={18} />
              <span>Department Organization</span>
            </div>
            <div className="feature-item">
              <FileBarChart size={18} />
              <span>Status Reports</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
