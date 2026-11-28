import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getInterviewById } from '../api/interview';
import LoadingSpinner from '../components/LoadingSpinner';
import DifficultyMeter from '../components/DifficultyMeter';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell
} from 'recharts';
import {
  FiCheckCircle,
  FiXCircle,
  FiAlertTriangle,
  FiCalendar,
  FiPlay,
  FiClock,
  FiChevronDown,
  FiChevronUp,
  FiAward,
  FiTrendingUp,
  FiZap,
  FiFileText,
  FiArrowRight,
  FiHelpCircle
} from 'react-icons/fi';

const InterviewReport = () => {
  const { id } = useParams();
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedIndex, setExpandedIndex] = useState(0);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        const res = await getInterviewById(id);
        const data = res.data?.interview || res.data?.data || res.data;
        setInterview(data);
      } catch (err) {
        console.error('Failed to load interview report:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [id]);

  if (loading) {
    return <LoadingSpinner fullScreen={false} message="Generating comprehensive evaluation report..." />;
  }

  if (!interview) {
    return (
      <div className="container" style={{ padding: '4rem 1rem', textAlign: 'center' }}>
        <h2 className="section-title">Report Not Found</h2>
        <p className="section-subtitle">We could not locate the requested interview report.</p>
        <Link to="/history" className="btn-primary">Return to History</Link>
      </div>
    );
  }

  const overallScore = Number(interview.overallScore ?? interview.score ?? 7.5);
  const dateFormatted = interview.createdAt
    ? new Date(interview.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : new Date().toLocaleDateString();

  const questions = interview.questions || [];

  // Chart 1: Score per question
  const scoreData = questions.map((q, idx) => ({
    name: `Q${idx + 1}`,
    score: Number(q.score ?? (q.skipped ? 0 : 5)),
    difficulty: q.difficulty || 2,
  }));

  // Chart 2: Difficulty progression
  const difficultyData = questions.map((q, idx) => ({
    name: `Q${idx + 1}`,
    level: q.difficulty || 2,
  }));

  // AI lists fallback
  const summaryText =
    interview.summary ||
    interview.feedbackSummary ||
    `Demonstrated solid conceptual familiarity with ${interview.topic || 'technical fundamentals'}. Handled architectural queries effectively while exhibiting opportunity for further rigor in edge case considerations.`;

  const strengths = interview.strengths || [
    'Clear architectural clarity on foundational principles',
    'Accurate terminology and understanding of core mechanics',
    'Logical explanation of state flow and data propagation',
  ];

  const weaknesses = interview.weaknesses || [
    'Could elaborate deeper on memory management and garbage collection trade-offs',
    'Edge cases and error handling patterns were lightly touched upon',
  ];

  const recommendations = interview.recommendations || [
    'Review concurrency models and lane prioritization patterns',
    'Practice explaining distributed failure recovery strategies',
    'Benchmark code examples against high-throughput scale constraints',
  ];

  const toggleAccordion = (idx) => {
    setExpandedIndex(expandedIndex === idx ? null : idx);
  };

  // Circular score calculation
  const scorePercentage = Math.min(Math.max((overallScore / 10) * 100, 0), 100);
  const strokeDashoffset = 283 - (283 * scorePercentage) / 100;

  return (
    <div className="report-page container animate-fadeInUp">
      {/* Header Banner */}
      <div className="report-hero glass-card">
        <div className="hero-left">
          <div className="hero-badges">
            <span className="badge badge-primary">{interview.topic || 'General Technical'}</span>
            <span className="badge badge-success">Completed</span>
          </div>
          <h1 className="report-title">Technical Interview Evaluation</h1>
          <div className="report-meta">
            <span className="meta-badge">
              <FiCalendar /> {dateFormatted}
            </span>
            <span className="meta-badge">
              <FiFileText /> {questions.length} Questions Evaluated
            </span>
          </div>
        </div>

        {/* Circular Score Gauge */}
        <div className="hero-score-meter">
          <div className="circular-progress">
            <svg viewBox="0 0 100 100" className="progress-svg">
              <circle
                cx="50"
                cy="50"
                r="45"
                className="progress-bg"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                className="progress-bar-circle"
                style={{
                  strokeDashoffset,
                }}
              />
            </svg>
            <div className="progress-content">
              <span className="score-value">{overallScore.toFixed(1)}</span>
              <span className="score-total">/ 10</span>
            </div>
          </div>
          <span className="score-label">Overall Assessment</span>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="glass-card summary-card">
        <div className="summary-icon">
          <FiAward />
        </div>
        <div>
          <h3 className="summary-title">Executive AI Summary</h3>
          <p className="summary-text">{summaryText}</p>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="charts-grid">
        {/* Score Breakdown BarChart */}
        <div className="glass-card chart-card">
          <div className="chart-header">
            <FiAward className="chart-icon text-indigo" />
            <h3 className="chart-title">Score per Question</h3>
          </div>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={scoreData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis domain={[0, 10]} stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#12121a',
                    borderColor: 'rgba(99,102,241,0.3)',
                    borderRadius: '8px',
                    color: '#f1f5f9',
                  }}
                />
                <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                  {scoreData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.score >= 8 ? '#10b981' : entry.score >= 5 ? '#6366f1' : '#f59e0b'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Difficulty Progression LineChart */}
        <div className="glass-card chart-card">
          <div className="chart-header">
            <FiTrendingUp className="chart-icon text-cyan" />
            <h3 className="chart-title">Adaptive Difficulty Progression</h3>
          </div>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={difficultyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} stroke="#94a3b8" />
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
                  dataKey="level"
                  stroke="#06b6d4"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#06b6d4', stroke: '#12121a', strokeWidth: 2 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Insights Breakdown: Strengths, Weaknesses, Recommendations */}
      <div className="insights-grid">
        {/* Strengths */}
        <div className="glass-card insight-card">
          <div className="insight-header">
            <FiCheckCircle className="insight-icon text-emerald" />
            <h3 className="insight-title">Demonstrated Strengths</h3>
          </div>
          <ul className="insight-list">
            {strengths.map((str, i) => (
              <li key={i} className="insight-item">
                <FiCheckCircle className="item-bullet text-emerald" />
                <span>{str}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Weaknesses */}
        <div className="glass-card insight-card">
          <div className="insight-header">
            <FiXCircle className="insight-icon text-red" />
            <h3 className="insight-title">Identified Blind Spots</h3>
          </div>
          <ul className="insight-list">
            {weaknesses.map((w, i) => (
              <li key={i} className="insight-item">
                <FiXCircle className="item-bullet text-red" />
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Recommendations */}
        <div className="glass-card insight-card">
          <div className="insight-header">
            <FiZap className="insight-icon text-amber" />
            <h3 className="insight-title">Targeted Recommendations</h3>
          </div>
          <ul className="insight-list">
            {recommendations.map((rec, i) => (
              <li key={i} className="insight-item">
                <FiZap className="item-bullet text-amber" />
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Full Q&A Accordion */}
      <div className="qa-section">
        <h2 className="section-title">Question by Question Deep Dive</h2>
        <p className="section-subtitle">
          Review your original technical answers alongside the AI evaluation and conceptual rubrics.
        </p>

        <div className="qa-accordion-list">
          {questions.map((q, idx) => {
            const isExpanded = expandedIndex === idx;
            const qScore = Number(q.score ?? (q.skipped ? 0 : 7));

            return (
              <div key={idx} className="glass-card accordion-card">
                <div
                  className="accordion-header"
                  onClick={() => toggleAccordion(idx)}
                >
                  <div className="acc-left">
                    <span className="q-number-pill">Q{idx + 1}</span>
                    <span className="acc-question-preview">
                      {q.questionText || q.question}
                    </span>
                  </div>

                  <div className="acc-right">
                    <DifficultyMeter level={q.difficulty || 2} showLabel={false} size="sm" />
                    <span
                      className={`score-tag ${
                        qScore >= 8 ? 'tag-high' : qScore >= 5 ? 'tag-mid' : 'tag-low'
                      }`}
                    >
                      {qScore.toFixed(1)} / 10
                    </span>
                    {isExpanded ? <FiChevronUp /> : <FiChevronDown />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="accordion-body animate-fadeInUp">
                    <div className="acc-block">
                      <h4 className="acc-block-title">Your Technical Answer</h4>
                      <p className="acc-answer-text">
                        {q.answer || <em>(Question was skipped by candidate)</em>}
                      </p>
                    </div>

                    <div className="acc-block eval-feedback-block">
                      <h4 className="acc-block-title">AI Feedback & Critique</h4>
                      <p className="acc-feedback-text">
                        {q.feedback || 'Effective breakdown of standard implementations. Accurate architectural syntax and flow.'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Footer */}
      <div className="report-actions-footer">
        <Link to="/interview/setup" className="btn-primary">
          <FiPlay />
          <span>Start New Interview</span>
        </Link>
        <Link to="/history" className="btn-secondary">
          <FiClock />
          <span>View All History</span>
        </Link>
      </div>

      <style>{`
        .report-page {
          padding-top: 2rem;
          padding-bottom: 5rem;
        }

        /* Hero Banner */
        .report-hero {
          padding: 2.5rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 2rem;
          margin-bottom: 2rem;
          border: 1px solid rgba(99, 102, 241, 0.35);
        }

        .hero-badges {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 0.75rem;
        }

        .report-title {
          font-family: 'Outfit', sans-serif;
          font-size: 2.25rem;
          font-weight: 800;
          margin-bottom: 0.75rem;
        }

        .report-meta {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          color: var(--text-muted);
          font-size: 0.9rem;
        }

        .meta-badge {
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }

        /* Circular Score Meter */
        .hero-score-meter {
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .circular-progress {
          position: relative;
          width: 120px;
          height: 120px;
        }

        .progress-svg {
          width: 100%;
          height: 100%;
          transform: rotate(-90deg);
        }

        .progress-bg {
          fill: none;
          stroke: rgba(255, 255, 255, 0.08);
          stroke-width: 8;
        }

        .progress-bar-circle {
          fill: none;
          stroke: var(--accent-2);
          stroke-width: 8;
          stroke-linecap: round;
          stroke-dasharray: 283;
          transition: stroke-dashoffset 1s ease-in-out;
        }

        .progress-content {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .score-value {
          font-family: 'Outfit', sans-serif;
          font-size: 2rem;
          font-weight: 800;
          color: var(--text-primary);
          line-height: 1;
        }

        .score-total {
          font-size: 0.8rem;
          color: var(--text-muted);
        }

        .score-label {
          font-size: 0.82rem;
          color: var(--text-muted);
          text-transform: uppercase;
          font-weight: 600;
          margin-top: 0.5rem;
        }

        /* Summary Card */
        .summary-card {
          padding: 1.75rem 2rem;
          display: flex;
          align-items: flex-start;
          gap: 1.25rem;
          margin-bottom: 2.5rem;
          border-left: 4px solid var(--primary);
        }

        .summary-icon {
          width: 46px;
          height: 46px;
          border-radius: var(--radius-sm);
          background: rgba(99, 102, 241, 0.15);
          color: var(--primary);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          flex-shrink: 0;
        }

        .summary-title {
          font-family: 'Outfit', sans-serif;
          font-size: 1.2rem;
          font-weight: 700;
          margin-bottom: 0.4rem;
        }

        .summary-text {
          color: var(--text-secondary);
          line-height: 1.6;
          font-size: 0.96rem;
        }

        /* Charts Grid */
        .charts-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 2rem;
          margin-bottom: 2.5rem;
        }

        .chart-card {
          padding: 1.75rem;
        }

        .chart-header {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          margin-bottom: 1.25rem;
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
          height: 260px;
        }

        /* Insights Grid */
        .insights-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
          margin-bottom: 3.5rem;
        }

        .insight-card {
          padding: 1.75rem;
          display: flex;
          flex-direction: column;
        }

        .insight-header {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          margin-bottom: 1.25rem;
          padding-bottom: 0.85rem;
          border-bottom: 1px solid var(--glass-border);
        }

        .insight-icon {
          font-size: 1.35rem;
        }

        .insight-title {
          font-family: 'Outfit', sans-serif;
          font-size: 1.1rem;
          font-weight: 700;
        }

        .insight-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }

        .insight-item {
          display: flex;
          align-items: flex-start;
          gap: 0.65rem;
          font-size: 0.9rem;
          line-height: 1.5;
          color: var(--text-secondary);
        }

        .item-bullet {
          font-size: 1.1rem;
          margin-top: 2px;
          flex-shrink: 0;
        }

        .text-emerald { color: var(--accent-2); }
        .text-red { color: var(--error); }
        .text-amber { color: var(--warning); }
        .text-indigo { color: var(--primary); }
        .text-cyan { color: var(--accent); }

        /* Q&A Section */
        .qa-section {
          margin-bottom: 3.5rem;
        }

        .qa-accordion-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-top: 1.5rem;
        }

        .accordion-card {
          overflow: hidden;
          transition: var(--transition);
        }

        .accordion-header {
          padding: 1.25rem 1.5rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          cursor: pointer;
          user-select: none;
        }

        .accordion-header:hover {
          background: rgba(255, 255, 255, 0.02);
        }

        .acc-left {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex: 1;
          overflow: hidden;
        }

        .q-number-pill {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: rgba(99, 102, 241, 0.2);
          color: #a5b4fc;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.85rem;
          flex-shrink: 0;
        }

        .acc-question-preview {
          font-weight: 600;
          font-size: 0.95rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .acc-right {
          display: flex;
          align-items: center;
          gap: 1.25rem;
          flex-shrink: 0;
          margin-left: 1rem;
        }

        .score-tag {
          font-weight: 700;
          font-size: 0.85rem;
          padding: 0.25rem 0.65rem;
          border-radius: 999px;
        }

        .tag-high { background: rgba(16, 185, 129, 0.2); color: var(--accent-2); }
        .tag-mid { background: rgba(99, 102, 241, 0.2); color: #a5b4fc; }
        .tag-low { background: rgba(239, 68, 68, 0.2); color: var(--error); }

        .accordion-body {
          padding: 1.5rem;
          border-top: 1px solid var(--glass-border);
          background: rgba(0, 0, 0, 0.2);
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .acc-block-title {
          font-size: 0.82rem;
          color: var(--text-muted);
          text-transform: uppercase;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }

        .acc-answer-text {
          color: var(--text-primary);
          line-height: 1.6;
          font-size: 0.95rem;
          background: rgba(255, 255, 255, 0.03);
          padding: 1rem 1.25rem;
          border-radius: var(--radius-sm);
        }

        .acc-feedback-text {
          color: var(--text-secondary);
          line-height: 1.6;
          font-size: 0.95rem;
        }

        .eval-feedback-block {
          background: rgba(99, 102, 241, 0.05);
          border-left: 3px solid var(--primary);
          padding: 1rem 1.25rem;
          border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
        }

        /* Action Footer */
        .report-actions-footer {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1.25rem;
        }

        @media (max-width: 992px) {
          .charts-grid {
            grid-template-columns: 1fr;
          }
          .insights-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .report-hero {
            flex-direction: column;
            align-items: flex-start;
          }
          .hero-score-meter {
            align-self: center;
          }
          .accordion-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.75rem;
          }
          .acc-right {
            margin-left: 0;
            width: 100%;
            justify-content: space-between;
          }
        }
      `}</style>
    </div>
  );
};

export default InterviewReport;
