
import React, { useEffect, useState } from 'react';
import {
  FiActivity,
  FiAward,
  FiBookOpen,
  FiCheckCircle,
  FiClock,
  FiRefreshCw,
  FiTarget,
  FiTrendingUp,
  FiAlertCircle,
} from 'react-icons/fi';

import LoadingSpinner from '../components/LoadingSpinner';
import {
  getReadiness,
  analyzeReadiness,
  getLearningRoadmap,
  updateRoadmapProgress,
} from '../api/readiness';

const Readiness = () => {
  const [readiness, setReadiness] = useState(null);
  const [roadmap, setRoadmap] = useState([]);
  const [candidateType, setCandidateType] = useState('fresher');

  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [updatingItem, setUpdatingItem] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadReadiness = async () => {
    try {
      setLoading(true);
      setError('');

      const readinessResponse = await getReadiness();
      const readinessData = readinessResponse.data?.data;

      setReadiness(readinessData || null);
      setCandidateType(readinessData?.candidateType || 'fresher');

      try {
        const roadmapResponse = await getLearningRoadmap();
        setRoadmap(roadmapResponse.data?.data || []);
      } catch (roadmapError) {
        console.error('Failed to load roadmap:', roadmapError);
        setRoadmap([]);
      }
    } catch (err) {
      if (err.response?.status === 404) {
        setReadiness(null);
        setRoadmap([]);
      } else {
        console.error('Failed to load readiness:', err);
        setError('Unable to load your placement readiness report.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReadiness();
  }, []);

  const handleAnalyze = async () => {
    try {
      setAnalyzing(true);
      setError('');
      setSuccess('');

      const response = await analyzeReadiness(candidateType);
      const report = response.data?.data;

      setReadiness(report || null);
      setRoadmap(report?.roadmap || []);

      try {
        const roadmapResponse = await getLearningRoadmap();
        setRoadmap(roadmapResponse.data?.data || []);
      } catch (roadmapError) {
        console.error('Failed to refresh roadmap:', roadmapError);
      }

      setSuccess('Your placement readiness report has been generated successfully.');
    } catch (err) {
      console.error('Readiness analysis failed:', err);

      setError(
        err.response?.data?.error ||
          'Unable to generate your readiness report. Please try again.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleRoadmapToggle = async (item) => {
    try {
      setUpdatingItem(item._id);
      setError('');
      setSuccess('');

      const response = await updateRoadmapProgress(
        item._id,
        !item.completed
      );

      const updatedItem = response.data?.data;

      setRoadmap((previous) =>
        previous.map((task) =>
          task._id === item._id ? updatedItem : task
        )
      );

      setSuccess('Roadmap progress updated successfully.');
    } catch (err) {
      console.error('Roadmap update failed:', err);

      setError(
        err.response?.data?.error ||
          'Unable to update roadmap progress.'
      );
    } finally {
      setUpdatingItem(null);
    }
  };

  const scores = readiness?.componentScores || {};

  const completedTasks = roadmap.filter(
    (item) => item.completed
  ).length;

  const roadmapProgress = roadmap.length
    ? Math.round((completedTasks / roadmap.length) * 100)
    : 0;

  const scoreCards = [
    {
      title: 'Resume Score',
      value: scores.resume,
      icon: <FiBookOpen />,
      description: 'Resume quality and information',
    },
    {
      title: 'Interview Score',
      value: scores.interview,
      icon: <FiActivity />,
      description: 'Technical interview performance',
    },
    {
      title: 'Technical Skills',
      value: scores.skills,
      icon: <FiTarget />,
      description: 'Technical assessment performance',
    },
  ];

  const formatScore = (score) =>
    score === null || score === undefined
      ? 'Not assessed'
      : `${Number(score).toFixed(1)}%`;

  if (loading) {
    return (
      <LoadingSpinner
        fullScreen={false}
        message="Loading placement readiness..."
      />
    );
  }

  return (
    <div className="readiness-page container">
      <div className="readiness-header">
        <div>
          <span className="badge badge-primary">
            AI Career Assessment
          </span>

          <h1 className="readiness-title">
            Placement <span className="gradient-text">Readiness</span>
          </h1>

          <p className="readiness-subtitle">
            Understand your current skills, identify improvement areas,
            and follow a personalized learning roadmap.
          </p>
        </div>

        <button
          className="btn-primary readiness-refresh"
          onClick={handleAnalyze}
          disabled={analyzing}
        >
          <FiRefreshCw className={analyzing ? 'readiness-spin' : ''} />
          {analyzing
            ? 'Analyzing...'
            : readiness
              ? 'Refresh Assessment'
              : 'Generate Assessment'}
        </button>
      </div>

      {error && (
        <div className="readiness-alert readiness-error">
          <FiAlertCircle />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="readiness-alert readiness-success">
          <FiCheckCircle />
          <span>{success}</span>
        </div>
      )}

      {!readiness ? (
        <div className="glass-card readiness-empty">
          <div className="readiness-empty-icon">
            <FiTrendingUp />
          </div>

          <h2>Your Readiness Report Is Not Available Yet</h2>

          <p>
            Complete your resume upload, interview, and skill assessment
            to generate your personalized placement readiness report.
          </p>

          <label htmlFor="candidateType">
            Select your candidate type
          </label>

          <select
            id="candidateType"
            value={candidateType}
            onChange={(e) => setCandidateType(e.target.value)}
          >
            <option value="fresher">Fresher</option>
            <option value="internship">Internship</option>
            <option value="experienced">Experienced</option>
          </select>

          <button
            className="btn-primary"
            onClick={handleAnalyze}
            disabled={analyzing}
          >
            {analyzing ? 'Generating Report...' : 'Generate Readiness Report'}
          </button>
        </div>
      ) : (
        <>
          {/* Overall Readiness */}
          <section className="readiness-overview">
            <div className="glass-card readiness-score-card">
              <div className="readiness-score-icon">
                <FiAward />
              </div>

              <div>
                <span className="readiness-label">
                  Overall Readiness Score
                </span>

                <div className="readiness-score">
                  {readiness.overallScore === null
                    ? '--'
                    : Number(readiness.overallScore).toFixed(1)}
                  <span>/100</span>
                </div>

                <span className="readiness-classification">
                  {readiness.classification}
                </span>
              </div>
            </div>

            <div className="glass-card readiness-status-card">
              <span className="readiness-label">
                Assessment Status
              </span>

              <h3>
                {readiness.assessmentStatus === 'completed'
                  ? 'All Assessments Completed'
                  : 'Assessment Incomplete'}
              </h3>

              <p>
                Candidate Type:{' '}
                <strong>
                  {readiness.candidateType || 'Fresher'}
                </strong>
              </p>

              <p>
                Last Updated:{' '}
                {readiness.calculatedAt
                  ? new Date(readiness.calculatedAt).toLocaleDateString()
                  : 'Not available'}
              </p>
            </div>
          </section>

          {/* Component Scores */}
          <section className="readiness-section">
            <div className="readiness-section-heading">
              <div>
                <h2>Performance Breakdown</h2>
                <p>Your performance across three assessment areas.</p>
              </div>
            </div>

            <div className="readiness-score-grid">
              {scoreCards.map((card) => (
                <div className="glass-card readiness-component-card" key={card.title}>
                  <div className="readiness-component-top">
                    <div className="readiness-component-icon">
                      {card.icon}
                    </div>

                    <span className="readiness-component-value">
                      {formatScore(card.value)}
                    </span>
                  </div>

                  <h3>{card.title}</h3>
                  <p>{card.description}</p>

                  <div className="readiness-progress-track">
                    <div
                      className="readiness-progress-fill"
                      style={{
                        width: `${
                          card.value === null || card.value === undefined
                            ? 0
                            : Math.max(0, Math.min(100, card.value))
                        }%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* AI Analysis */}
          <section className="readiness-section">
            <div className="readiness-section-heading">
              <div>
                <h2>AI-Powered Analysis</h2>
                <p>Personalized feedback based on your assessment data.</p>
              </div>
            </div>

            <div className="glass-card readiness-analysis-card">
              <h3>Overall Summary</h3>
              <p>
                {readiness.aiAnalysis?.summary ||
                  'No AI summary available yet.'}
              </p>

              <div className="readiness-analysis-grid">
                <div>
                  <h4>Resume Analysis</h4>
                  <p>
                    {readiness.aiAnalysis?.resumeAnalysis ||
                      'No resume analysis available.'}
                  </p>
                </div>

                <div>
                  <h4>Interview Analysis</h4>
                  <p>
                    {readiness.aiAnalysis?.interviewAnalysis ||
                      'No interview analysis available.'}
                  </p>
                </div>

                <div>
                  <h4>Skill Analysis</h4>
                  <p>
                    {readiness.aiAnalysis?.skillAnalysis ||
                      'No skill analysis available.'}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Strengths and Weaknesses */}
          <section className="readiness-section">
            <div className="readiness-insights-grid">
              <div className="glass-card readiness-insight-card">
                <h3>
                  <FiCheckCircle /> Your Strengths
                </h3>

                {readiness.strengths?.length ? (
                  <ul>
                    {readiness.strengths.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>No strengths identified yet.</p>
                )}
              </div>

              <div className="glass-card readiness-insight-card">
                <h3>
                  <FiTarget /> Areas to Improve
                </h3>

                {readiness.weakAreas?.length ? (
                  <ul>
                    {readiness.weakAreas.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>No weak areas identified yet.</p>
                )}
              </div>

              <div className="glass-card readiness-insight-card">
                <h3>
                  <FiTrendingUp /> Missing Industry Skills
                </h3>

                {readiness.missingSkills?.length ? (
                  <ul>
                    {readiness.missingSkills.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>No missing skills identified.</p>
                )}
              </div>

              <div className="glass-card readiness-insight-card">
                <h3>
                  <FiBookOpen /> AI Recommendations
                </h3>

                {readiness.recommendations?.length ? (
                  <ul>
                    {readiness.recommendations.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>No recommendations available yet.</p>
                )}

                {readiness.aiAnalysis?.communicationGaps?.length > 0 && (
                  <>
                    <h4 className="readiness-subheading">
                      Communication Gaps
                    </h4>
                    <ul>
                      {readiness.aiAnalysis.communicationGaps.map(
                        (item, index) => (
                          <li key={index}>{item}</li>
                        )
                      )}
                    </ul>
                  </>
                )}
              </div>
            </div>
          </section>

          {/* Personalized Roadmap */}
          <section className="readiness-section">
            <div className="readiness-section-heading roadmap-heading">
              <div>
                <h2>Personalized Learning Roadmap</h2>
                <p>Complete your tasks to improve your placement readiness.</p>
              </div>

              <div className="roadmap-completion">
                <strong>{completedTasks}/{roadmap.length}</strong>
                <span>Tasks completed</span>
              </div>
            </div>

            <div className="glass-card roadmap-progress-card">
              <div className="roadmap-progress-info">
                <span>Overall Roadmap Progress</span>
                <strong>{roadmapProgress}%</strong>
              </div>

              <div className="readiness-progress-track">
                <div
                  className="readiness-progress-fill roadmap-fill"
                  style={{ width: `${roadmapProgress}%` }}
                />
              </div>
            </div>

            {roadmap.length === 0 ? (
              <div className="glass-card roadmap-empty">
                <FiBookOpen />
                <p>No roadmap tasks are available. Generate a new assessment.</p>
              </div>
            ) : (
              <div className="roadmap-list">
                {roadmap.map((item) => (
                  <div
                    className={`glass-card roadmap-item ${
                      item.completed ? 'roadmap-item-completed' : ''
                    }`}
                    key={item._id}
                  >
                    <label className="roadmap-checkbox">
                      <input
                        type="checkbox"
                        checked={Boolean(item.completed)}
                        disabled={updatingItem === item._id}
                        onChange={() => handleRoadmapToggle(item)}
                      />

                      <span className="roadmap-checkmark">
                        <FiCheckCircle />
                      </span>
                    </label>

                    <div className="roadmap-item-content">
                      <div className="roadmap-item-tags">
                        <span className="roadmap-category">
                          {item.category}
                        </span>

                        <span className={`roadmap-priority priority-${item.priority}`}>
                          {item.priority} priority
                        </span>
                      </div>

                      <h3>{item.title}</h3>
                      <p>{item.description}</p>

                      {item.completedAt && (
                        <span className="roadmap-completed-date">
                          <FiClock />
                          Completed on{' '}
                          {new Date(item.completedAt).toLocaleDateString()}
                        </span>
                      )}

                      {updatingItem === item._id && (
                        <span className="roadmap-updating">
                          Updating progress...
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <style>{`
        .readiness-page {
          padding-top: 2rem;
          padding-bottom: 4rem;
          color: var(--text-primary);
        }

        .readiness-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          flex-wrap: wrap;
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .readiness-title {
          font-family: 'Outfit', sans-serif;
          font-size: 2.35rem;
          font-weight: 800;
          margin-top: 0.5rem;
        }

        .readiness-subtitle {
          color: var(--text-secondary);
          max-width: 650px;
          margin-top: 0.5rem;
        }

        .readiness-refresh {
          display: flex;
          align-items: center;
          gap: 0.6rem;
        }

        .readiness-spin {
          animation: readinessSpin 1s linear infinite;
        }

        @keyframes readinessSpin {
          to { transform: rotate(360deg); }
        }

        .readiness-alert {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          padding: 1rem 1.2rem;
          border-radius: var(--radius-md);
          margin-bottom: 1.5rem;
        }

        .readiness-error {
          background: rgba(189, 98, 107, 0.12);
          color: #9e3f4b;
        }

        .readiness-success {
          background: rgba(102, 142, 131, 0.14);
          color: #356b5d;
        }

        .readiness-empty {
          max-width: 650px;
          margin: 3rem auto;
          padding: 3rem 2rem;
          text-align: center;
        }

        .readiness-empty-icon {
          font-size: 2.5rem;
          color: var(--primary);
          margin-bottom: 1rem;
        }

        .readiness-empty h2 {
          font-family: 'Outfit', sans-serif;
          margin-bottom: 0.7rem;
        }

        .readiness-empty p {
          color: var(--text-secondary);
          margin-bottom: 1.5rem;
        }

        .readiness-empty label {
          display: block;
          font-weight: 600;
          margin-bottom: 0.5rem;
        }

        .readiness-empty select {
          width: 100%;
          max-width: 320px;
          padding: 0.8rem;
          margin: 0 auto 1.2rem;
          display: block;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          background: #fff;
          color: var(--text-primary);
        }

        .readiness-overview {
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          gap: 1.25rem;
          margin-bottom: 2.5rem;
        }

        .readiness-score-card,
        .readiness-status-card {
          padding: 1.75rem;
          display: flex;
          align-items: center;
          gap: 1.25rem;
        }

        .readiness-score-icon,
        .readiness-component-icon {
          width: 52px;
          height: 52px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: var(--radius-md);
          background: rgba(71, 125, 131, 0.13);
          color: var(--primary);
          font-size: 1.5rem;
        }

        .readiness-label {
          display: block;
          font-size: 0.85rem;
          color: var(--text-muted);
          font-weight: 600;
        }

        .readiness-score {
          font-family: 'Outfit', sans-serif;
          font-size: 2.5rem;
          font-weight: 800;
          line-height: 1.25;
        }

        .readiness-score span {
          font-size: 1rem;
          color: var(--text-muted);
          margin-left: 0.25rem;
        }

        .readiness-classification {
          display: inline-block;
          margin-top: 0.35rem;
          color: var(--primary-dark);
          font-weight: 700;
        }

        .readiness-status-card {
          display: block;
        }

        .readiness-status-card h3 {
          font-family: 'Outfit', sans-serif;
          margin: 0.5rem 0;
        }

        .readiness-status-card p {
          color: var(--text-secondary);
          font-size: 0.9rem;
        }

        .readiness-section {
          margin-top: 2.5rem;
        }

        .readiness-section-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.2rem;
        }

        .readiness-section-heading h2 {
          font-family: 'Outfit', sans-serif;
          font-size: 1.55rem;
          font-weight: 750;
        }

        .readiness-section-heading p {
          color: var(--text-secondary);
          font-size: 0.9rem;
        }

        .readiness-score-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.2rem;
        }

        .readiness-component-card {
          padding: 1.4rem;
        }

        .readiness-component-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .readiness-component-value {
          font-weight: 750;
          color: var(--primary-dark);
        }

        .readiness-component-card h3 {
          font-family: 'Outfit', sans-serif;
          font-size: 1.1rem;
        }

        .readiness-component-card p {
          color: var(--text-secondary);
          font-size: 0.83rem;
          margin: 0.25rem 0 1rem;
        }

        .readiness-progress-track {
          height: 9px;
          background: rgba(83, 101, 117, 0.14);
          border-radius: 20px;
          overflow: hidden;
        }

        .readiness-progress-fill {
          height: 100%;
          background: var(--gradient-primary);
          border-radius: inherit;
          transition: width 0.4s ease;
        }

        .readiness-analysis-card {
          padding: 1.6rem;
        }

        .readiness-analysis-card h3,
        .readiness-analysis-grid h4 {
          font-family: 'Outfit', sans-serif;
          margin-bottom: 0.6rem;
        }

        .readiness-analysis-card p {
          color: var(--text-secondary);
          line-height: 1.7;
          white-space: pre-line;
        }

        .readiness-analysis-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.5rem;
          margin-top: 1.5rem;
          padding-top: 1.5rem;
          border-top: 1px solid var(--border-color);
        }

        .readiness-insights-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.2rem;
        }

        .readiness-insight-card {
          padding: 1.5rem;
        }

        .readiness-insight-card h3 {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          font-family: 'Outfit', sans-serif;
          font-size: 1.1rem;
          margin-bottom: 1rem;
        }

        .readiness-insight-card h3 svg {
          color: var(--primary);
        }

        .readiness-insight-card ul {
          padding-left: 1.2rem;
          color: var(--text-secondary);
        }

        .readiness-insight-card li {
          margin-bottom: 0.55rem;
        }

        .readiness-insight-card > p {
          color: var(--text-secondary);
        }

        .readiness-subheading {
          margin-top: 1rem;
          margin-bottom: 0.5rem;
        }

        .roadmap-completion {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }

        .roadmap-completion strong {
          font-size: 1.3rem;
          color: var(--primary-dark);
        }

        .roadmap-completion span {
          font-size: 0.78rem;
          color: var(--text-muted);
        }

        .roadmap-progress-card {
          padding: 1.3rem 1.5rem;
          margin-bottom: 1.2rem;
        }

        .roadmap-progress-info {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.75rem;
          font-size: 0.9rem;
        }

        .roadmap-progress-info strong {
          color: var(--primary-dark);
        }

        .roadmap-fill {
          background: var(--gradient-accent);
        }

        .roadmap-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .roadmap-item {
          display: flex;
          align-items: flex-start;
          gap: 1rem;
          padding: 1.4rem;
          transition: var(--transition);
        }

        .roadmap-item:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-card-hover);
        }

        .roadmap-checkbox {
          cursor: pointer;
          padding-top: 0.2rem;
        }

        .roadmap-checkbox input {
          position: absolute;
          opacity: 0;
          width: 1px;
          height: 1px;
        }

        .roadmap-checkmark {
          width: 26px;
          height: 26px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid var(--border-color);
          border-radius: 50%;
          color: transparent;
          font-size: 1.2rem;
        }

        .roadmap-checkbox input:checked + .roadmap-checkmark {
          color: var(--accent-2);
          border-color: var(--accent-2);
        }

        .roadmap-checkbox input:disabled + .roadmap-checkmark {
          opacity: 0.5;
          cursor: wait;
        }

        .roadmap-item-content {
          flex: 1;
          min-width: 0;
        }

        .roadmap-item-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-bottom: 0.55rem;
        }

        .roadmap-category,
        .roadmap-priority {
          display: inline-block;
          padding: 0.2rem 0.65rem;
          border-radius: 20px;
          font-size: 0.72rem;
          font-weight: 700;
          text-transform: capitalize;
        }

        .roadmap-category {
          background: rgba(71, 125, 131, 0.12);
          color: var(--primary-dark);
        }

        .priority-high {
          background: rgba(189, 98, 107, 0.12);
          color: #a34c57;
        }

        .priority-medium {
          background: rgba(181, 139, 97, 0.15);
          color: #946c3e;
        }

        .priority-low {
          background: rgba(102, 142, 131, 0.14);
          color: #477668;
        }

        .roadmap-item-content h3 {
          font-family: 'Outfit', sans-serif;
          font-size: 1.1rem;
          margin-bottom: 0.3rem;
        }

        .roadmap-item-content p {
          color: var(--text-secondary);
          font-size: 0.9rem;
        }

        .roadmap-item-completed h3 {
          text-decoration: line-through;
          opacity: 0.7;
        }

        .roadmap-completed-date,
        .roadmap-updating {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          margin-top: 0.65rem;
          font-size: 0.78rem;
          color: var(--accent-2);
        }

        .roadmap-empty {
          padding: 2rem;
          text-align: center;
          color: var(--text-secondary);
        }

        .roadmap-empty svg {
          font-size: 1.8rem;
          color: var(--primary);
          margin-bottom: 0.5rem;
        }

        @media (max-width: 900px) {
          .readiness-overview {
            grid-template-columns: 1fr;
          }

          .readiness-score-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 650px) {
          .readiness-title {
            font-size: 1.8rem;
          }

          .readiness-header {
            flex-direction: column;
          }

          .readiness-refresh {
            width: 100%;
            justify-content: center;
          }

          .readiness-analysis-grid,
          .readiness-insights-grid {
            grid-template-columns: 1fr;
          }

          .readiness-score-card {
            padding: 1.3rem;
          }

          .readiness-score {
            font-size: 2rem;
          }

          .readiness-section-heading {
            align-items: flex-start;
          }

          .roadmap-item {
            padding: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default Readiness;
