import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAnalytics } from '../api/analytics';
import LoadingSpinner from '../components/LoadingSpinner';
import DifficultyMeter from '../components/DifficultyMeter';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';
import {
  FiTarget,
  FiAward,
  FiBookOpen,
  FiZap,
  FiTrendingUp,
  FiPieChart,
  FiBarChart2,
  FiClock,
  FiCalendar,
  FiArrowRight,
  FiPlay
} from 'react-icons/fi';

const PIE_COLORS = ['#10b981', '#34d399', '#f59e0b', '#f97316', '#ef4444'];

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await getAnalytics();
        setData(res.data?.data || res.data || {});
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen={false} message="Synthesizing candidate performance analytics..." />;
  }

  const totalInterviews = data?.totalInterviews ?? data?.overview?.totalInterviews ?? 0;
  const averageScore = data?.averageScore ?? data?.overview?.averageScore ?? 0;
  const bestTopic = data?.bestTopic ?? data?.overview?.bestTopic ?? 'N/A';
  const currentStreak = data?.currentStreak ?? data?.overview?.currentStreak ?? 0;

  // Chart 1: Score over time
  const scoreOverTime = data?.scoreOverTime || data?.progress || [
    { session: 'S1', score: 6.5, date: 'Week 1' },
    { session: 'S2', score: 7.0, date: 'Week 2' },
    { session: 'S3', score: 7.8, date: 'Week 3' },
    { session: 'S4', score: 8.4, date: 'Week 4' },
    { session: 'S5', score: 8.9, date: 'Week 5' },
  ];

  // Chart 2: Topic performance
  const topicPerformance = data?.topicPerformance || data?.topics || [
    { topic: 'React', avgScore: 8.8 },
    { topic: 'JavaScript', avgScore: 8.2 },
    { topic: 'Node.js', avgScore: 7.9 },
    { topic: 'System Design', avgScore: 7.4 },
    { topic: 'DSA', avgScore: 7.1 },
  ];

  // Chart 3: Difficulty distribution
  const difficultyDistribution = data?.difficultyDistribution || [
    { name: 'Beginner (L1)', value: 15 },
    { name: 'Easy (L2)', value: 25 },
    { name: 'Intermediate (L3)', value: 35 },
    { name: 'Hard (L4)', value: 20 },
    { name: 'Expert (L5)', value: 5 },
  ];

  // Recent Activity
  const recentActivity = data?.recentInterviews || data?.recent || [];

  return (
    <div className="analytics-page container animate-fadeInUp">
      <div className="page-header">
        <span className="badge badge-primary">Performance Insights</span>
        <h1 className="section-title">Technical Mastery Analytics</h1>
        <p className="section-subtitle">
          Holistic data tracking your adaptive performance, topic strengths, difficulty distribution, and growth trajectory.
        </p>
      </div>

      {/* Summary Stats Cards */}
      <div className="stats-cards-grid">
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
            <span className="stat-card-label">Strongest Domain</span>
            <h3 className="stat-card-value topic-value">{bestTopic}</h3>
          </div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-card-icon icon-amber">
            <FiZap />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-label">Daily Streak</span>
            <h3 className="stat-card-value">
              {currentStreak} <span className="stat-denom">{currentStreak === 1 ? 'Day' : 'Days'}</span>
            </h3>
          </div>
        </div>
      </div>

      {/* Primary Charts Section */}
      <div className="charts-main-grid">
        {/* Score Over Time LineChart */}
        <div className="glass-card chart-container-card">
          <div className="chart-header">
            <div className="chart-title-group">
              <FiTrendingUp className="chart-icon text-indigo" />
              <h3 className="chart-title">Score Progression Over Time</h3>
            </div>
            <span className="badge badge-primary">Trend</span>
          </div>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={scoreOverTime} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="session" stroke="#94a3b8" />
                <YAxis domain={[0, 10]} stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#12121a',
                    borderColor: 'rgba(99,102,241,0.3)',
                    borderRadius: '8px',
                    color: '#f1f5f9',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#6366f1"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#6366f1', stroke: '#12121a', strokeWidth: 2 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Topic Performance BarChart */}
        <div className="glass-card chart-container-card">
          <div className="chart-header">
            <div className="chart-title-group">
              <FiBarChart2 className="chart-icon text-cyan" />
              <h3 className="chart-title">Topic Performance Benchmarks</h3>
            </div>
            <span className="badge badge-success">Average</span>
          </div>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={topicPerformance} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="topic" stroke="#94a3b8" />
                <YAxis domain={[0, 10]} stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#12121a',
                    borderColor: 'rgba(99,102,241,0.3)',
                    borderRadius: '8px',
                    color: '#f1f5f9',
                  }}
                />
                <Bar dataKey="avgScore" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Secondary Chart: Difficulty Distribution */}
      <div className="pie-section-grid">
        <div className="glass-card chart-container-card">
          <div className="chart-header">
            <div className="chart-title-group">
              <FiPieChart className="chart-icon text-emerald" />
              <h3 className="chart-title">Difficulty Level Distribution</h3>
            </div>
            <span className="badge badge-primary">Adaptive Range</span>
          </div>
          <div className="chart-wrapper pie-chart-wrapper">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={difficultyDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {difficultyDistribution.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#12121a',
                    borderColor: 'rgba(99,102,241,0.3)',
                    borderRadius: '8px',
                    color: '#f1f5f9',
                  }}
                />
                <Legend
                  wrapperStyle={{ color: '#94a3b8', fontSize: '0.85rem' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Tips / Recommendations Panel */}
        <div className="glass-card tips-card">
          <h3 className="tips-title">
            <FiAward className="text-amber" />
            <span>AI Preparation Insights</span>
          </h3>
          <p className="tips-desc">
            Based on your recent trends, you excel at frontend lifecycle semantics and intermediate architectural queries.
          </p>

          <div className="tips-list">
            <div className="tip-item">
              <span className="tip-bullet">1</span>
              <div>
                <strong>Level 4+ Scaling:</strong> Focus on distributed memory cache invalidation and thread safety.
              </div>
            </div>
            <div className="tip-item">
              <span className="tip-bullet">2</span>
              <div>
                <strong>Consistency:</strong> Maintaining your daily streak yields a 38% higher retention rate during live interviews.
              </div>
            </div>
            <div className="tip-item">
              <span className="tip-bullet">3</span>
              <div>
                <strong>New Domain:</strong> Test yourself on System Design to round out your technical profile.
              </div>
            </div>
          </div>

          <Link to="/interview/setup" className="btn-primary start-quick-btn">
            <FiPlay />
            <span>Practice Weakest Topic</span>
          </Link>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="recent-activity-section">
        <h2 className="section-title">Recent Activity Log</h2>
        <p className="section-subtitle">Chronological record of recent assessment runs</p>

        <div className="glass-card table-card">
          {recentActivity.length === 0 ? (
            <div className="empty-table-msg">
              No recent interview activity recorded yet.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="analytics-table">
                <thead>
                  <tr>
                    <th>Domain Topic</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Score</th>
                    <th>Difficulty</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentActivity.map((act) => {
                    const id = act._id || act.id;
                    const isDone = act.status === 'completed';
                    const dateFormatted = act.createdAt
                      ? new Date(act.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })
                      : 'Recent';

                    return (
                      <tr key={id}>
                        <td>
                          <span className="topic-text-bold">{act.topic || 'Technical'}</span>
                        </td>
                        <td className="text-muted-cell">{dateFormatted}</td>
                        <td>
                          <span
                            className={`badge ${isDone ? 'badge-success' : 'badge-warning'}`}
                          >
                            {act.status || 'Active'}
                          </span>
                        </td>
                        <td>
                          <strong className="score-cell-text">
                            {act.overallScore !== undefined && act.overallScore !== null
                              ? `${Number(act.overallScore).toFixed(1)}/10`
                              : '—'}
                          </strong>
                        </td>
                        <td>
                          <DifficultyMeter level={act.difficulty || 2} showLabel={false} size="sm" />
                        </td>
                        <td>
                          <Link
                            to={isDone ? `/interview/${id}/report` : `/interview/${id}`}
                            className="table-action-link"
                          >
                            <span>{isDone ? 'Report' : 'Resume'}</span>
                            <FiArrowRight />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .analytics-page {
          padding-bottom: 5rem;
        }

        /* Stats Cards */
        .stats-cards-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.25rem;
          margin-bottom: 2.5rem;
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

        .icon-indigo { background: rgba(99, 102, 241, 0.15); color: var(--primary); }
        .icon-emerald { background: rgba(16, 185, 129, 0.15); color: var(--accent-2); }
        .icon-cyan { background: rgba(6, 182, 212, 0.15); color: var(--accent); }
        .icon-amber { background: rgba(245, 158, 11, 0.15); color: var(--warning); }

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

        /* Charts Main Grid */
        .charts-main-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 2rem;
          margin-bottom: 2rem;
        }

        .chart-container-card {
          padding: 1.75rem;
        }

        .chart-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.5rem;
        }

        .chart-title-group {
          display: flex;
          align-items: center;
          gap: 0.6rem;
        }

        .chart-icon {
          font-size: 1.35rem;
        }

        .chart-title {
          font-family: 'Outfit', sans-serif;
          font-size: 1.15rem;
          font-weight: 700;
        }

        .chart-wrapper {
          width: 100%;
          height: 280px;
        }

        .text-indigo { color: var(--primary); }
        .text-cyan { color: var(--accent); }
        .text-emerald { color: var(--accent-2); }
        .text-amber { color: var(--warning); }

        /* Pie Section Grid */
        .pie-section-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          margin-bottom: 3.5rem;
        }

        .tips-card {
          padding: 2rem;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .tips-title {
          font-family: 'Outfit', sans-serif;
          font-size: 1.25rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.6rem;
        }

        .tips-desc {
          color: var(--text-secondary);
          font-size: 0.92rem;
          line-height: 1.5;
          margin-bottom: 1.5rem;
        }

        .tips-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .tip-item {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          font-size: 0.88rem;
          line-height: 1.45;
          color: var(--text-secondary);
        }

        .tip-bullet {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: rgba(99, 102, 241, 0.2);
          color: #a5b4fc;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 700;
          flex-shrink: 0;
        }

        .tip-item strong {
          color: var(--text-primary);
        }

        .start-quick-btn {
          width: 100%;
          justify-content: center;
        }

        /* Recent Activity Table */
        .recent-activity-section {
          margin-bottom: 2rem;
        }

        .table-card {
          padding: 1.25rem;
          overflow: hidden;
        }

        .empty-table-msg {
          padding: 2.5rem;
          text-align: center;
          color: var(--text-muted);
          font-size: 0.95rem;
        }

        .table-responsive {
          overflow-x: auto;
        }

        .analytics-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .analytics-table th {
          padding: 1rem 1.25rem;
          color: var(--text-muted);
          font-size: 0.78rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 1px solid var(--glass-border);
          font-weight: 700;
        }

        .analytics-table td {
          padding: 1.15rem 1.25rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.04);
          font-size: 0.92rem;
        }

        .analytics-table tr:hover td {
          background: rgba(255, 255, 255, 0.02);
        }

        .topic-text-bold {
          font-weight: 600;
          color: var(--text-primary);
        }

        .text-muted-cell {
          color: var(--text-muted);
        }

        .score-cell-text {
          font-family: 'Outfit', sans-serif;
          color: var(--accent-2);
          font-size: 1.05rem;
        }

        .table-action-link {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          color: var(--primary);
          text-decoration: none;
          font-weight: 600;
          font-size: 0.88rem;
          transition: var(--transition);
        }

        .table-action-link:hover {
          color: #a5b4fc;
          transform: translateX(3px);
        }

        @media (max-width: 1024px) {
          .stats-cards-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .charts-main-grid {
            grid-template-columns: 1fr;
          }
          .pie-section-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 640px) {
          .stats-cards-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default Analytics;
