
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiActivity,
  FiArrowDown,
  FiArrowLeft,
  FiArrowUp,
  FiCalendar,
  FiClock,
  FiRefreshCw,
  FiTarget,
  FiTrendingUp,
  FiAward,
  FiAlertCircle,
  FiCheckCircle,
} from 'react-icons/fi';

import LoadingSpinner from '../components/LoadingSpinner';
import { getReadinessHistory } from '../api/readiness';

const ReadinessHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHistory = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await getReadinessHistory();
      const records = response.data?.data || [];

      setHistory(Array.isArray(records) ? records : []);
    } catch (err) {
      console.error('Failed to load readiness history:', err);
      setError(
        err.response?.data?.error ||
          'Unable to load your readiness history. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const latestRecord = history[0] || null;
  const previousRecord = history[1] || null;

  const formatScore = (score) => {
    if (score === null || score === undefined) {
      return 'N/A';
    }

    return `${Number(score).toFixed(1)}%`;
  };

  const formatDate = (date) => {
    if (!date) return 'Date unavailable';

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getScoreDifference = (current, previous) => {
    if (
      current === null ||
      current === undefined ||
      previous === null ||
      previous === undefined
    ) {
      return null;
    }

    return Number(current) - Number(previous);
  };

  const ScoreChange = ({ current, previous }) => {
    const difference = getScoreDifference(current, previous);

    if (difference === null) {
      return <span className="rh-no-change">Not available</span>;
    }

    if (difference === 0) {
      return <span className="rh-no-change">No change</span>;
    }

    const improved = difference > 0;

    return (
      <span className={`rh-change ${improved ? 'rh-improved' : 'rh-declined'}`}>
        {improved ? <FiArrowUp /> : <FiArrowDown />}
        {Math.abs(difference).toFixed(1)} points
      </span>
    );
  };

  const componentScores = [
    {
      key: 'resume',
      label: 'Resume',
      icon: <FiAward />,
    },
    {
      key: 'interview',
      label: 'Interview',
      icon: <FiActivity />,
    },
    {
      key: 'skills',
      label: 'Technical Skills',
      icon: <FiTarget />,
    },
  ];

  if (loading) {
    return (
      <LoadingSpinner
        fullScreen={false}
        message="Loading your readiness history..."
      />
    );
  }

  return (
    <div className="readiness-history-page container">
      <div className="rh-header">
        <div>
          <span className="badge badge-primary">
            Career Progress Tracking
          </span>

          <h1 className="rh-title">
            Readiness <span className="gradient-text">History</span>
          </h1>

          <p className="rh-subtitle">
            Review your previous placement assessments and understand how
            your performance changes over time.
          </p>
        </div>

        <div className="rh-header-actions">
          <button
            className="btn-secondary rh-refresh-btn"
            onClick={loadHistory}
            disabled={loading}
          >
            <FiRefreshCw />
            Refresh History
          </button>

          <Link to="/readiness" className="btn-primary rh-back-btn">
            <FiArrowLeft />
            Current Readiness
          </Link>
        </div>
      </div>

      {error && (
        <div className="rh-alert">
          <FiAlertCircle />
          <span>{error}</span>
        </div>
      )}

      {!error && history.length === 0 ? (
        <div className="glass-card rh-empty">
          <div className="rh-empty-icon">
            <FiTrendingUp />
          </div>

          <h2>No Assessment History Yet</h2>

          <p>
            Your previous placement readiness assessments will appear here.
            Generate your first assessment to start tracking your progress.
          </p>

          <Link to="/readiness" className="btn-primary">
            Generate Readiness Report
          </Link>
        </div>
      ) : (
        !error && (
          <>
            {/* Summary Cards */}
            <section className="rh-summary-grid">
              <div className="glass-card rh-summary-card">
                <div className="rh-summary-icon">
                  <FiActivity />
                </div>

                <div>
                  <span>Total Assessments</span>
                  <h2>{history.length}</h2>
                  <p>Saved readiness reports</p>
                </div>
              </div>

              <div className="glass-card rh-summary-card">
                <div className="rh-summary-icon">
                  <FiAward />
                </div>

                <div>
                  <span>Latest Readiness Score</span>
                  <h2>
                    {formatScore(latestRecord?.overallScore)}
                  </h2>
                  <p>
                    {latestRecord?.classification || 'Not classified'}
                  </p>
                </div>
              </div>

              <div className="glass-card rh-summary-card">
                <div className="rh-summary-icon">
                  <FiCalendar />
                </div>

                <div>
                  <span>Latest Assessment</span>
                  <h2 className="rh-date-value">
                    {formatDate(
                      latestRecord?.calculatedAt ||
                        latestRecord?.createdAt
                    )}
                  </h2>
                  <p>Most recent saved report</p>
                </div>
              </div>
            </section>

            {/* Latest Assessment Comparison */}
            {latestRecord && previousRecord && (
              <section className="rh-section">
                <div className="rh-section-heading">
                  <div>
                    <h2>Progress Comparison</h2>
                    <p>
                      Your latest assessment compared with the previous one.
                    </p>
                  </div>
                </div>

                <div className="glass-card rh-comparison-card">
                  <div className="rh-comparison-header">
                    <div>
                      <span>Latest Assessment</span>
                      <strong>
                        {formatDate(
                          latestRecord.calculatedAt ||
                            latestRecord.createdAt
                        )}
                      </strong>
                    </div>

                    <div>
                      <span>Previous Assessment</span>
                      <strong>
                        {formatDate(
                          previousRecord.calculatedAt ||
                            previousRecord.createdAt
                        )}
                      </strong>
                    </div>
                  </div>

                  <div className="rh-comparison-row">
                    <span>Overall Readiness</span>

                    <strong>
                      {formatScore(latestRecord.overallScore)}
                    </strong>

                    <ScoreChange
                      current={latestRecord.overallScore}
                      previous={previousRecord.overallScore}
                    />
                  </div>

                  {componentScores.map((component) => (
                    <div className="rh-comparison-row" key={component.key}>
                      <span className="rh-component-label">
                        {component.icon}
                        {component.label}
                      </span>

                      <strong>
                        {formatScore(
                          latestRecord.componentScores?.[component.key]
                        )}
                      </strong>

                      <ScoreChange
                        current={
                          latestRecord.componentScores?.[component.key]
                        }
                        previous={
                          previousRecord.componentScores?.[component.key]
                        }
                      />
                    </div>
                  ))}

                  <p className="rh-comparison-note">
                    <FiTrendingUp />
                    Positive values indicate improvement; negative values
                    indicate a decrease in score.
                  </p>
                </div>
              </section>
            )}

            {/* Assessment Timeline */}
            <section className="rh-section">
              <div className="rh-section-heading">
                <div>
                  <h2>Assessment Timeline</h2>
                  <p>
                    All your saved placement readiness reports, newest first.
                  </p>
                </div>

                <span className="rh-record-count">
                  {history.length} {history.length === 1 ? 'Report' : 'Reports'}
                </span>
              </div>

              <div className="rh-history-list">
                {history.map((record, index) => {
                  const scores = record.componentScores || {};

                  return (
                    <div className="glass-card rh-history-card" key={record._id || index}>
                      <div className="rh-history-top">
                        <div className="rh-history-number">
                          <span>{history.length - index}</span>
                        </div>

                        <div className="rh-history-info">
                          <div className="rh-history-tags">
                            <span className="rh-candidate-tag">
                              {record.candidateType || 'Fresher'}
                            </span>

                            {index === 0 && (
                              <span className="rh-latest-tag">
                                Latest Report
                              </span>
                            )}
                          </div>

                          <h3>{record.classification || 'Assessment Report'}</h3>

                          <span className="rh-history-date">
                            <FiCalendar />
                            {formatDate(
                              record.calculatedAt || record.createdAt
                            )}
                          </span>
                        </div>

                        <div className="rh-history-score">
                          <span>Overall Score</span>
                          <strong>{formatScore(record.overallScore)}</strong>
                        </div>
                      </div>

                      <div className="rh-history-components">
                        {componentScores.map((component) => (
                          <div
                            className="rh-mini-score"
                            key={component.key}
                          >
                            <span>{component.label}</span>
                            <strong>
                              {formatScore(scores[component.key])}
                            </strong>
                          </div>
                        ))}
                      </div>

                      <div className="rh-history-footer">
                        <span className="rh-status">
                          {record.assessmentStatus === 'completed' ? (
                            <>
                              <FiCheckCircle />
                              Completed
                            </>
                          ) : (
                            <>
                              <FiClock />
                              Incomplete
                            </>
                          )}
                        </span>

                        {index === 0 && (
                          <Link to="/readiness" className="rh-view-link">
                            View Current Report
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )
      )}

      <style>{`
        .readiness-history-page {
          padding-top: 2rem;
          padding-bottom: 4rem;
          color: var(--text-primary);
        }

        .rh-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          flex-wrap: wrap;
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .rh-title {
          font-family: 'Outfit', sans-serif;
          font-size: 2.35rem;
          font-weight: 800;
          margin-top: 0.5rem;
        }

        .rh-subtitle {
          max-width: 650px;
          color: var(--text-secondary);
          margin-top: 0.5rem;
          line-height: 1.7;
        }

        .rh-header-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
        }

        .rh-refresh-btn,
        .rh-back-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          text-decoration: none;
        }

        .rh-alert {
          display: flex;
          align-items: center;
          gap: 0.7rem;
          padding: 1rem 1.2rem;
          border-radius: var(--radius-md);
          background: rgba(189, 98, 107, 0.12);
          color: #9e3f4b;
          margin-bottom: 1.5rem;
        }

        .rh-empty {
          max-width: 650px;
          margin: 3rem auto;
          padding: 3rem 2rem;
          text-align: center;
        }

        .rh-empty-icon {
          font-size: 2.8rem;
          color: var(--primary);
          margin-bottom: 1rem;
        }

        .rh-empty h2 {
          font-family: 'Outfit', sans-serif;
          margin-bottom: 0.75rem;
        }

        .rh-empty p {
          color: var(--text-secondary);
          line-height: 1.7;
          margin-bottom: 1.5rem;
        }

        .rh-summary-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.2rem;
        }

        .rh-summary-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1.5rem;
          min-width: 0;
        }

        .rh-summary-icon {
          width: 48px;
          height: 48px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-md);
          background: rgba(71, 125, 131, 0.13);
          color: var(--primary);
          font-size: 1.4rem;
        }

        .rh-summary-card span,
        .rh-history-score span {
          color: var(--text-muted);
          font-size: 0.8rem;
          font-weight: 600;
        }

        .rh-summary-card h2 {
          font-family: 'Outfit', sans-serif;
          font-size: 1.7rem;
          margin: 0.25rem 0;
        }

        .rh-summary-card p {
          color: var(--text-secondary);
          font-size: 0.8rem;
        }

        .rh-date-value {
          font-size: 1.25rem !important;
        }

        .rh-section {
          margin-top: 2.5rem;
        }

        .rh-section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          margin-bottom: 1.2rem;
        }

        .rh-section-heading h2 {
          font-family: 'Outfit', sans-serif;
          font-size: 1.55rem;
          font-weight: 750;
        }

        .rh-section-heading p {
          color: var(--text-secondary);
          font-size: 0.9rem;
          margin-top: 0.25rem;
        }

        .rh-comparison-card {
          padding: 1.5rem;
        }

        .rh-comparison-header {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
          padding-bottom: 1.2rem;
          border-bottom: 1px solid var(--border-color);
        }

        .rh-comparison-header div {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
        }

        .rh-comparison-header span {
          color: var(--text-muted);
          font-size: 0.78rem;
        }

        .rh-comparison-header strong {
          font-size: 0.95rem;
        }

        .rh-comparison-row {
          display: grid;
          grid-template-columns: 1fr 110px 130px;
          align-items: center;
          gap: 1rem;
          padding: 1rem 0;
          border-bottom: 1px solid var(--border-color);
        }

        .rh-comparison-row > span:first-child {
          color: var(--text-secondary);
          font-size: 0.9rem;
        }

        .rh-comparison-row > strong {
          font-size: 1rem;
        }

        .rh-component-label {
          display: flex;
          align-items: center;
          gap: 0.55rem;
        }

        .rh-component-label svg {
          color: var(--primary);
        }

        .rh-change {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          font-size: 0.82rem;
          font-weight: 700;
        }

        .rh-improved {
          color: #477668;
        }

        .rh-declined {
          color: #a34c57;
        }

        .rh-no-change {
          color: var(--text-muted);
          font-size: 0.82rem;
        }

        .rh-comparison-note {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--text-muted);
          font-size: 0.8rem;
          margin-top: 1rem;
        }

        .rh-record-count {
          color: var(--primary-dark);
          font-weight: 700;
          font-size: 0.85rem;
        }

        .rh-history-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .rh-history-card {
          padding: 1.5rem;
          transition: var(--transition);
        }

        .rh-history-card:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-card-hover);
        }

        .rh-history-top {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .rh-history-number {
          width: 42px;
          height: 42px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: rgba(71, 125, 131, 0.13);
          color: var(--primary-dark);
          font-weight: 800;
        }

        .rh-history-info {
          flex: 1;
          min-width: 0;
        }

        .rh-history-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-bottom: 0.4rem;
        }

        .rh-candidate-tag,
        .rh-latest-tag {
          padding: 0.2rem 0.65rem;
          border-radius: 20px;
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: capitalize;
        }

        .rh-candidate-tag {
          background: rgba(130, 123, 155, 0.14);
          color: #686080;
        }

        .rh-latest-tag {
          background: rgba(102, 142, 131, 0.14);
          color: #477668;
        }

        .rh-history-info h3 {
          font-family: 'Outfit', sans-serif;
          font-size: 1.05rem;
        }

        .rh-history-date {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          color: var(--text-muted);
          font-size: 0.8rem;
          margin-top: 0.35rem;
        }

        .rh-history-score {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.25rem;
        }

        .rh-history-score strong {
          font-family: 'Outfit', sans-serif;
          font-size: 1.5rem;
          color: var(--primary-dark);
        }

        .rh-history-components {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
          margin-top: 1.3rem;
          padding: 1rem 0;
          border-top: 1px solid var(--border-color);
          border-bottom: 1px solid var(--border-color);
        }

        .rh-mini-score {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .rh-mini-score span {
          color: var(--text-muted);
          font-size: 0.78rem;
        }

        .rh-mini-score strong {
          font-size: 1rem;
        }

        .rh-history-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          margin-top: 1rem;
        }

        .rh-status {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          color: var(--text-secondary);
          font-size: 0.8rem;
        }

        .rh-status svg {
          color: var(--accent-2);
        }

        .rh-view-link {
          color: var(--primary-dark);
          font-size: 0.85rem;
          font-weight: 700;
          text-decoration: none;
        }

        .rh-view-link:hover {
          text-decoration: underline;
        }

        @media (max-width: 900px) {
          .rh-summary-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 650px) {
          .rh-title {
            font-size: 1.8rem;
          }

          .rh-header {
            flex-direction: column;
          }

          .rh-header-actions {
            width: 100%;
          }

          .rh-header-actions button,
          .rh-header-actions a {
            flex: 1;
          }

          .rh-comparison-row {
            grid-template-columns: 1fr auto;
            gap: 0.5rem;
          }

          .rh-comparison-row .rh-change {
            grid-column: 2;
          }

          .rh-history-top {
            flex-wrap: wrap;
          }

          .rh-history-score {
            width: 100%;
            align-items: flex-start;
            padding-left: 3.3rem;
          }

          .rh-history-components {
            gap: 0.5rem;
          }

          .rh-mini-score span {
            font-size: 0.7rem;
          }

          .rh-mini-score strong {
            font-size: 0.9rem;
          }
        }
      `}</style>
    </div>
  );
};

export default ReadinessHistory;
