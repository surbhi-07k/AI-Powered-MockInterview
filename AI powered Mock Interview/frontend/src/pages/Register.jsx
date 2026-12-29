import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FiUser, FiMail, FiLock, FiArrowRight, FiUserPlus, FiShield } from 'react-icons/fi';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, email, password, confirmPassword } = formData;

    if (!name || !email || !password || !confirmPassword) {
      setError('Please fill in all required fields');
      return;
    }

    if (password.length < 10 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
      setError('Use 10+ characters with uppercase, lowercase, number and special character');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const registration = await register(name, email, password);
      if (registration.developmentVerificationToken) {
        navigate(`/verify-email?token=${registration.developmentVerificationToken}`);
      } else {
        navigate('/login', { state: { email, justRegistered: true } });
      }
    } catch (err) {
      const isAlreadyRegistered =
        err.response?.data?.alreadyRegistered ||
        (err.response?.data?.error && err.response?.data?.error.toLowerCase().includes('already registered'));

      if (isAlreadyRegistered) {
        toast.info('You are already registered! Redirecting to login...');
        navigate('/login', { state: { email, alreadyRegistered: true } });
        return;
      }

      const msg = err.response?.data?.message || err.response?.data?.error || 'Registration failed. Please try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Decorative Orbs */}
      <div className="auth-orb orb-left"></div>
      <div className="auth-orb orb-right"></div>

      <div className="auth-container">
        <div className="glass-card auth-card animate-fadeInUp">
          <div className="auth-header">
            <div className="auth-icon-badge">
              <FiUserPlus />
            </div>
            <h1 className="auth-title">Create Account</h1>
            <p className="auth-subtitle">Start practicing with our adaptive AI interview engine</p>
          </div>

          {error && (
            <div className="auth-alert error-alert">
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="label" htmlFor="name">Full Name</label>
              <div className="input-with-icon">
                <FiUser className="input-icon" />
                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="Alex Mercer"
                  value={formData.name}
                  onChange={handleChange}
                  className="input-field pl-icon"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="label" htmlFor="email">Email Address</label>
              <div className="input-with-icon">
                <FiMail className="input-icon" />
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="alex@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="input-field pl-icon"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="label" htmlFor="password">Password</label>
              <div className="input-with-icon">
                <FiLock className="input-icon" />
                <input
                  id="password"
                  type="password"
                  name="password"
                  placeholder="10+ chars, uppercase, lowercase, number, symbol"
                  value={formData.password}
                  onChange={handleChange}
                  className="input-field pl-icon"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="label" htmlFor="confirmPassword">Confirm Password</label>
              <div className="input-with-icon">
                <FiShield className="input-icon" />
                <input
                  id="confirmPassword"
                  type="password"
                  name="confirmPassword"
                  placeholder="Re-enter password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="input-field pl-icon"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary auth-submit-btn"
            >
              {submitting ? (
                <>
                  <div className="loading-spinner" style={{ width: '18px', height: '18px', borderWidth: '2px' }}></div>
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <FiArrowRight />
                </>
              )}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              Already have an account?{' '}
              <Link to="/login" className="auth-link">
                Sign in instead
              </Link>
            </p>
          </div>
        </div>
      </div>

      <style>{`
        .auth-page {
          min-height: calc(100vh - 70px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2.5rem 1.5rem;
          position: relative;
          overflow: hidden;
        }

        .auth-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(120px);
          opacity: 0.25;
          pointer-events: none;
        }

        .orb-left {
          width: 420px;
          height: 420px;
          background: #6366f1;
          top: 15%;
          left: -120px;
        }

        .orb-right {
          width: 400px;
          height: 400px;
          background: #06b6d4;
          bottom: 10%;
          right: -100px;
        }

        .auth-container {
          width: 100%;
          max-width: 480px;
          position: relative;
          z-index: 1;
        }

        .auth-card {
          padding: 2.75rem 2.25rem;
          border: 1px solid rgba(99, 102, 241, 0.25);
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4), var(--shadow-glow);
        }

        .auth-header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .auth-icon-badge {
          width: 52px;
          height: 52px;
          border-radius: var(--radius-md);
          background: rgba(99, 102, 241, 0.15);
          color: var(--primary);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          margin-bottom: 1rem;
        }

        .auth-title {
          font-family: 'Outfit', sans-serif;
          font-size: 1.85rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 0.5rem;
        }

        .auth-subtitle {
          color: var(--text-secondary);
          font-size: 0.92rem;
        }

        .auth-alert {
          padding: 0.75rem 1rem;
          border-radius: var(--radius-sm);
          font-size: 0.88rem;
          margin-bottom: 1.5rem;
        }

        .error-alert {
          background: rgba(239, 68, 68, 0.15);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #fca5a5;
        }

        .auth-form {
          display: flex;
          flex-direction: column;
          gap: 1.2rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
        }

        .input-with-icon {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon {
          position: absolute;
          left: 1rem;
          color: var(--text-muted);
          font-size: 1.1rem;
          pointer-events: none;
        }

        .pl-icon {
          padding-left: 2.75rem;
        }

        .auth-submit-btn {
          width: 100%;
          margin-top: 0.75rem;
          padding: 0.85rem;
          font-size: 1rem;
        }

        .auth-footer {
          margin-top: 2rem;
          text-align: center;
          font-size: 0.9rem;
          color: var(--text-secondary);
          border-top: 1px solid var(--glass-border);
          padding-top: 1.5rem;
        }

        .auth-link {
          color: var(--primary);
          text-decoration: none;
          font-weight: 600;
          transition: var(--transition);
        }

        .auth-link:hover {
          color: #a5b4fc;
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
};

export default Register;
