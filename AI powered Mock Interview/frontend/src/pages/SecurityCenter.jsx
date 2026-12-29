
import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import './SecurityCenter.css';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import {
  FiShield,
  FiMonitor,
  FiLock,
  FiActivity,
  FiCheckCircle,
  FiAlertTriangle,
  FiClock,
  FiLogOut
} from 'react-icons/fi';
import './SecurityCenter.css';

export default function SecurityCenter() {
  const { logout } = useAuth();

  const [sessions, setSessions] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [changingPassword, setChangingPassword] = useState(false);
  const [revoking, setRevoking] = useState(false);

  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: ''
  });

  useEffect(() => {
    let active = true;

    const loadSecurityDetails = async () => {
      try {
        setLoading(true);

        const [sessionsResponse, historyResponse] = await Promise.all([
          api.get('/auth/sessions'),
          api.get('/auth/activity')
        ]);

        if (!active) return;

        setSessions(sessionsResponse.data.sessions || []);
        setHistory(historyResponse.data.history || []);
      } catch (error) {
        if (!active) return;

        toast.error(
          error.response?.data?.error ||
          'Could not load security details.'
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSecurityDetails();

    return () => {
      active = false;
    };
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (form.newPassword.length < 10) {
      toast.error('New password must contain at least 10 characters.');
      return;
    }

    setChangingPassword(true);

    try {
      await api.put('/auth/password', form);

      toast.success('Password updated. Please sign in again.');

      await logout();
      window.location.href = '/login';
    } catch (error) {
      toast.error(
        error.response?.data?.error ||
        'Password update failed.'
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const handleRevokeSession = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to revoke the active session? You will be signed out.'
    );

    if (!confirmed) return;

    setRevoking(true);

    try {
      await api.delete('/auth/sessions');

      toast.success('Session revoked successfully.');

      await logout();
      window.location.href = '/login';
    } catch (error) {
      toast.error(
        error.response?.data?.error ||
        'Could not revoke session.'
      );
    } finally {
      setRevoking(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Date unavailable';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable';
    }

    return parsedDate.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  if (loading) {
    return (
      <div className="security-center">
        <div className="security-loading">
          <div className="security-spinner"></div>
          <p>Loading your security information...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="security-center">
      {/* Page Heading */}
      <div className="security-page-heading">
        <div className="security-heading-icon">
          <FiShield />
        </div>

        <div>
          <h1>Security Center</h1>
          <p>
            Manage your account security, active sessions and login activity.
          </p>
        </div>
      </div>

      {/* Active Sessions */}
      <section className="security-card">
        <div className="security-section-heading">
          <div className="security-section-icon">
            <FiMonitor />
          </div>

          <div>
            <h2>Active sessions</h2>
            <p>Monitor devices currently connected to your account.</p>
          </div>

          <span className="security-count">
            {sessions.length} {sessions.length === 1 ? 'Session' : 'Sessions'}
          </span>
        </div>

        {sessions.length > 0 ? (
          <div className="security-session-list">
            {sessions.map((session, index) => (
              <div
                className="security-session-item"
                key={session._id || session.id || index}
              >
                <div className="security-item-icon">
                  <FiMonitor />
                </div>

                <div className="security-item-content">
                  <h3>{session.device || 'Unknown device'}</h3>

                  <p>
                    IP Address: {session.ip || 'Unavailable'}
                  </p>

                  <span className="security-current-badge">
                    <FiCheckCircle />
                    Current session
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="security-empty-state">
            <FiMonitor />
            <h3>No active sessions found</h3>
            <p>Your active sessions will appear here.</p>
          </div>
        )}

        {sessions.length > 0 && (
          <div className="security-card-footer">
            <button
              type="button"
              className="security-button security-danger-button"
              onClick={handleRevokeSession}
              disabled={revoking}
            >
              <FiLogOut />
              {revoking ? 'Revoking session...' : 'Revoke active session'}
            </button>
          </div>
        )}
      </section>

      {/* Update Password */}
      <section className="security-card">
        <div className="security-section-heading">
          <div className="security-section-icon">
            <FiLock />
          </div>

          <div>
            <h2>Update password</h2>
            <p>
              Keep your account protected with a strong password.
            </p>
          </div>
        </div>

        <form
          className="security-password-form"
          onSubmit={handlePasswordChange}
        >
          <div className="security-input-group">
            <label htmlFor="currentPassword">
              Current password
            </label>

            <input
              id="currentPassword"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your current password"
              value={form.currentPassword}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="security-input-group">
            <label htmlFor="newPassword">
              New password
            </label>

            <input
              id="newPassword"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Create a strong new password"
              value={form.newPassword}
              onChange={handleInputChange}
              minLength={10}
              required
            />

            <small>
              Minimum 10 characters, including uppercase, lowercase,
              number and special character.
            </small>
          </div>

          <button
            type="submit"
            className="security-button security-primary-button"
            disabled={changingPassword}
          >
            <FiLock />
            {changingPassword ? 'Updating password...' : 'Update password'}
          </button>
        </form>
      </section>

      {/* Login Activity */}
      <section className="security-card">
        <div className="security-section-heading">
          <div className="security-section-icon">
            <FiActivity />
          </div>

          <div>
            <h2>Login activity</h2>
            <p>
              Review recent successful and unsuccessful login attempts.
            </p>
          </div>

          <span className="security-count">
            {history.length} Records
          </span>
        </div>

        {history.length > 0 ? (
          <div className="security-activity-list">
            {history.map((item, index) => (
              <div
                className="security-activity-item"
                key={item._id || item.id || index}
              >
                <div
                  className={`security-activity-icon ${
                    item.success ? 'activity-success' : 'activity-warning'
                  }`}
                >
                  {item.success ? <FiCheckCircle /> : <FiAlertTriangle />}
                </div>

                <div className="security-activity-content">
                  <div className="security-activity-top">
                    <h3>
                      {item.success ? 'Successful login' : 'Failed login attempt'}
                    </h3>

                    <span
                      className={`security-status ${
                        item.success ? 'success' : 'warning'
                      }`}
                    >
                      {item.success ? 'Successful' : 'Failed'}
                    </span>
                  </div>

                  <p>{item.detail || 'Login activity recorded'}</p>

                  <div className="security-activity-meta">
                    <span>
                      <FiClock />
                      {formatDate(item.at)}
                    </span>

                    <span>
                      IP: {item.ip || 'Unavailable'}
                    </span>
                  </div>

                  {item.userAgent && (
                    <p className="security-device-info">
                      {item.userAgent}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="security-empty-state">
            <FiActivity />
            <h3>No login activity available</h3>
            <p>Your recent login records will appear here.</p>
          </div>
        )}
      </section>

      <p className="security-footer-note">
        <FiShield />
        Your account security matters. Never share your password or
        verification codes with anyone.
      </p>
    </main>
  );
}
