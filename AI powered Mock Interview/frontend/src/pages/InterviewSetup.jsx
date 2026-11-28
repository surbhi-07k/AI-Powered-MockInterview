import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { startInterview } from '../api/interview';
import { getResume } from '../api/resume';
import { setInterviewMediaStream } from '../utils/interviewMediaStore';
import DifficultyMeter from '../components/DifficultyMeter';
import {
  FiPlay,
  FiCompass,
  FiLayers,
  FiZap,
  FiCheckCircle,
  FiEdit3,
  FiCode,
  FiCpu,
  FiDatabase,
  FiServer,
  FiGlobe
} from 'react-icons/fi';

const commonTopics = [
  { name: 'React', icon: <FiGlobe />, category: 'Frontend' },
  { name: 'JavaScript', icon: <FiCode />, category: 'Language' },
  { name: 'Node.js', icon: <FiServer />, category: 'Backend' },
  { name: 'Python', icon: <FiCode />, category: 'Language' },
  { name: 'Data Structures', icon: <FiLayers />, category: 'Core CS' },
  { name: 'System Design', icon: <FiCpu />, category: 'Architecture' },
  { name: 'MongoDB', icon: <FiDatabase />, category: 'Database' },
  { name: 'TypeScript', icon: <FiCode />, category: 'Language' },
  { name: 'CSS/HTML', icon: <FiGlobe />, category: 'Frontend' },
  { name: 'SQL', icon: <FiDatabase />, category: 'Database' },
];

const difficultyLevels = [
  {
    level: 1,
    title: 'Beginner',
    desc: 'Foundational syntax, basic concepts, and fundamental definitions.',
    color: '#10b981',
  },
  {
    level: 2,
    title: 'Easy',
    desc: 'Practical fundamentals, standard library APIs, and routine development tasks.',
    color: '#10b981',
  },
  {
    level: 3,
    title: 'Intermediate',
    desc: 'Real-world problem solving, debugging, component lifecycle, and state flow.',
    color: '#f59e0b',
  },
  {
    level: 4,
    title: 'Hard',
    desc: 'Deep architecture, concurrency patterns, low-level mechanics, and trade-offs.',
    color: '#f97316',
  },
  {
    level: 5,
    title: 'Expert',
    desc: 'High-scale distributed systems, compiler internals, and resilient architecture.',
    color: '#ef4444',
  },
];

const InterviewSetup = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [selectedTopic, setSelectedTopic] = useState(
    location.state?.selectedTopic || 'React'
  );
  const [customTopic, setCustomTopic] = useState('');
  const [isCustom, setIsCustom] = useState(false);
  const [difficulty, setDifficulty] = useState(2);
  const [resumeTopics, setResumeTopics] = useState([]);
  const [resumeReady, setResumeReady] = useState(false);
  const [checkingResume, setCheckingResume] = useState(true);
  const [resumeError, setResumeError] = useState('');
  const [starting, setStarting] = useState(false);
  const [mediaStream, setMediaStream] = useState(null);
  const [devicesReady, setDevicesReady] = useState(false);
  const [mediaError, setMediaError] = useState('');
  const previewRef = useRef(null);

  useEffect(() => {
    if (previewRef.current && mediaStream) previewRef.current.srcObject = mediaStream;
  }, [mediaStream]);

  const enableCameraAndMic = async () => {
  // Remove old notifications before showing the device status
  toast.dismiss();

  try {
    setMediaError('');

    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true
    });

    mediaStream?.getTracks().forEach((track) => track.stop());

    setMediaStream(stream);
    setDevicesReady(true);

  } catch (error) {
    console.error('Unable to access camera/microphone:', error);

    setDevicesReady(false);

    setMediaError(
      'Please allow access to both your camera and microphone in your browser settings.'
    );

    toast.error('Camera and microphone access is required.', {
      autoClose: 3000,
      pauseOnHover: false,
      pauseOnFocusLoss: false
    });
  }
};

  useEffect(() => () => {
    // The stream is passed to the interview room; do not stop it during navigation.
  }, []);

  // Check if resume topics are available
  // Check whether an analysed resume exists
useEffect(() => {
  toast.dismiss();
  const fetchResumeTopics = async () => {
    try {
      setCheckingResume(true);
      setResumeError('');

      const res = await getResume();

      const parsed =
        res.data?.resume ||
        res.data?.data?.resume ||
        res.data?.data ||
        res.data;

      const hasParsedResume =
        typeof parsed?.parsedText === 'string' &&
        parsed.parsedText.trim().length > 0;

      setResumeReady(hasParsedResume);

      if (hasParsedResume) {
        setResumeTopics(parsed.suggestedTopics || []);
      } else {
        setResumeTopics([]);
        setResumeError(
          'Please upload and analyse your resume before starting an interview.'
        );
      }
    } catch (error) {
      console.error('Resume verification failed:', error);

      setResumeReady(false);
      setResumeTopics([]);
      setResumeError(
        'Unable to verify your resume. Please upload and analyse your resume first.'
      );
    } finally {
      setCheckingResume(false);
    }
  };

  fetchResumeTopics();
}, []);;

  const handleSelectPredefined = (topicName) => {
    setSelectedTopic(topicName);
    setIsCustom(false);
    setCustomTopic('');
  };

  const handleCustomChange = (e) => {
    setCustomTopic(e.target.value);
    setIsCustom(true);
    setSelectedTopic(e.target.value);
  };

  const handleStart = async () => {
    const finalTopic = isCustom ? customTopic.trim() : selectedTopic;
    if (!finalTopic) {
      toast.error('Please select or specify an interview topic.');
      return;
    }
    if (checkingResume) {
      toast.info('Please wait while we verify your resume.');
      return;
    }

    if (!resumeReady) {
      toast.error('Please upload and analyse your resume first.');
      navigate('/resume');
      return;
    }
    const hasLiveCamera = mediaStream?.getVideoTracks().some(
  (track) => track.readyState === 'live'
);

const hasLiveMicrophone = mediaStream?.getAudioTracks().some(
  (track) => track.readyState === 'live'
);

if (!devicesReady || !hasLiveCamera || !hasLiveMicrophone) {
  setDevicesReady(false);
  toast.error(
    'Your camera or microphone is disconnected. Please enable both devices again.'
  );
  return;
}

    setStarting(true);
    try {
      const res = await startInterview({
        topic: finalTopic,
        difficulty: Number(difficulty),
      });

      const interview = res.data?.interview || res.data?.data || res.data;
      const interviewId = interview._id || interview.id;

      setInterviewMediaStream(mediaStream);
      navigate(`/interview/${interviewId}`);
    } catch (err) {
  console.error('Failed to start interview:', {
    message: err.message,
    status: err.response?.status,
    response: err.response?.data,
  });

  const errorMessage =
    err.response?.data?.error ||
    err.response?.data?.message ||
    'Failed to start interview. Please check the backend terminal.';

  toast.error(errorMessage);
} finally {
  setStarting(false);
}
  };

  return (
    <div className="setup-page container animate-fadeInUp">
      <div className="page-header">
        <span className="badge badge-primary">Session Configuration</span>
        <h1 className="section-title">Configure Adaptive Mock Interview</h1>
        <p className="section-subtitle">
          Select your technical domain and starting difficulty. During the session, our AI will dynamically 
          modulate question complexity based on how well you answer.
        </p>
      </div>

      <div className="glass-card setup-card">
  <h3>Resume Verification</h3>

  {checkingResume ? (
    <p>Checking your uploaded resume...</p>
  ) : resumeReady ? (
    <p style={{ color: '#10b981' }}>
      ✓ Your resume has been uploaded and analysed successfully.
    </p>
  ) : (
    <div>
      <p style={{ color: '#ef4444' }}>{resumeError}</p>

      <button
        type="button"
        className="btn-primary"
        onClick={() => navigate('/resume')}
      >
        Upload Resume
      </button>
    </div>
  )}
</div>

      <div className="setup-container">
        {/* Step 1: Topic Selection */}
        <div className="glass-card setup-card">
          <div className="card-header-row">
            <div className="step-badge">1</div>
            <div>
              <h2 className="card-title">Choose Topic</h2>
              <p className="card-desc">Select from popular tech stacks, resume insights, or enter your own.</p>
            </div>
          </div>

          {/* Resume Tailored Topics if available */}
          {resumeTopics.length > 0 && (
            <div className="resume-topics-section">
              <span className="sub-heading">
                <FiCompass /> Suggested from your Resume
              </span>
              <div className="topics-grid">
                {resumeTopics.map((topic, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSelectPredefined(topic)}
                    className={`topic-card ${
                      !isCustom && selectedTopic === topic ? 'topic-card-active' : ''
                    }`}
                  >
                    <div className="topic-card-icon">
                      <FiZap />
                    </div>
                    <span className="topic-card-title">{topic}</span>
                    {!isCustom && selectedTopic === topic && (
                      <FiCheckCircle className="check-icon" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Standard Common Topics */}
          <div className="standard-topics-section">
            <span className="sub-heading">Popular Technologies</span>
            <div className="topics-grid">
              {commonTopics.map((topic, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSelectPredefined(topic.name)}
                  className={`topic-card ${
                    !isCustom && selectedTopic === topic.name ? 'topic-card-active' : ''
                  }`}
                >
                  <div className="topic-card-icon">{topic.icon}</div>
                  <div className="topic-text-col">
                    <span className="topic-card-title">{topic.name}</span>
                    <span className="topic-category">{topic.category}</span>
                  </div>
                  {!isCustom && selectedTopic === topic.name && (
                    <FiCheckCircle className="check-icon" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Topic Input */}
          <div className="custom-topic-section">
            <span className="sub-heading">
              <FiEdit3 /> Or Enter a Custom Topic / Sub-domain
            </span>
            <div className="custom-input-wrap">
              <input
                type="text"
                placeholder="e.g. Next.js App Router, GraphQL Microservices, Redis Caching"
                value={customTopic}
                onChange={handleCustomChange}
                className={`input-field ${isCustom && customTopic ? 'custom-active' : ''}`}
              />
            </div>
          </div>
        </div>

        {/* Step 2: Difficulty Selection */}
        <div className="glass-card setup-card">
          <div className="card-header-row">
            <div className="step-badge">2</div>
            <div>
              <h2 className="card-title">Initial Difficulty Baseline</h2>
              <p className="card-desc">
                The engine adapts up or down after each answer. Choose your baseline starting level.
              </p>
            </div>
          </div>

          <div className="difficulty-options-list">
            {difficultyLevels.map((lvl) => {
              const isSelected = difficulty === lvl.level;
              return (
                <div
                  key={lvl.level}
                  onClick={() => setDifficulty(lvl.level)}
                  className={`difficulty-option-card ${
                    isSelected ? 'difficulty-selected' : ''
                  }`}
                >
                  <div className="diff-header-row">
                    <div className="diff-left">
                      <span
                        className="diff-badge"
                        style={{
                          backgroundColor: `${lvl.color}25`,
                          color: lvl.color,
                          borderColor: `${lvl.color}50`,
                        }}
                      >
                        Level {lvl.level}
                      </span>
                      <h4 className="diff-title">{lvl.title}</h4>
                    </div>
                    <DifficultyMeter level={lvl.level} showLabel={false} size="sm" />
                  </div>
                  <p className="diff-desc">{lvl.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 3: Camera and microphone verification */}
        <div className="glass-card setup-card">
          <div className="card-header-row">
            <div className="step-badge">3</div>
            <div>
              <h2 className="card-title">Camera & Microphone Check</h2>
              <p className="card-desc">Enable both devices and check your live camera preview before starting.</p>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '1rem', alignItems: 'center' }}>
            <div style={{ background: '#111827', borderRadius: '12px', overflow: 'hidden', minHeight: '190px' }}>
              <video ref={previewRef} autoPlay muted playsInline style={{ width: '100%', minHeight: '190px', objectFit: 'cover' }} />
            </div>
            <div>
              <p style={{ color: 'var(--text-secondary)' }}>
                {devicesReady ? 'Your camera and microphone are connected.' : 'Click below and allow camera and microphone permissions.'}
              </p>
              <button type="button" className="btn-secondary" onClick={enableCameraAndMic}>
                {devicesReady ? 'Refresh Camera & Microphone' : 'Enable Camera & Microphone'}
              </button>
              {mediaError && <p role="alert" style={{ color: '#ef4444', marginTop: '.75rem' }}>{mediaError}</p>}
              {devicesReady && <p style={{ color: '#10b981', marginTop: '.75rem' }}>✓ Camera ready &nbsp; ✓ Microphone ready</p>}
            </div>
          </div>
        </div>

        {/* Summary & Start Bar */}
        <div className="glass-card start-summary-bar">
          <div className="summary-details">
            <div className="summary-col">
              <span className="summary-label">Target Topic</span>
              <strong className="summary-value gradient-text">
                {isCustom ? customTopic || 'Custom' : selectedTopic}
              </strong>
            </div>
            <div className="summary-divider"></div>
            <div className="summary-col">
              <span className="summary-label">Starting Level</span>
              <div className="summary-diff-row">
                <DifficultyMeter level={difficulty} showLabel={true} size="sm" />
              </div>
            </div>
            <div className="summary-divider"></div>
            <div className="summary-col">
              <span className="summary-label">Questions</span>
              <strong className="summary-value">10 Questions (Adaptive)</strong>
            </div>
          </div>

          <button
            onClick={handleStart}
            disabled={
            starting ||
            checkingResume ||
            !resumeReady ||
            (!selectedTopic && !customTopic) ||
            !devicesReady
          }
            className="btn-primary start-btn"
          >
            {starting ? (
              <>
                <div className="loading-spinner" style={{ width: '18px', height: '18px', borderWidth: '2px' }}></div>
                <span>Initializing Room...</span>
              </>
            ) : (
              <>
                <FiPlay />
                <span>
                    {checkingResume
                    ? 'Checking Resume...'
                    : !resumeReady
                    ? 'Upload Resume First'
                    : !devicesReady
                    ? 'Enable Camera & Mic First'
                    : 'Begin Interview'}
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      <style>{`
        .setup-page {
          padding-bottom: 5rem;
        }

        .setup-container {
          display: flex;
          flex-direction: column;
          gap: 2rem;
          max-width: 900px;
          margin: 0 auto;
        }

        .setup-card {
          padding: 2.25rem 2rem;
        }

        .card-header-row {
          display: flex;
          align-items: flex-start;
          gap: 1.25rem;
          margin-bottom: 2rem;
          border-bottom: 1px solid var(--glass-border);
          padding-bottom: 1.25rem;
        }

        .step-badge {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: var(--gradient-primary);
          color: white;
          font-family: 'Outfit', sans-serif;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.15rem;
          flex-shrink: 0;
          box-shadow: 0 4px 15px rgba(99, 102, 241, 0.4);
        }

        .card-title {
          font-family: 'Outfit', sans-serif;
          font-size: 1.45rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 0.25rem;
        }

        .card-desc {
          color: var(--text-secondary);
          font-size: 0.92rem;
        }

        .sub-heading {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          font-size: 0.85rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          font-weight: 700;
          margin-bottom: 1rem;
        }

        .resume-topics-section {
          margin-bottom: 2rem;
        }

        .standard-topics-section {
          margin-bottom: 2rem;
        }

        .topics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
          gap: 0.85rem;
        }

        .topic-card {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 1rem;
          display: flex;
          align-items: center;
          gap: 0.85rem;
          cursor: pointer;
          transition: var(--transition);
          text-align: left;
          position: relative;
        }

        .topic-card:hover {
          background: rgba(99, 102, 241, 0.1);
          border-color: var(--primary);
          transform: translateY(-2px);
        }

        .topic-card-active {
          background: rgba(99, 102, 241, 0.2) !important;
          border-color: var(--primary) !important;
          box-shadow: 0 0 20px rgba(99, 102, 241, 0.3);
        }

        .topic-card-icon {
          width: 36px;
          height: 36px;
          border-radius: var(--radius-sm);
          background: rgba(99, 102, 241, 0.15);
          color: var(--primary);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.15rem;
          flex-shrink: 0;
        }

        .topic-text-col {
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .topic-card-title {
          font-size: 0.92rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .topic-category {
          font-size: 0.72rem;
          color: var(--text-muted);
        }

        .check-icon {
          color: var(--accent-2);
          font-size: 1.15rem;
        }

        .custom-topic-section {
          border-top: 1px solid var(--glass-border);
          padding-top: 1.5rem;
        }

        .custom-active {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2);
        }

        /* Difficulty List */
        .difficulty-options-list {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }

        .difficulty-option-card {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 1.15rem 1.4rem;
          cursor: pointer;
          transition: var(--transition);
        }

        .difficulty-option-card:hover {
          background: rgba(99, 102, 241, 0.08);
          border-color: var(--primary);
        }

        .difficulty-selected {
          background: rgba(99, 102, 241, 0.18) !important;
          border-color: var(--primary) !important;
          box-shadow: 0 0 25px rgba(99, 102, 241, 0.25);
        }

        .diff-header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 0.4rem;
        }

        .diff-left {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .diff-badge {
          font-size: 0.75rem;
          font-weight: 700;
          padding: 0.2rem 0.6rem;
          border-radius: 999px;
          border: 1px solid transparent;
        }

        .diff-title {
          font-size: 1.05rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .diff-desc {
          color: var(--text-secondary);
          font-size: 0.86rem;
          line-height: 1.45;
        }

        /* Start Bar */
        .start-summary-bar {
          padding: 1.5rem 2rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1.5rem;
          border: 1px solid rgba(99, 102, 241, 0.4);
          box-shadow: var(--shadow-glow);
        }

        .summary-details {
          display: flex;
          align-items: center;
          gap: 1.75rem;
        }

        .summary-col {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .summary-label {
          font-size: 0.75rem;
          color: var(--text-muted);
          text-transform: uppercase;
          font-weight: 600;
        }

        .summary-value {
          font-size: 1.1rem;
          font-weight: 700;
        }

        .summary-diff-row {
          display: flex;
          align-items: center;
        }

        .summary-divider {
          width: 1px;
          height: 38px;
          background: var(--glass-border);
        }

        .start-btn {
          padding: 0.9rem 2.2rem;
          font-size: 1rem;
          flex-shrink: 0;
        }

        @media (max-width: 820px) {
          .start-summary-bar {
            flex-direction: column;
            align-items: stretch;
          }
          .summary-details {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }
          .summary-divider {
            display: none;
          }
          .start-btn {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default InterviewSetup;
