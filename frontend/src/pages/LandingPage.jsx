// =============================================
// Landing Page - Simple & Professional
// =============================================

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, Users, Building2, FileBarChart, Shield } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="landing-page">
      {/* Navigation */}
      <nav className="landing-nav">
        <div className="landing-nav__inner">
          <div className="landing-nav__brand">
            <div className="landing-nav__logo">
              <span>H</span>
            </div>
            <span className="landing-nav__name">HRMS</span>
          </div>
          <div className="landing-nav__links">
            <button className="btn btn--primary btn--sm" onClick={() => navigate('/login')}>
              Sign In
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="landing-hero__content">
          <h1 className="landing-hero__title">
            Human Resource <span className="landing-hero__highlight">Management System</span>
          </h1>
          <p className="landing-hero__desc">
            DAB Enterprise LTD — Streamline your workforce management with our comprehensive HR solution.
          </p>
          <div className="landing-hero__actions">
            <button className="btn btn--primary btn--lg" onClick={() => navigate('/login')}>
              <LogIn size={18} /> Get Started
            </button>
          </div>
        </div>
      </section>

      {/* Cards Section */}
      <section className="landing-cards">
        <div className="landing-cards__inner">
          <div className="landing-card">
            <div className="landing-card__icon">
              <Users size={20} />
            </div>
            <h3>Employee Management</h3>
            <p>Manage employee records, track status, and oversee your workforce.</p>
          </div>
          <div className="landing-card">
            <div className="landing-card__icon">
              <Building2 size={20} />
            </div>
            <h3>Departments & Positions</h3>
            <p>Organize departments and define job positions with qualifications.</p>
          </div>
          <div className="landing-card">
            <div className="landing-card__icon">
              <FileBarChart size={20} />
            </div>
            <h3>Reports & Analytics</h3>
            <p>Generate insightful reports and export data as PDF or CSV.</p>
          </div>
          <div className="landing-card">
            <div className="landing-card__icon">
              <Shield size={20} />
            </div>
            <h3>Secure Access</h3>
            <p>Role-based authentication with encrypted password storage.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-footer__inner">
          <p>&copy; {new Date().getFullYear()} DAB Enterprise LTD. Kigali, Rwanda.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
