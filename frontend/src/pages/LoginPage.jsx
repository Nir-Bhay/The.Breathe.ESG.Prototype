import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('admin@breatheesg.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password) {
      setError('Please provide both your corporate email and password.');
      setLoading(false);
      return;
    }

    try {
      const result = await login(email, password);
      if (result.success) {
        navigate('/');
      } else {
        setError(result.error || 'Invalid credentials. Try using the quick-fill option.');
      }
    } catch (err) {
      setError('A system error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-container">
      {/* Blurred background circles */}
      <div className="glass-glow-bg">
        <div className="glow-circle glow-1"></div>
        <div className="glow-circle glow-2"></div>
      </div>

      <div className="login-card-wrapper">
        <div className="login-brand-header">
          <div className="brand-logo">B</div>
          <h2>Breathe <span>ESG</span></h2>
          <p>Enterprise Sustainability Footprint Ledger</p>
        </div>

        <div className="glass-card login-card">
          <h3>Sign In</h3>
          <p className="card-subtitle">Access your organization's carbon footprint tracker</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label className="form-label">Corporate Email</label>
              <input
                type="email"
                className="form-control"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary login-submit-btn" disabled={loading}>
              {loading ? 'Authenticating...' : 'Secure Login'}
            </button>
          </form>

          {/* Quick-fill helper for developer testing */}
          <div className="quick-credentials-widget">
            <h4>Quick Access (Auditing Account)</h4>
            <p>Click below to prefill standard credentials:</p>
            <button
              type="button"
              className="btn btn-secondary btn-sm prefill-btn"
              onClick={() => {
                setEmail('admin@breatheesg.com');
                setPassword('password123');
              }}
            >
              Prefill Admin Account
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .login-page-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--bg-primary);
          padding: 24px;
          position: relative;
        }

        .login-card-wrapper {
          width: 100%;
          max-width: 440px;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .login-brand-header {
          text-align: center;
        }

        .brand-logo {
          background: linear-gradient(135deg, var(--accent-emerald) 0%, #059669 100%);
          color: #051A10;
          font-weight: 800;
          font-size: 1.8rem;
          width: 54px;
          height: 54px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 12px;
          box-shadow: 0 8px 24px rgba(16, 185, 129, 0.25);
        }

        .login-brand-header h2 {
          font-size: 1.6rem;
          font-weight: 800;
          letter-spacing: -0.03em;
        }

        .login-brand-header h2 span {
          color: var(--accent-emerald);
        }

        .login-brand-header p {
          color: var(--text-secondary);
          font-size: 0.88rem;
          margin-top: 4px;
        }

        .login-card {
          padding: 36px 32px;
        }

        .login-card h3 {
          font-size: 1.3rem;
          font-weight: 700;
          margin-bottom: 4px;
        }

        .card-subtitle {
          color: var(--text-secondary);
          font-size: 0.85rem;
          margin-bottom: 24px;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .login-submit-btn {
          width: 100%;
          margin-top: 12px;
          padding: 12px;
        }

        .quick-credentials-widget {
          margin-top: 24px;
          padding-top: 20px;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
        }

        .quick-credentials-widget h4 {
          font-size: 0.8rem;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 6px;
        }

        .quick-credentials-widget p {
          font-size: 0.78rem;
          color: var(--text-muted);
          margin-bottom: 12px;
        }

        .prefill-btn {
          width: 100%;
          font-size: 0.8rem;
        }
      `}</style>
    </div>
  );
};

export default LoginPage;
