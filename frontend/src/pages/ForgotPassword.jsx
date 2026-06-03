// =============================================
// Forgot Password Page
// 3-Step flow: Username → Security Question → New Password
// =============================================

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { Users, AlertCircle, Loader, LogIn, ShieldQuestion, ArrowLeft, CheckCircle2, KeyRound } from 'lucide-react';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('');
  const [securityQuestion, setSecurityQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  // Validation errors
  const [validationErrors, setValidationErrors] = useState({});

  const validateStep1 = () => {
    const errors = {};
    if (!username.trim()) errors.username = 'Username is required';
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep3 = () => {
    const errors = {};
    if (!newPassword) errors.newPassword = 'New password is required';
    else if (newPassword.length < 4) errors.newPassword = 'Password must be at least 4 characters';
    if (newPassword !== confirmPassword) errors.confirmPassword = 'Passwords do not match';
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleGetQuestion = async (e) => {
    e.preventDefault();
    if (!validateStep1()) return;

    setLoading(true);
    setError('');
    try {
      const res = await authAPI.getSecurityQuestion(username);
      setSecurityQuestion(res.data.question);
      setStep(2);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to find username');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAnswer = async (e) => {
    e.preventDefault();
    if (!answer.trim()) {
      setError('Please enter your answer');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await authAPI.verifySecurityAnswer(username, answer);
      setStep(3);
      setSuccess('Answer verified! Set your new password.');
    } catch (error) {
      setError(error.response?.data?.message || 'Incorrect answer');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!validateStep3()) return;

    setLoading(true);
    setError('');
    try {
      await authAPI.resetPassword(username, newPassword);
      setSuccess('Password reset successful! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-form-wrapper">
          {/* Branding */}
          <div className="login-brand-header">
            <div className="login-brand-icon">
              <ShieldQuestion size={22} />
            </div>
            <div>
              <h2 className="login-brand-name">HRMS</h2>
              <p className="login-brand-sub">DAB Enterprise LTD</p>
            </div>
          </div>

          {/* Step indicator */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', alignItems: 'center' }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%',
              background: step >= 1 ? 'var(--primary)' : 'var(--gray-200)',
              color: step >= 1 ? 'white' : 'var(--gray-500)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.75rem', fontWeight: 700
            }}>1</div>
            <div style={{ flex: 1, height: 2, background: step >= 2 ? 'var(--primary)' : 'var(--gray-200)', borderRadius: 1 }}></div>
            <div style={{
              width: 28, height: 28, borderRadius: '50%',
              background: step >= 2 ? 'var(--primary)' : 'var(--gray-200)',
              color: step >= 2 ? 'white' : 'var(--gray-500)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.75rem', fontWeight: 700
            }}>2</div>
            <div style={{ flex: 1, height: 2, background: step >= 3 ? 'var(--primary)' : 'var(--gray-200)', borderRadius: 1 }}></div>
            <div style={{
              width: 28, height: 28, borderRadius: '50%',
              background: step >= 3 ? 'var(--primary)' : 'var(--gray-200)',
              color: step >= 3 ? 'white' : 'var(--gray-500)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.75rem', fontWeight: 700
            }}>3</div>
          </div>

          <h2 className="login-welcome" style={{ fontSize: '1.2rem' }}>
            {step === 1 && 'Forgot Password'}
            {step === 2 && 'Security Question'}
            {step === 3 && 'Reset Password'}
          </h2>
          <p className="login-subtitle">
            {step === 1 && 'Enter your username to verify your identity.'}
            {step === 2 && 'Answer the security question below.'}
            {step === 3 && 'Choose a new password for your account.'}
          </p>

          {error && (
            <div className="alert alert--error">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="alert" style={{ background: 'var(--success-light)', color: 'var(--success)', border: '1px solid #a7f3d0' }}>
              <CheckCircle2 size={16} />
              <span>{success}</span>
            </div>
          )}

          {/* Step 1: Username */}
          {step === 1 && (
            <form className="login-form" onSubmit={handleGetQuestion}>
              <div className="form-group">
                <label htmlFor="username">Username</label>
                <input
                  type="text"
                  id="username"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => { setUsername(e.target.value); setError(''); setValidationErrors({}); }}
                  style={validationErrors.username ? { borderColor: 'var(--danger)' } : {}}
                  autoFocus
                />
                {validationErrors.username && (
                  <small style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>{validationErrors.username}</small>
                )}
              </div>
              <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
                {loading ? <><Loader size={16} className="spin" /> Verifying...</> : <><Users size={16} /> Find Account</>}
              </button>
              <button type="button" className="btn btn--ghost btn--full" style={{ marginTop: '0.5rem' }} onClick={() => navigate('/login')}>
                <ArrowLeft size={16} /> Back to Login
              </button>
            </form>
          )}

          {/* Step 2: Security Question */}
          {step === 2 && (
            <form className="login-form" onSubmit={handleVerifyAnswer}>
              <div className="form-group">
                <label>Security Question</label>
                <div style={{
                  padding: '0.75rem 1rem',
                  background: 'var(--gray-50)',
                  border: '1.5px solid var(--gray-200)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.9rem',
                  color: 'var(--gray-700)',
                  fontWeight: 500
                }}>
                  {securityQuestion}
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="answer">Your Answer</label>
                <input
                  type="text"
                  id="answer"
                  placeholder="Type your answer"
                  value={answer}
                  onChange={(e) => { setAnswer(e.target.value); setError(''); }}
                  autoFocus
                />
              </div>
              <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
                {loading ? <><Loader size={16} className="spin" /> Verifying...</> : <><CheckCircle2 size={16} /> Verify Answer</>}
              </button>
              <button type="button" className="btn btn--ghost btn--full" style={{ marginTop: '0.5rem' }} onClick={() => setStep(1)}>
                <ArrowLeft size={16} /> Try Different Username
              </button>
            </form>
          )}

          {/* Step 3: New Password */}
          {step === 3 && (
            <form className="login-form" onSubmit={handleResetPassword}>
              <div className="form-group">
                <label htmlFor="newPassword">New Password</label>
                <input
                  type="password"
                  id="newPassword"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => { setNewPassword(e.target.value); setError(''); setValidationErrors({}); }}
                  style={validationErrors.newPassword ? { borderColor: 'var(--danger)' } : {}}
                  autoFocus
                />
                {validationErrors.newPassword && (
                  <small style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>{validationErrors.newPassword}</small>
                )}
              </div>
              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <input
                  type="password"
                  id="confirmPassword"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); setError(''); setValidationErrors({}); }}
                  style={validationErrors.confirmPassword ? { borderColor: 'var(--danger)' } : {}}
                />
                {validationErrors.confirmPassword && (
                  <small style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>{validationErrors.confirmPassword}</small>
                )}
              </div>
              <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
                {loading ? <><Loader size={16} className="spin" /> Resetting...</> : <><KeyRound size={16} /> Reset Password</>}
              </button>
              <button type="button" className="btn btn--ghost btn--full" style={{ marginTop: '0.5rem' }} onClick={() => navigate('/login')}>
                <ArrowLeft size={16} /> Back to Login
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
