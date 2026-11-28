import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAnalytics } from '../api/analytics';
import DifficultyMeter from '../components/DifficultyMeter';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  FiPlay, 
  FiUploadCloud, 
  FiBarChart2, 
  FiAward, 
  FiTarget, 
  FiZap, 
  FiCheckCircle, 
  FiClock, 
  FiArrowRight,
  FiCalendar,
  FiBookOpen
} from 'react-icons/fi';

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const res = await getAnalytics();
        setData(res.data?.data || res.data || {});
      } catch (err) {
        console.error('Failed to load analytics:', err);
        setError('Could not load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen={false} message="Loading your dashboard..." />;
  }

  const totalInterviews = data?.totalInterviews ?? data?.overview?.totalInterviews ?? 0;
  const averageScore = data?.averageScore ?? data?.overview?.averageScore ?? 0;
  const bestTopic = data?.bestTopic ?? data?.overview?.bestTopic ?? 'N/A';
  const currentStreak = data?.currentStreak ?? data?.overview?.currentStreak ?? 0;
  const recentInterviews = data?.recentInterviews || data?.recent || [];

  return (
    <div className="dashboard-page container">
      {/* Header Greeting */}
      <div className="dashboard-header animate-fadeInUp">
        <div>
          <span className="badge badge-primary">Candidate Dashboard</span>
          <h1 className="welcome-title">
            Welcome back, <span className="gradient-text">{user?.name || 'Engineer'}</span> 👋
          </h1>
          <p className="welcome-subtitle">
            Ready to test your knowledge today? Choose a quick action or review your recent performance.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="quick-actions">
          <Link to="/interview/setup" className="btn-primary">
            <FiPlay />
            <span>Start New Interview</span>
          </Link>
          <Link to="/resume" className="btn-secondary">
            <FiUploadCloud />
            <span>Upload Resume</span>
          </Link>
          <Link to="/analytics" className="btn-secondary">
            <FiBarChart2 />
            <span>View Analytics</span>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-cards-grid animate-fadeInUp">
        <div className="glass-card stat-card">
          <div className="stat-card-icon icon-indigo">
            <FiTarget />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-label">Total Interviews</span>
            <h3 className="stat-card-value">{totalInterviews}</h3>
          </div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-card-icon icon-emerald">
            <FiAward />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-label">Average Score</span>
            <h3 className="stat-card-value">
              {Number(averageScore).toFixed(1)}
              <span className="stat-denom">/10</span>
            </h3>
          </div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-card-icon icon-cyan">
            <FiBookOpen />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-label">Best Topic</span>
            <h3 className="stat-card-value topic-value">{bestTopic}</h3>
          </div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-card-icon icon-amber">
            <FiZap />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-label">Current Streak</span>
            <h3 className="stat-card-value">
              {currentStreak} <span className="stat-denom">{currentStreak === 1 ? 'Day' : 'Days'}</span>
            </h3>
          </div>
        </div>
      </div>

      {/* Recent Interviews Section */}
      <div className="recent-section animate-fadeInUp">
        <div className="section-title-row">
          <div>
            <h2 className="section-title">Recent Interviews</h2>
            <p className="section-subtitle">Your latest adaptive interview sessions</p>
          </div>
          {recentInterviews.length > 0 && (
            <Link to="/history" className="view-all-link">
              <span>View All</span>
              <FiArrowRight />
            </Link>
          )}
        </div>

        {recentInterviews.length === 0 ? (
          <div className="glass-card empty-state-card">
            <div className="empty-state-icon">
              <FiClock />
            </div>
            <h3 className="empty-state-title">No Interviews Completed Yet</h3>
            <p className="empty-state-desc">
              Take your first adaptive interview session to get an instant evaluation, 
              personalized skill breakdown, and strength analysis.
            </p>
            <div className="empty-cta-group">
              <Link to="/interview/setup" className="btn-primary">
                <FiPlay />
                <span>Start Your First Interview</span>
              </Link>
              <Link to="/resume" className="btn-secondary">
                <FiUploadCloud />
                <span>Upload Resume First</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="recent-interviews-list">
            {recentInterviews.slice(0, 3).map((item) => {
              const id = item._id || item.id;
              const isCompleted = item.status === 'completed';
              const dateStr = item.createdAt
                ? new Date(item.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : 'Recently';

              return (
                <div key={id} className="glass-card interview-row-card">
                  <div className="interview-info-main">
                    <div className="interview-topic-badge">
                      <span className="badge badge-primary">{item.topic || 'General Technical'}</span>
                      <span className={`badge ${isCompleted ? 'badge-success' : 'badge-warning'}`}>
                        {item.status || 'Active'}
                      </span>
                    </div>
                    <div className="interview-meta-items">
                      <span className="meta-item">
                        <FiCalendar /> {dateStr}
                      </span>
                      <span className="meta-item">
                        <FiTarget /> {item.totalQuestions || item.questions?.length || 0} Questions
                      </span>
                    </div>
                  </div>

                  <div className="interview-metrics">
                    <div className="metric-box">
                      <span className="metric-title">Difficulty</span>
                      <DifficultyMeter level={item.difficulty || 2} showLabel={false} size="sm" />
                    </div>

                    <div className="metric-box">
                      <span className="metric-title">Score</span>
                      <div className="score-badge-val">
                        {item.overallScore !== undefined && item.overallScore !== null
                          ? `${Number(item.overallScore).toFixed(1)}/10`
                          : 'In Progress'}
                      </div>
                    </div>

                    <div className="interview-action">
                      <Link
                        to={isCompleted ? `/interview/${id}/report` : `/interview/${id}`}
                        className="btn-secondary compact-btn"
                      >
                        {isCompleted ? 'View Report' : 'Resume'}
                        <FiArrowRight />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        .dashboard-page {
          padding-top: 2rem;
          padding-bottom: 4rem;
        }

        .dashboard-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1.5rem;
          margin-bottom: 2.5rem;
        }

        .welcome-title {
          font-family: 'Outfit', sans-serif;
          font-size: 2.25rem;
          font-weight: 800;
          color: var(--text-primary);
          margin-top: 0.5rem;
          margin-bottom: 0.4rem;
        }

        .welcome-subtitle {
          color: var(--text-secondary);
          font-size: 1rem;
          max-width: 600px;
        }

        .quick-actions {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          flex-wrap: wrap;
        }

        /* Stats Cards */
        .stats-cards-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.25rem;
          margin-bottom: 3rem;
        }

        .stat-card {
          padding: 1.5rem;
          display: flex;
          align-items: center;
          gap: 1.25rem;
          transition: var(--transition);
        }

        .stat-card:hover {
          transform: translateY(-3px);
          border-color: rgba(99, 102, 241, 0.4);
        }

        .stat-card-icon {
          width: 50px;
          height: 50px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.4rem;
          flex-shrink: 0;
        }

        .icon-indigo {
          background: rgba(99, 102, 241, 0.15);
          color: var(--primary);
        }

        .icon-emerald {
          background: rgba(16, 185, 129, 0.15);
          color: var(--accent-2);
        }

        .icon-cyan {
          background: rgba(6, 182, 212, 0.15);
          color: var(--accent);
        }

        .icon-amber {
          background: rgba(245, 158, 11, 0.15);
          color: var(--warning);
        }

        .stat-card-content {
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .stat-card-label {
          font-size: 0.8rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          font-weight: 600;
          margin-bottom: 0.25rem;
        }

        .stat-card-value {
          font-family: 'Outfit', sans-serif;
          font-size: 1.8rem;
          font-weight: 800;
          color: var(--text-primary);
        }

        .topic-value {
          font-size: 1.25rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .stat-denom {
          font-size: 0.95rem;
          color: var(--text-muted);
          font-weight: 500;
          margin-left: 3px;
        }

        /* Recent Section */
        .section-title-row {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          margin-bottom: 1.25rem;
        }

        .view-all-link {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          color: var(--primary);
          text-decoration: none;
          font-size: 0.9rem;
          font-weight: 600;
          transition: var(--transition);
        }

        .view-all-link:hover {
          color: #a5b4fc;
          transform: translateX(3px);
        }

        .empty-state-card {
          padding: 3.5rem 2rem;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          max-width: 650px;
          margin: 0 auto;
        }

        .empty-state-icon {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          background: rgba(99, 102, 241, 0.1);
          color: var(--primary);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2rem;
          margin-bottom: 1.25rem;
        }

        .empty-state-title {
          font-family: 'Outfit', sans-serif;
          font-size: 1.4rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }

        .empty-state-desc {
          color: var(--text-secondary);
          font-size: 0.95rem;
          line-height: 1.5;
          margin-bottom: 2rem;
          max-width: 480px;
        }

        .empty-cta-group {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
          justify-content: center;
        }

        /* Recent Interviews List */
        .recent-interviews-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .interview-row-card {
          padding: 1.25rem 1.75rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1.5rem;
          transition: var(--transition);
        }

        .interview-row-card:hover {
          border-color: rgba(99, 102, 241, 0.4);
          transform: translateY(-2px);
        }

        .interview-info-main {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .interview-topic-badge {
          display: flex;
          align-items: center;
          gap: 0.6rem;
        }

        .interview-meta-items {
          display: flex;
          align-items: center;
          gap: 1.25rem;
          color: var(--text-muted);
          font-size: 0.82rem;
        }

        .meta-item {
          display: flex;
          align-items: center;
          gap: 0.35rem;
        }

        .interview-metrics {
          display: flex;
          align-items: center;
          gap: 2rem;
        }

        .metric-box {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 0.3rem;
        }

        .metric-title {
          font-size: 0.72rem;
          color: var(--text-muted);
          text-transform: uppercase;
          font-weight: 600;
        }

        .score-badge-val {
          font-family: 'Outfit', sans-serif;
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--accent-2);
        }

        .compact-btn {
          padding: 0.5rem 1.25rem;
          font-size: 0.85rem;
        }

        @media (max-width: 1024px) {
          .stats-cards-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .dashboard-header {
            flex-direction: column;
          }
          .quick-actions {
            width: 100%;
          }
          .quick-actions a {
            flex: 1;
            justify-content: center;
          }
          .stats-cards-grid {
            grid-template-columns: 1fr;
          }
          .interview-row-card {
            flex-direction: column;
            align-items: flex-start;
          }
          .interview-metrics {
            width: 100%;
            justify-content: space-between;
            border-top: 1px solid var(--glass-border);
            padding-top: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
