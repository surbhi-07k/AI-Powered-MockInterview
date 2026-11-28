import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getInterviewHistory } from '../api/interview';
import DifficultyMeter from '../components/DifficultyMeter';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  FiClock,
  FiCalendar,
  FiTarget,
  FiArrowRight,
  FiPlay,
  FiSearch,
  FiFilter,
  FiAward,
  FiCheckCircle,
  FiAlertCircle
} from 'react-icons/fi';

const History = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'completed' | 'in-progress'
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const res = await getInterviewHistory();
        const list = res.data?.history || res.data?.interviews || res.data?.data || res.data || [];
        setHistory(Array.isArray(list) ? list : []);
      } catch (err) {
        console.error('Failed to load interview history:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const filteredHistory = history.filter((item) => {
    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'completed'
        ? item.status === 'completed'
        : item.status !== 'completed';

    const matchesSearch =
      !searchTerm.trim() ||
      (item.topic && item.topic.toLowerCase().includes(searchTerm.toLowerCase()));

    return matchesStatus && matchesSearch;
  });

  if (loading) {
    return <LoadingSpinner fullScreen={false} message="Fetching your interview history..." />;
  }

  return (
    <div className="history-page container animate-fadeInUp">
      <div className="page-header">
        <span className="badge badge-primary">Session Archive</span>
        <h1 className="section-title">Interview History & Transcripts</h1>
        <p className="section-subtitle">
          Review past mock sessions, examine AI-generated critiques, and track your ongoing growth.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="history-toolbar glass-card">
        <div className="search-box">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by topic (e.g. React, System Design)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field search-input"
          />
        </div>

        <div className="filter-tabs">
          <button
            onClick={() => setStatusFilter('all')}
            className={`filter-tab ${statusFilter === 'all' ? 'tab-active' : ''}`}
          >
            All ({history.length})
          </button>
          <button
            onClick={() => setStatusFilter('completed')}
            className={`filter-tab ${statusFilter === 'completed' ? 'tab-active' : ''}`}
          >
            Completed ({history.filter((h) => h.status === 'completed').length})
          </button>
          <button
            onClick={() => setStatusFilter('in-progress')}
            className={`filter-tab ${statusFilter === 'in-progress' ? 'tab-active' : ''}`}
          >
            In-Progress ({history.filter((h) => h.status !== 'completed').length})
          </button>
        </div>
      </div>

      {/* History Cards / Table */}
      {filteredHistory.length === 0 ? (
        <div className="glass-card empty-history-card">
          <div className="empty-history-icon">
            <FiClock />
          </div>
          <h3 className="empty-title">
            {history.length === 0 ? 'No Interview History Found' : 'No Matches Found'}
          </h3>
          <p className="empty-desc">
            {history.length === 0
              ? 'You have not completed any adaptive mock interviews yet. Launch your first session to receive in-depth technical analysis.'
              : 'No past sessions match your current filter criteria.'}
          </p>
          {history.length === 0 && (
            <Link to="/interview/setup" className="btn-primary">
              <FiPlay />
              <span>Start an Interview</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="history-cards-list">
          {filteredHistory.map((item) => {
            const id = item._id || item.id;
            const isCompleted = item.status === 'completed';
            const dateStr = item.createdAt
              ? new Date(item.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })
              : 'Recent';

            const score = item.overallScore ?? item.score;
            const qCount = item.totalQuestions || item.questions?.length || 10;
            const finalDifficulty = item.currentDifficulty || item.difficulty || 2;

            return (
              <div
                key={id}
                onClick={() =>
                  navigate(isCompleted ? `/interview/${id}/report` : `/interview/${id}`)
                }
                className="glass-card history-card-item"
              >
                <div className="history-main-info">
                  <div className="history-badge-row">
                    <span className="badge badge-primary">{item.topic || 'General Technical'}</span>
                    <span
                      className={`badge ${isCompleted ? 'badge-success' : 'badge-warning'}`}
                    >
                      {isCompleted ? 'Completed' : 'In Progress'}
                    </span>
                  </div>

                  <div className="history-meta-row">
                    <span className="meta-item">
                      <FiCalendar /> {dateStr}
                    </span>
                    <span className="meta-item">
                      <FiTarget /> {qCount} Questions
                    </span>
                  </div>
                </div>

                <div className="history-stats-group">
                  <div className="stat-pill-box">
                    <span className="stat-sublabel">Difficulty</span>
                    <DifficultyMeter level={finalDifficulty} showLabel={false} size="sm" />
                  </div>

                  <div className="stat-pill-box">
                    <span className="stat-sublabel">Overall Score</span>
                    <span className="history-score-value">
                      {score !== undefined && score !== null
                        ? `${Number(score).toFixed(1)}/10`
                        : '—'}
                    </span>
                  </div>

                  <div className="history-action-col">
                    <Link
                      to={isCompleted ? `/interview/${id}/report` : `/interview/${id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="btn-secondary history-view-btn"
                    >
                      <span>{isCompleted ? 'View Report' : 'Resume'}</span>
                      <FiArrowRight />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <style>{`
        .history-page {
          padding-bottom: 5rem;
        }

        .history-toolbar {
          padding: 1.25rem 1.75rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1.25rem;
          margin-bottom: 2rem;
        }

        .search-box {
          position: relative;
          display: flex;
          align-items: center;
          flex: 1;
          min-width: 260px;
        }

        .search-icon {
          position: absolute;
          left: 1rem;
          color: var(--text-muted);
          font-size: 1.1rem;
          pointer-events: none;
        }

        .search-input {
          padding-left: 2.75rem;
        }

        .filter-tabs {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(0, 0, 0, 0.3);
          padding: 4px;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-color);
        }

        .filter-tab {
          background: transparent;
          border: none;
          color: var(--text-secondary);
          padding: 0.5rem 1rem;
          border-radius: var(--radius-sm);
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: var(--transition);
        }

        .filter-tab:hover {
          color: var(--text-primary);
        }

        .tab-active {
          background: var(--primary);
          color: white;
          box-shadow: 0 2px 10px rgba(99, 102, 241, 0.4);
        }

        /* History Cards List */
        .history-cards-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .history-card-item {
          padding: 1.5rem 2rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 2rem;
          cursor: pointer;
          transition: var(--transition);
        }

        .history-card-item:hover {
          transform: translateY(-2px);
          border-color: rgba(99, 102, 241, 0.45);
          box-shadow: 0 10px 30px rgba(99, 102, 241, 0.15);
        }

        .history-main-info {
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
        }

        .history-badge-row {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .history-meta-row {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          color: var(--text-muted);
          font-size: 0.85rem;
        }

        .meta-item {
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }

        .history-stats-group {
          display: flex;
          align-items: center;
          gap: 2.25rem;
        }

        .stat-pill-box {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 0.35rem;
        }

        .stat-sublabel {
          font-size: 0.72rem;
          color: var(--text-muted);
          text-transform: uppercase;
          font-weight: 600;
        }

        .history-score-value {
          font-family: 'Outfit', sans-serif;
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--accent-2);
        }

        .history-view-btn {
          padding: 0.55rem 1.25rem;
          font-size: 0.88rem;
        }

        .empty-history-card {
          padding: 4rem 2rem;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .empty-history-icon {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          background: rgba(99, 102, 241, 0.1);
          color: var(--primary);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2rem;
          margin-bottom: 1.5rem;
        }

        .empty-title {
          font-family: 'Outfit', sans-serif;
          font-size: 1.4rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }

        .empty-desc {
          color: var(--text-secondary);
          font-size: 0.95rem;
          max-width: 460px;
          line-height: 1.6;
          margin-bottom: 2rem;
        }

        @media (max-width: 768px) {
          .history-card-item {
            flex-direction: column;
            align-items: flex-start;
          }
          .history-stats-group {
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

export default History;
