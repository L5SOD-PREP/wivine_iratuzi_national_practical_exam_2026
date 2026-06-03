// =============================================
// Reports Page
// Clean employee report with overview, filtering, PDF & CSV export
// =============================================

import React, { useState, useEffect, useRef } from 'react';
import { employeeAPI } from '../services/api';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Loader, RotateCcw, FileText, FileSpreadsheet, AlertCircle, Filter, BarChart3, Users, CheckCircle, Clock, LogOut, Ban, Skull, MapPin } from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'Active', label: 'Active' },
  { value: 'On Leave', label: 'On Leave' },
  { value: 'Left', label: 'Left' },
  { value: 'Blacklisted', label: 'Blacklisted' },
  { value: 'Deceased', label: 'Deceased' },
  { value: 'On Mission', label: 'On Mission' }
];

const STATUS_CONFIG = {
  'Active': { icon: CheckCircle, color: '#10B981', bg: '#ECFDF5' },
  'On Leave': { icon: Clock, color: '#E11D48', bg: '#FFF1F2' },
  'Left': { icon: LogOut, color: '#B91C1C', bg: '#FEF2F2' },
  'Blacklisted': { icon: Ban, color: '#8B5CF6', bg: '#F5F3FF' },
  'Deceased': { icon: Skull, color: '#6B7280', bg: '#F3F4F6' },
  'On Mission': { icon: MapPin, color: '#047857', bg: '#ECFDF5' }
};

const Reports = () => {
  const [reportData, setReportData] = useState({});
  const [counts, setCounts] = useState({});
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [generatingPDF, setGeneratingPDF] = useState(false);
  const reportRef = useRef(null);

  useEffect(() => {
    fetchFullReport();
  }, []);

  const fetchFullReport = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await employeeAPI.getAllEmployeesReport();
      setReportData(res.data.data || {});
      setCounts(res.data.counts || {});
      setTotal(res.data.total || 0);
    } catch (error) {
      setError('Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  const getFilteredStatuses = () => {
    const statuses = Object.keys(reportData);
    if (selectedStatus === 'all') return statuses;
    return statuses.filter(s => s === selectedStatus);
  };

  const exportCSV = () => {
    const statuses = getFilteredStatuses();
    let csv = 'Status,First Name,Last Name,Gender,Email,Telephone,Department,Position\n';
    statuses.forEach(status => {
      (reportData[status] || []).forEach(emp => {
        csv += `"${status}","${emp.EmpFirstName || ''}","${emp.EmpLastName || ''}","${emp.EmpGender || ''}","${emp.EmpEmail || ''}","${emp.EmpTelephone || ''}","${emp.DepartmentName || ''}","${emp.PosName || ''}"\n`;
      });
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `HRMS_Report_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const generatePDF = async () => {
    if (!reportRef.current) return;
    setGeneratingPDF(true);
    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2, useCORS: true, logging: false,
        backgroundColor: '#ffffff',
        height: reportRef.current.scrollHeight,
        windowHeight: reportRef.current.scrollHeight
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      const pageHeight = pdf.internal.pageSize.getHeight();
      let heightLeft = pdfHeight;
      let position = 0;
      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
      heightLeft -= pageHeight;
      while (heightLeft > 0) {
        position = heightLeft - pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;
      }
      pdf.save(`HRMS_Report_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      setError('Failed to generate PDF');
    } finally {
      setGeneratingPDF(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="loading">
          <Loader size={20} className="spin" />
          <p>Loading report data...</p>
        </div>
      </div>
    );
  }

  const filteredStatuses = getFilteredStatuses();
  const hasData = filteredStatuses.some(s => (reportData[s] || []).length > 0);

  return (
    <div className="page">
      {/* Header */}
      <div className="page__header">
        <div>
          <h2>Employee Report</h2>
          <p>Workforce overview & status breakdown — {total} total employees</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button className="btn btn--secondary" onClick={fetchFullReport}>
            <RotateCcw size={16} /> Refresh
          </button>
          <button className="btn btn--primary" onClick={generatePDF} disabled={generatingPDF || !hasData}>
            <FileText size={16} /> {generatingPDF ? 'Generating...' : 'PDF'}
          </button>
          <button className="btn btn--accent" onClick={exportCSV} disabled={!hasData}>
            <FileSpreadsheet size={16} /> CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert--error">
          <AlertCircle size={16} /> <span>{error}</span>
          <button onClick={() => setError('')}>&times;</button>
        </div>
      )}

      {/* Status Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <div style={{ background: 'var(--white)', borderRadius: 'var(--radius)', padding: '1rem 1.15rem', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--gray-100)' }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '0.25rem' }}>Total</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--gray-900)' }}>{total}</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--gray-400)' }}>Employees</div>
        </div>
        {Object.entries(STATUS_CONFIG).map(([status, cfg]) => {
          const count = counts[status] || 0;
          const Icon = cfg.icon;
          return (
            <div key={status} style={{ background: 'var(--white)', borderRadius: 'var(--radius)', padding: '1rem 1.15rem', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--gray-100)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.25rem' }}>
                <Icon size={12} style={{ color: cfg.color }} />
                <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.3px' }}>{status}</span>
              </div>
              <div style={{ fontSize: '1.35rem', fontWeight: 800, color: cfg.color }}>{count}</div>
            </div>
          );
        })}
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: '0.65rem', marginBottom: '1.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', maxWidth: '220px', minWidth: '160px' }}>
          <Filter size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)', zIndex: 1 }} />
          <select className="filter-select" value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}>
            {STATUS_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
        {selectedStatus !== 'all' && (
          <span style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
            Showing <strong>{counts[selectedStatus] || 0}</strong> employee(s)
          </span>
        )}
      </div>

      {/* Report Content */}
      <div ref={reportRef}>
        {/* Report Title Banner */}
        {hasData && (
          <div style={{
            background: 'var(--primary-gradient)',
            borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0',
            padding: '1.75rem 2rem',
            marginBottom: '0',
            color: 'var(--white)'
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                  <BarChart3 size={22} />
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#fff', letterSpacing: '-0.3px' }}>
                    Employee Status Report
                  </h2>
                </div>
                <p style={{ fontSize: '0.85rem', opacity: 0.85, marginBottom: '0.5rem' }}>
                  DAB Enterprise LTD — Kigali, Rwanda
                </p>
                <p style={{ fontSize: '0.75rem', opacity: 0.65 }}>
                  Generated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              </div>
              <div style={{
                background: 'rgba(255,255,255,0.15)',
                borderRadius: 'var(--radius)',
                padding: '0.65rem 1rem',
                textAlign: 'center',
                minWidth: '80px'
              }}>
                <div style={{ fontSize: '0.6rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', opacity: 0.8 }}>Total</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, lineHeight: 1.1 }}>{total}</div>
                <div style={{ fontSize: '0.6rem', opacity: 0.7 }}>Employees</div>
              </div>
            </div>
          </div>
        )}

        {!hasData ? (
          <div className="empty-state" style={{ background: 'var(--white)', borderRadius: 'var(--radius)', padding: '3rem 2rem', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--gray-100)' }}>
            <BarChart3 size={36} style={{ color: 'var(--gray-300)', marginBottom: '0.75rem' }} />
            <h3>No data to display</h3>
            <p>No employees match the selected status filter.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filteredStatuses.map((status) => {
              const employees = reportData[status] || [];
              if (employees.length === 0) return null;
              const cfg = STATUS_CONFIG[status];
              const Icon = cfg?.icon || Users;

              return (
                <div key={status} style={{ background: 'var(--white)', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--gray-100)' }}>
                  {/* Status Header */}
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '0.65rem',
                    padding: '0.75rem 1.15rem',
                    background: cfg?.bg || 'var(--gray-50)',
                    borderBottom: '1px solid var(--gray-100)'
                  }}>
                    <Icon size={16} style={{ color: cfg?.color || 'var(--primary)' }} />
                    <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--gray-800)', flex: 1 }}>{status}</span>
                    <span style={{
                      display: 'inline-flex', padding: '0.15rem 0.5rem',
                      borderRadius: '50px', fontSize: '0.72rem', fontWeight: 600,
                      background: cfg?.color || 'var(--primary)', color: '#fff'
                    }}>
                      {employees.length}
                    </span>
                  </div>

                  {/* Table */}
                  <div className="table-container" style={{ border: 'none', boxShadow: 'none', borderRadius: 0 }}>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Employee Name</th>
                          <th>Gender</th>
                          <th>Telephone</th>
                          <th>Department</th>
                          <th>Position</th>
                        </tr>
                      </thead>
                      <tbody>
                        {employees.map((emp) => (
                          <tr key={emp.EmpID}>
                            <td>
                              <div className="user-cell">
                                <div className="user-cell__avatar">
                                  {`${emp.EmpFirstName?.charAt(0)}${emp.EmpLastName?.charAt(0)}`}
                                </div>
                                <div>
                                  <div className="user-cell__name">{emp.EmpFirstName} {emp.EmpLastName}</div>
                                  <div className="user-cell__email">{emp.EmpEmail || '-'}</div>
                                </div>
                              </div>
                            </td>
                            <td>{emp.EmpGender || '-'}</td>
                            <td>{emp.EmpTelephone || '-'}</td>
                            <td>{emp.DepartmentName || '-'}</td>
                            <td>{emp.PosName || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Total Footer */}
        {total > 0 && (
          <div style={{
            marginTop: '1.25rem', padding: '1.15rem', borderRadius: 'var(--radius)',
            background: 'var(--primary-gradient)', textAlign: 'center', color: 'var(--white)',
            boxShadow: '0 3px 16px rgba(4, 120, 87, 0.3)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Users size={22} style={{ opacity: 0.9 }} />
              <span style={{ fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.8px', textTransform: 'uppercase' }}>
                Total Employees
              </span>
              <span style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.5px' }}>{total}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
