import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { getInterviewMediaStream } from '../utils/interviewMediaStore';
import {
  getInterviewById,
  submitAnswer,
  skipQuestion,
  endInterview
} from '../api/interview';
import DifficultyMeter from '../components/DifficultyMeter';
import LoadingSpinner from '../components/LoadingSpinner';
import VideoInterviewPanel from '../components/VideoInterviewPanel';
import {
  FiClock,
  FiSend,
  FiSkipForward,
  FiTrendingUp,
  FiTrendingDown,
  FiMinus,
  FiCheckCircle,
  FiAward,
  FiAlertCircle,
  FiHelpCircle,
  FiArrowRight,
  FiList,
  FiXCircle,
  FiFlag,
  FiMessageSquare
} from 'react-icons/fi';

const InterviewRoom = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  // State declarations must come before using interview.
  const [interview, setInterview] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const [ending, setEnding] = useState(false);

  // Get the camera stream from the shared media store.
  const mediaStream = getInterviewMediaStream();

  // Candidate name is now safely derived after interview state exists.
  const candidateName =
  interview?.user?.name ||
  interview?.candidate?.name ||
  interview?.candidateName ||
  interview?.userName ||
  user?.name ||
  user?.fullName ||
  user?.username ||
  'there';

  // Difficulty adjustment animation state
  const [difficultyDelta, setDifficultyDelta] = useState(null);
  const prevDifficultyRef = useRef(null);

  // Evaluation modal/drawer state
  const [showEvaluation, setShowEvaluation] = useState(false);
  const [latestEvaluation, setLatestEvaluation] = useState(null);

  // Completion modal state
  const [showCompletionModal, setShowCompletionModal] = useState(false);

  // Timer
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  useEffect(() => {
    const timerInterval = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timerInterval);
  }, []);

  const formatTimer = (totalSec) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Helper to extract active question
  const resolveActiveQuestion = (intData) => {
    if (!intData || !intData.questions || intData.questions.length === 0) {
      return null;
    }

    const unanswered = intData.questions.find(
      (q) => !q.answer && !q.skipped && q.score === undefined
    );

    return unanswered || intData.questions[intData.questions.length - 1];
  };

  // Fetch interview data on mount
  useEffect(() => {
    const fetchInterview = async () => {
      try {
        setLoading(true);

        const res = await getInterviewById(id);
        const data = res.data?.interview || res.data?.data || res.data;

        setInterview(data);

        if (data.status === 'completed') {
          navigate(`/interview/${id}/report`, { replace: true });
          return;
        }

        const activeQ = resolveActiveQuestion(data);
        setCurrentQuestion(activeQ);

        prevDifficultyRef.current =
          data.currentDifficulty || data.difficulty || 2;
      } catch (err) {
        console.error('Failed to load interview room:', err);
        toast.error('Failed to load interview session.');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchInterview();
  }, [id, navigate]);

  const currentDifficulty =
    interview?.currentDifficulty ||
    interview?.difficulty ||
    currentQuestion?.difficulty ||
    2;

  const questionsList = interview?.questions || [];

  const currentQuestionIndex = currentQuestion
    ? questionsList.findIndex(
        (q) =>
          (q._id || q.id) ===
          (currentQuestion._id || currentQuestion.id)
      )
    : 0;

  const questionNumber =
    currentQuestionIndex >= 0
      ? currentQuestionIndex + 1
      : questionsList.length;

  const totalQuestions = interview?.totalQuestions || 10;
  // Clear the previous answer whenever a new question becomes active.
    useEffect(() => {
      setAnswer('');
    }, [
      currentQuestion?._id,
      currentQuestion?.id
    ]);

  // Handle Answer Submission
  const handleSubmitAnswer = async (e) => {
    e?.preventDefault();

    if (!answer.trim() || submitting || skipping) return;

    setSubmitting(true);

    try {
      const res = await submitAnswer(id, {
        answer: answer.trim(),
        questionId: currentQuestion?._id || currentQuestion?.id
      });

      const updated =
        res.data?.interview || res.data?.data || res.data;

      const evalData =
        res.data?.evaluation ||
        res.data?.latestEvaluation || {
          score: updated?.latestScore ?? 8,
          feedback:
            updated?.latestFeedback || 'Good technical explanation.'
        };

      // Check difficulty shift
      const newDiff =
        updated.currentDifficulty ||
        updated.difficulty ||
        currentDifficulty;

      if (prevDifficultyRef.current !== null) {
        if (newDiff > prevDifficultyRef.current) {
          setDifficultyDelta('up');
        } else if (newDiff < prevDifficultyRef.current) {
          setDifficultyDelta('down');
        } else {
          setDifficultyDelta('same');
        }
      }

      prevDifficultyRef.current = newDiff;

      setInterview(updated);
      setLatestEvaluation(evalData);
      setShowEvaluation(true);
      setAnswer('');

      if (
        updated.status === 'completed' ||
        questionNumber >= totalQuestions
      ) {
        setShowCompletionModal(true);
      }
    } catch (err) {
      console.error('Submission failed:', err);

      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to submit answer.';

      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Question Skip
  const handleSkipQuestion = async () => {
    if (submitting || skipping) return;

    setSkipping(true);

    try {
      const res = await skipQuestion(id, {
        questionId: currentQuestion?._id || currentQuestion?.id
      });

      const updated =
        res.data?.interview || res.data?.data || res.data;

      const newDiff =
        updated.currentDifficulty ||
        updated.difficulty ||
        currentDifficulty;

      if (
        prevDifficultyRef.current &&
        newDiff < prevDifficultyRef.current
      ) {
        setDifficultyDelta('down');
      }

      prevDifficultyRef.current = newDiff;

      setInterview(updated);
      toast.info('Question skipped. Difficulty adjusted.');
      setAnswer('');

      if (
        updated.status === 'completed' ||
        questionNumber >= totalQuestions
      ) {
        setShowCompletionModal(true);
      } else {
        const nextQ = resolveActiveQuestion(updated);
        setCurrentQuestion(nextQ);
      }
    } catch (err) {
      console.error('Skip failed:', err);
      toast.error('Could not skip question.');
    } finally {
      setSkipping(false);
    }
  };

  // Advance to Next Question after reviewing evaluation
  const handleNextQuestion = () => {
    setShowEvaluation(false);

    if (
      showCompletionModal ||
      interview?.status === 'completed'
    ) {
      navigate(`/interview/${id}/report`);
      return;
    }

    const nextQ = resolveActiveQuestion(interview);
    setCurrentQuestion(nextQ);
  };

  // Finish or Abort early
  const handleEarlyEnd = async () => {
    if (
      window.confirm(
        'Are you sure you want to end this interview session now? Your current score will be evaluated.'
      )
    ) {
      setEnding(true);

      try {
        await endInterview(id);
        toast.success('Interview concluded.');
        navigate(`/interview/${id}/report`);
      } catch (err) {
        console.error('Failed to end interview:', err);
        navigate(`/interview/${id}/report`);
      } finally {
        setEnding(false);
      }
    }
  };

  if (loading) {
    return (
      <LoadingSpinner
        fullScreen={false}
        message="Entering adaptive interview room..."
      />
    );
  }

  return (
    <div className="interview-room-container container animate-fadeInUp">
      {/* Top Header Bar */}
      <header className="glass-card room-header-bar">
        <div className="header-meta-group">
          <div className="room-topic-badge">
            <span className="badge badge-primary">
              {interview?.topic || 'General Technical'}
            </span>

            <span className="q-counter">
              Question <strong>{Math.min(questionNumber, totalQuestions)}</strong> of {totalQuestions}
            </span>
          </div>

          <div className="difficulty-status-box">
            <span className="diff-title-label">
              Current Difficulty:
            </span>

            <DifficultyMeter
              level={currentDifficulty}
              showLabel={true}
              size="md"
            />

            {difficultyDelta && (
              <span className={`diff-shift-tag diff-${difficultyDelta}`}>
                {difficultyDelta === 'up' && (
                  <><FiTrendingUp /> Adjusted Up (+1)</>
                )}

                {difficultyDelta === 'down' && (
                  <><FiTrendingDown /> Adjusted Down (-1)</>
                )}

                {difficultyDelta === 'same' && (
                  <><FiMinus /> Baseline Maintained</>
                )}
              </span>
            )}
          </div>
        </div>

        <div className="header-actions-group">
          <div className="session-timer">
            <FiClock className="timer-icon" />
            <span className="timer-text">
              {formatTimer(secondsElapsed)}
            </span>
          </div>

          <button
            onClick={handleEarlyEnd}
            disabled={ending}
            className="btn-secondary end-early-btn"
            title="End session early and view report"
          >
            <FiFlag />
            <span>Finish</span>
          </button>
        </div>
      </header>

      {/* AI Interviewer and Candidate Camera */}
      <VideoInterviewPanel
        topic={interview?.topic || 'General Technical'}
        question={
          currentQuestion?.questionText ||
          currentQuestion?.question ||
          ''
        }
        candidateName={candidateName}
        currentAnswer={answer}
        initialStream={mediaStream}
        onTranscript={(spokenText) => setAnswer(spokenText)}
      />

      <div className="room-layout-grid">
        {/* Left Column */}
        <section className="room-main-col">
          <div className="glass-card question-display-card">
            <div className="question-header">
              <span className="badge badge-primary">
                Question #{Math.min(questionNumber, totalQuestions)}
              </span>

              <span className="question-category">
                {currentQuestion?.category || interview?.topic} • Level {currentQuestion?.difficulty || currentDifficulty}
              </span>
            </div>

            <h2 className="question-text">
              {currentQuestion?.questionText ||
                currentQuestion?.question ||
                'Explain the core architectural principles and runtime considerations for this scenario.'}
            </h2>

            {currentQuestion?.hints && (
              <div className="question-hint">
                <FiHelpCircle />
                <span>
                  <strong>Hint:</strong> {currentQuestion.hints}
                </span>
              </div>
            )}
          </div>

          {/* Answer Input Workspace */}
          <div className="glass-card answer-workspace-card">
            <div className="workspace-header">
              <label htmlFor="answer-input" className="workspace-label">
                <FiMessageSquare />
                <span>Your Technical Response</span>
              </label>

              <span className="word-count-hint">
                {answer.trim().split(/\s+/).filter(Boolean).length} words
              </span>
            </div>

            <textarea
              id="answer-input"
              rows={8}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Type your structured explanation, code snippet, algorithmic approach, and runtime trade-offs here..."
              className="answer-textarea"
              disabled={submitting || skipping}
            />

            <div className="workspace-actions-footer">
              <button
                type="button"
                onClick={handleSkipQuestion}
                disabled={submitting || skipping}
                className="btn-secondary skip-btn"
              >
                <FiSkipForward />
                <span>{skipping ? 'Skipping...' : 'Skip Question'}</span>
              </button>

              <button
                type="button"
                onClick={handleSubmitAnswer}
                disabled={!answer.trim() || submitting || skipping}
                className="btn-primary submit-btn"
              >
                {submitting ? (
                  <>
                    <div
                      className="loading-spinner"
                      style={{
                        width: '18px',
                        height: '18px',
                        borderWidth: '2px'
                      }}
                    ></div>
                    <span>Evaluating with Groq AI...</span>
                  </>
                ) : (
                  <>
                    <FiSend />
                    <span>Submit Answer</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Right Column: Q&A Progress and Log */}
        <aside className="room-sidebar-col">
          <div className="glass-card progress-panel">
            <div className="panel-header">
              <FiList />
              <h3 className="panel-title">Session Progress</h3>
            </div>

            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                style={{
                  width: `${(Math.min(questionNumber - 1, totalQuestions) / totalQuestions) * 100}%`
                }}
              ></div>
            </div>

            <div className="progress-fraction">
              <span>
                {Math.min(questionNumber - 1, totalQuestions)} of {totalQuestions} Answered
              </span>

              <span>
                {Math.round(
                  (Math.min(questionNumber - 1, totalQuestions) / totalQuestions) * 100
                )}%
              </span>
            </div>

            <div className="questions-timeline">
              {questionsList.map((q, idx) => {
                const isCurrent = idx === currentQuestionIndex;
                const isDone = q.score !== undefined || q.answer;
                const isSkipped = q.skipped;

                return (
                  <div
                    key={q._id || q.id || idx}
                    className={`timeline-item ${isCurrent ? 'timeline-active' : ''} ${
                      isDone ? 'timeline-done' : ''
                    }`}
                  >
                    <div className="timeline-dot">
                      {isDone ? (
                        <FiCheckCircle className="dot-icon text-success" />
                      ) : isSkipped ? (
                        <FiXCircle className="dot-icon text-muted" />
                      ) : (
                        <span>{idx + 1}</span>
                      )}
                    </div>

                    <div className="timeline-info">
                      <div className="timeline-title-row">
                        <span className="q-label">
                          Question {idx + 1}
                        </span>

                        {q.score !== undefined && (
                          <span className="score-pill">
                            {Number(q.score).toFixed(1)}/10
                          </span>
                        )}
                      </div>

                      <p className="timeline-snippet">
                        {q.questionText ||
                          q.question ||
                          `Technical Question #${idx + 1}`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* Evaluation Modal */}
      {showEvaluation && latestEvaluation && (
        <div className="evaluation-overlay animate-fadeInUp">
          <div className="glass-card evaluation-modal">
            <div className="eval-modal-header">
              <div className="eval-badge-group">
                <span className="badge badge-primary">
                  AI Evaluation
                </span>

                <span className="eval-score-pill">
                  Score: <strong>{Number(latestEvaluation.score ?? 8).toFixed(1)}</strong> / 10
                </span>
              </div>

              {difficultyDelta && (
                <div className={`eval-diff-status tag-${difficultyDelta}`}>
                  {difficultyDelta === 'up' && 'Difficulty Increased ↑'}
                  {difficultyDelta === 'down' && 'Difficulty Adjusted ↓'}
                  {difficultyDelta === 'same' && 'Difficulty Maintained →'}
                </div>
              )}
            </div>

            <div className="eval-modal-body">
              <h3 className="eval-subheading">
                Analysis &amp; Critique
              </h3>

              <p className="eval-feedback-text">
                {latestEvaluation.feedback ||
                  'Good articulation of core principles. Key concepts were covered.'}
              </p>

              {latestEvaluation.strengths && (
                <div className="eval-points-box box-strengths">
                  <h4 className="point-title text-success">
                    <FiCheckCircle /> Key Strengths
                  </h4>
                  <p>{latestEvaluation.strengths}</p>
                </div>
              )}

              {latestEvaluation.improvements && (
                <div className="eval-points-box box-improvements">
                  <h4 className="point-title text-warning">
                    <FiAlertCircle /> Areas to Deepen
                  </h4>
                  <p>{latestEvaluation.improvements}</p>
                </div>
              )}
            </div>

            <div className="eval-modal-footer">
              <button
                onClick={handleNextQuestion}
                className="btn-primary continue-q-btn"
              >
                <span>
                  {questionNumber >= totalQuestions
                    ? 'View Final Report'
                    : 'Proceed to Next Question'}
                </span>
                <FiArrowRight />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Completion Modal */}
      {showCompletionModal && (
        <div className="evaluation-overlay">
          <div className="glass-card completion-modal animate-fadeInUp">
            <div className="completion-icon-wrapper">
              <FiAward />
            </div>

            <h2 className="completion-title">
              Interview Completed!
            </h2>

            <p className="completion-desc">
              You have navigated all 10 adaptive questions. Our AI has generated your holistic report,
              topic mastery curves, and tailored recommendations.
            </p>

            <button
              onClick={() => navigate(`/interview/${id}/report`)}
              className="btn-primary completion-btn"
            >
              <span>Explore Comprehensive Report</span>
              <FiArrowRight />
            </button>
          </div>
        </div>
      )}

      <style>{`
        .interview-room-container {
          padding-top: 1.5rem;
          padding-bottom: 4rem;
        }

        .room-header-bar {
          padding: 1.25rem 2rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1.25rem;
          margin-bottom: 2rem;
          border: 1px solid rgba(99, 102, 241, 0.35);
        }

        .header-meta-group {
          display: flex;
          align-items: center;
          gap: 2rem;
          flex-wrap: wrap;
        }

        .room-topic-badge {
          display: flex;
          align-items: center;
          gap: 0.85rem;
        }

        .q-counter {
          font-size: 0.95rem;
          color: var(--text-secondary);
        }

        .q-counter strong {
          color: var(--text-primary);
        }

        .difficulty-status-box {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          border-left: 1px solid var(--glass-border);
          padding-left: 1.5rem;
        }

        .diff-title-label {
          font-size: 0.82rem;
          color: var(--text-muted);
          text-transform: uppercase;
          font-weight: 600;
        }

        .diff-shift-tag {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.2rem 0.65rem;
          border-radius: 999px;
          font-size: 0.75rem;
          font-weight: 700;
          animation: pulseGlow 1.5s infinite;
        }

        .diff-shift-tag.diff-up {
          background: rgba(16, 185, 129, 0.2);
          color: var(--accent-2);
          border: 1px solid rgba(16, 185, 129, 0.4);
        }

        .diff-shift-tag.diff-down {
          background: rgba(245, 158, 11, 0.2);
          color: var(--warning);
          border: 1px solid rgba(245, 158, 11, 0.4);
        }

        .diff-shift-tag.diff-same {
          background: rgba(99, 102, 241, 0.2);
          color: #a5b4fc;
          border: 1px solid rgba(99, 102, 241, 0.4);
        }

        .header-actions-group {
          display: flex;
          align-items: center;
          gap: 1.25rem;
        }

        .session-timer {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(0, 0, 0, 0.4);
          border: 1px solid var(--border-color);
          padding: 0.45rem 0.95rem;
          border-radius: var(--radius-sm);
        }

        .timer-icon {
          color: var(--primary);
        }

        .timer-text {
          font-family: 'Outfit', sans-serif;
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--text-primary);
          letter-spacing: 0.05em;
        }

        .end-early-btn {
          padding: 0.5rem 1.1rem;
          font-size: 0.85rem;
        }

        .room-layout-grid {
          display: grid;
          grid-template-columns: 1fr 340px;
          gap: 2rem;
          align-items: flex-start;
        }

        .question-display-card {
          padding: 2.25rem 2rem;
          margin-bottom: 1.5rem;
          border: 1px solid rgba(99, 102, 241, 0.3);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }

        .question-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.25rem;
        }

        .question-category {
          font-size: 0.82rem;
          color: var(--text-muted);
          font-weight: 600;
          text-transform: uppercase;
        }

        .question-text {
          font-family: 'Outfit', sans-serif;
          font-size: 1.45rem;
          font-weight: 700;
          line-height: 1.45;
          color: var(--text-primary);
        }

        .question-hint {
          display: flex;
          align-items: flex-start;
          gap: 0.5rem;
          margin-top: 1.25rem;
          padding: 0.75rem 1rem;
          background: rgba(99, 102, 241, 0.08);
          border-left: 3px solid var(--primary);
          border-radius: var(--radius-sm);
          font-size: 0.88rem;
          color: var(--text-secondary);
        }

        .answer-workspace-card {
          padding: 1.75rem 2rem;
        }

        .workspace-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 0.85rem;
        }

        .workspace-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.95rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .word-count-hint {
          font-size: 0.8rem;
          color: var(--text-muted);
        }

        .answer-textarea {
          width: 100%;
          min-height: 180px;
          background: rgba(0, 0, 0, 0.3);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-md);
          padding: 1.15rem;
          color: var(--text-primary);
          font-family: 'Inter', sans-serif;
          font-size: 0.95rem;
          line-height: 1.6;
          resize: vertical;
          outline: none;
          transition: var(--transition);
        }

        .answer-textarea:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2);
        }

        .workspace-actions-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 1.5rem;
        }

        .skip-btn {
          padding: 0.7rem 1.4rem;
        }

        .submit-btn {
          padding: 0.75rem 2rem;
        }

        .progress-panel {
          padding: 1.5rem;
        }

        .panel-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1.25rem;
          color: var(--text-primary);
        }

        .panel-title {
          font-family: 'Outfit', sans-serif;
          font-size: 1.15rem;
          font-weight: 700;
        }

        .progress-bar-track {
          width: 100%;
          height: 8px;
          background: rgba(255, 255, 255, 0.08);
          border-radius: 4px;
          overflow: hidden;
          margin-bottom: 0.5rem;
        }

        .progress-bar-fill {
          height: 100%;
          background: var(--gradient-primary);
          transition: width 0.4s ease;
        }

        .progress-fraction {
          display: flex;
          justify-content: space-between;
          font-size: 0.78rem;
          color: var(--text-muted);
          margin-bottom: 1.5rem;
        }

        .questions-timeline {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
          max-height: 480px;
          overflow-y: auto;
          padding-right: 0.4rem;
        }

        .timeline-item {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          padding: 0.75rem;
          border-radius: var(--radius-sm);
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid transparent;
          transition: var(--transition);
        }

        .timeline-active {
          background: rgba(99, 102, 241, 0.12);
          border-color: rgba(99, 102, 241, 0.4);
        }

        .timeline-dot {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.05);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--text-muted);
          flex-shrink: 0;
        }

        .timeline-active .timeline-dot {
          background: var(--primary);
          color: white;
        }

        .timeline-info {
          flex: 1;
          overflow: hidden;
        }

        .timeline-title-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 0.2rem;
        }

        .q-label {
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .score-pill {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--accent-2);
        }

        .timeline-snippet {
          font-size: 0.75rem;
          color: var(--text-muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .text-success { color: var(--accent-2); }
        .text-warning { color: var(--warning); }
        .text-muted { color: var(--text-muted); }

        .evaluation-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(10, 10, 15, 0.85);
          backdrop-filter: blur(10px);
          z-index: 2000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1.5rem;
        }

        .evaluation-modal {
          width: 100%;
          max-width: 620px;
          padding: 2.25rem;
          border: 1px solid rgba(99, 102, 241, 0.4);
          box-shadow: 0 25px 60px rgba(0, 0, 0, 0.6), var(--shadow-glow);
        }

        .eval-modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 1.25rem;
          border-bottom: 1px solid var(--glass-border);
          margin-bottom: 1.5rem;
        }

        .eval-badge-group {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .eval-score-pill {
          font-family: 'Outfit', sans-serif;
          font-size: 1.15rem;
          color: var(--text-primary);
        }

        .eval-score-pill strong {
          color: var(--accent-2);
        }

        .eval-diff-status {
          font-size: 0.82rem;
          font-weight: 700;
          padding: 0.25rem 0.65rem;
          border-radius: 999px;
        }

        .tag-up { background: rgba(16, 185, 129, 0.2); color: var(--accent-2); }
        .tag-down { background: rgba(245, 158, 11, 0.2); color: var(--warning); }
        .tag-same { background: rgba(99, 102, 241, 0.2); color: #a5b4fc; }

        .eval-subheading {
          font-family: 'Outfit', sans-serif;
          font-size: 1.15rem;
          font-weight: 700;
          margin-bottom: 0.6rem;
        }

        .eval-feedback-text {
          font-size: 0.95rem;
          color: var(--text-secondary);
          line-height: 1.6;
          margin-bottom: 1.5rem;
        }

        .eval-points-box {
          padding: 1rem 1.25rem;
          border-radius: var(--radius-sm);
          font-size: 0.88rem;
          line-height: 1.5;
          margin-bottom: 1rem;
        }

        .box-strengths {
          background: rgba(16, 185, 129, 0.08);
          border: 1px solid rgba(16, 185, 129, 0.25);
          color: #d1fae5;
        }

        .box-improvements {
          background: rgba(245, 158, 11, 0.08);
          border: 1px solid rgba(245, 158, 11, 0.25);
          color: #fef3c7;
        }

        .point-title {
          font-size: 0.9rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 0.4rem;
          margin-bottom: 0.35rem;
        }

        .eval-modal-footer {
          margin-top: 2rem;
          display: flex;
          justify-content: flex-end;
        }

        .continue-q-btn {
          padding: 0.85rem 2rem;
          font-size: 0.98rem;
        }

        .completion-modal {
          width: 100%;
          max-width: 500px;
          padding: 3rem 2rem;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .completion-icon-wrapper {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          background: var(--gradient-primary);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2.25rem;
          margin-bottom: 1.5rem;
          box-shadow: 0 10px 30px rgba(99, 102, 241, 0.5);
        }

        .completion-title {
          font-family: 'Outfit', sans-serif;
          font-size: 1.85rem;
          font-weight: 800;
          margin-bottom: 0.75rem;
        }

        .completion-desc {
          color: var(--text-secondary);
          font-size: 0.95rem;
          line-height: 1.6;
          margin-bottom: 2rem;
        }

        .completion-btn {
          width: 100%;
          padding: 0.85rem;
          font-size: 1rem;
        }

        @media (max-width: 992px) {
          .room-layout-grid {
            grid-template-columns: 1fr;
          }

          .difficulty-status-box {
            border-left: none;
            padding-left: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default InterviewRoom;
