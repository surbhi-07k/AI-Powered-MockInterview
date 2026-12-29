import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FiMail, FiLock, FiArrowRight, FiLogIn, FiCheckCircle, FiUserPlus, FiAlertCircle } from 'react-icons/fi';

const Login = () => {
  const location = useLocation();
  const [formData, setFormData] = useState({
    email: location.state?.email || '',
    password: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notRegistered, setNotRegistered] = useState(false);
  const [infoMessage, setInfoMessage] = useState(
    location.state?.justRegistered
      ? 'Account created successfully! Please sign in with your credentials.'
      : location.state?.alreadyRegistered
      ? 'This email is already registered. Please sign in below.'
      : ''
  );

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const from = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (location.state?.email) {
      setFormData((prev) => ({ ...prev, email: location.state.email }));
    }
  }, [location.state]);

  useEffect(() => {
  if (!infoMessage) return;

  const timer = setTimeout(() => {
    setInfoMessage('');
  }, 3000);

  return () => clearTimeout(timer);
}, [infoMessage]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (error) setError('');
    if (notRegistered) setNotRegistered(false);
  };

  
const handleSubmit = async (e) => {
  e.preventDefault();

  if (!formData.email || !formData.password) {
    setError('Please fill in both email and password');
    return;
  }

  // Clear previous registration notifications
  toast.dismiss('registration-success');
  toast.dismiss();

  setSubmitting(true);
  setError('');
  setInfoMessage('');
  setNotRegistered(false);

  try {
    await login(formData.email, formData.password);

    // Clear any remaining notifications
    toast.dismiss();

    toast.success('Welcome back! Logged in successfully.', {
      toastId: 'login-success',
      autoClose: 2000,
      closeOnClick: true,
      pauseOnHover: false,
      pauseOnFocusLoss: false,
    });

    setTimeout(() => {
      toast.dismiss('login-success');
    }, 2500);

    navigate(from, { replace: true });
  } catch (err) {
    const isNotRegistered =
      err.response?.data?.notRegistered ||
      err.response?.status === 404 ||
      (err.response?.data?.error &&
        err.response.data.error.toLowerCase().includes('register first'));

    if (isNotRegistered) {
      setNotRegistered(true);
      setError('No account found with this email. Please register first.');
      toast.error('Account not registered. Please register first.');
    } else {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Invalid credentials. Please try again.';

      setError(msg);
      toast.error(msg);
    }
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
              <FiLogIn />
            </div>
            <h1 className="auth-title">Welcome Back</h1>
            <p className="auth-subtitle">Sign in to resume your adaptive interview training</p>
          </div>

          {infoMessage && (
            <div className="auth-alert success-alert animate-fadeIn">
              <FiCheckCircle className="alert-icon" />
              <span>{infoMessage}</span>
            </div>
          )}

          {error && (
            <div className="auth-alert error-alert animate-fadeIn">
              <FiAlertCircle className="alert-icon" />
              <div className="alert-content">
                <span>{error}</span>
                {notRegistered && (
                  <div className="alert-action-row">
                    <Link
                      to="/register"
                      state={{ email: formData.email }}
                      className="btn-primary alert-register-btn"
                    >
                      <FiUserPlus />
                      <span>Register This Account Now</span>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="label" htmlFor="email">Email Address</label>
              <div className="input-with-icon">
                <FiMail className="input-icon" />
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="input-field pl-icon"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <div className="password-label-row">
                <label className="label" htmlFor="password">Password</label>
              </div>
              <div className="input-with-icon">
                <FiLock className="input-icon" />
                <input
                  id="password"
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className="input-field pl-icon"
                  required
                />
              </div>
            </div>

            <div style={{display:'flex',justifyContent:'space-between',margin:'8px 0 14px'}}><Link to="/forgot-password" className="auth-link">Forgot password?</Link><button type="button" className="auth-link" style={{background:'none',border:0,cursor:'pointer'}} onClick={async()=>{try{const r=await (await import('../api/axios')).default.post('/auth/resend-verification',{email:formData.email});toast.success(r.data.developmentVerificationToken ? `Development verification token: ${r.data.developmentVerificationToken}` : 'Verification email sent if the account needs it.');}catch(e){toast.error(e.response?.data?.error||'Could not resend verification');}}}>Resend verification</button></div>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary auth-submit-btn"
            >
              {submitting ? (
                <>
                  <div className="loading-spinner" style={{ width: '18px', height: '18px', borderWidth: '2px' }}></div>
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <FiArrowRight />
                </>
              )}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              Don't have an account yet?{' '}
              <Link to="/register" state={{ email: formData.email }} className="auth-link">
                Register now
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
          padding: 2rem 1.5rem;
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
          width: 400px;
          height: 400px;
          background: #6366f1;
          top: 20%;
          left: -100px;
        }

        .orb-right {
          width: 380px;
          height: 380px;
          background: #8b5cf6;
          bottom: 15%;
          right: -100px;
        }

        .auth-container {
          width: 100%;
          max-width: 460px;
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
          padding: 0.85rem 1.15rem;
          border-radius: var(--radius-sm);
          font-size: 0.88rem;
          margin-bottom: 1.5rem;
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
        }

        .alert-icon {
          font-size: 1.25rem;
          flex-shrink: 0;
          margin-top: 0.1rem;
        }

        .alert-content {
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
          width: 100%;
        }

        .success-alert {
          background: rgba(16, 185, 129, 0.12);
          border: 1px solid rgba(16, 185, 129, 0.35);
          color: #6ee7b7;
        }

        .error-alert {
          background: rgba(239, 68, 68, 0.15);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #fca5a5;
        }

        .alert-action-row {
          margin-top: 0.35rem;
        }

        .alert-register-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.5rem 1rem;
          font-size: 0.85rem;
          background: var(--primary);
          color: white;
          border-radius: var(--radius-sm);
          text-decoration: none;
          font-weight: 600;
        }

        .auth-form {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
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

export default Login;
