import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FiCpu, 
  FiCheckCircle, 
  FiTrendingUp, 
  FiArrowRight, 
  FiUploadCloud, 
  FiPlay, 
  FiAward, 
  FiZap,
  FiTarget,
  FiLayers
} from 'react-icons/fi';

const Landing = () => {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: <FiCpu />,
      title: 'Adaptive Questions',
      description: 'Our Groq-powered AI adjusts question difficulty in real-time based on your previous answers, accurately measuring your depth of expertise.',
      tag: 'Dynamic Difficulty'
    },
    {
      icon: <FiCheckCircle />,
      title: 'Real-time Evaluation',
      description: 'Instant scoring, deep conceptual breakdown, and constructive feedback on code structure, algorithmic efficiency, and theoretical accuracy.',
      tag: 'Instant Feedback'
    },
    {
      icon: <FiTrendingUp />,
      title: 'Detailed Reports',
      description: 'Comprehensive performance analytics, skill radar, strengths, blind spots, and tailored recommendations to accelerate your interview prep.',
      tag: 'Actionable Insights'
    }
  ];

  const steps = [
    {
      number: '01',
      title: 'Upload Your Resume',
      desc: 'Our engine parses your PDF resume, extracts skills, and suggests tailored technical interview domains.',
      icon: <FiUploadCloud />
    },
    {
      number: '02',
      title: 'Configure Your Session',
      desc: 'Choose topics like React, Node.js, System Design, or DSA, and set your starting baseline difficulty.',
      icon: <FiLayers />
    },
    {
      number: '03',
      title: 'Face The Adaptive AI',
      desc: 'Answer live technical questions. Nail an answer and the AI pushes you harder; stumble and it probes fundamentals.',
      icon: <FiPlay />
    },
    {
      number: '04',
      title: 'Review Performance',
      desc: 'Get an executive report with score breakdowns, difficulty progression curves, and personalized study targets.',
      icon: <FiAward />
    }
  ];

  const stats = [
    { value: '10K+', label: 'Interviews Conducted' },
    { value: '95%', label: 'Satisfaction Rate' },
    { value: '50+', label: 'Technical Domains' },
    { value: '< 2s', label: 'Evaluation Latency' },
  ];

  return (
    <div className="landing-page">
      {/* Background Orbs */}
      <div className="gradient-orb orb-1"></div>
      <div className="gradient-orb orb-2"></div>
      <div className="gradient-orb orb-3"></div>

      {/* Hero Section */}
      <section className="hero-section container">
        <div className="hero-badge animate-fadeInUp">
          <span className="badge badge-primary">
            <FiZap /> Powered by Groq AI & Llama 3
          </span>
        </div>

        <h1 className="hero-headline animate-fadeInUp">
          Ace Your Technical Interviews with <span className="gradient-text">Adaptive AI</span>
        </h1>

        <p className="hero-subtext animate-fadeInUp">
          Practice live with an intelligent mock interviewer that listens, evaluates in real-time, 
          and dynamically adjusts question complexity to your exact skill level.
        </p>

        <div className="hero-cta-group animate-fadeInUp">
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn-primary hero-btn">
              Go to Dashboard <FiArrowRight />
            </Link>
          ) : (
            <>
              <Link to="/register" className="btn-primary hero-btn">
                Get Started Free <FiArrowRight />
              </Link>
              <Link to="/login" className="btn-secondary hero-btn">
                Sign In
              </Link>
            </>
          )}
        </div>

        {/* Hero Preview Card */}
        <div className="hero-preview-wrapper animate-fadeInUp">
          <div className="glass-card hero-preview-card">
            <div className="preview-header">
              <div className="preview-dots">
                <span className="dot red"></span>
                <span className="dot yellow"></span>
                <span className="dot green"></span>
              </div>
              <div className="preview-title">
                <FiTarget style={{ marginRight: '6px' }} /> Live Adaptive Session - React.js
              </div>
              <span className="badge badge-success">Active Session</span>
            </div>
            <div className="preview-body">
              <div className="preview-question">
                <span className="q-tag">Q3 • Level 4 (Hard)</span>
                <h3>Explain how React Fiber reconciler schedules concurrent updates with lane priority?</h3>
              </div>
              <div className="preview-evaluation">
                <div className="eval-score">
                  <span className="score-num">9.2</span>
                  <span className="score-denom">/ 10</span>
                </div>
                <div className="eval-text">
                  <strong>AI Feedback:</strong> Excellent grasp of 31-bit integer bitmasks in lane models and cooperative multitasking via Scheduler package.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid glass-card">
            {stats.map((stat, i) => (
              <div key={i} className="stat-item">
                <div className="stat-value gradient-text">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section container">
        <div className="section-header text-center">
          <span className="badge badge-primary">Next-Gen Prep</span>
          <h2 className="section-title">Built for Serious Engineers</h2>
          <p className="section-subtitle">
            Say goodbye to static trivia. Experience high-fidelity technical assessment tailored to your background.
          </p>
        </div>

        <div className="features-grid">
          {features.map((f, i) => (
            <div key={i} className="feature-card glass-card">
              <div className="feature-icon-wrapper">
                {f.icon}
              </div>
              <span className="badge badge-primary feature-tag">{f.tag}</span>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-section container">
        <div className="section-header text-center">
          <span className="badge badge-success">Seamless Workflow</span>
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">
            Four simple steps from resume parsing to master-level interview readiness.
          </p>
        </div>

        <div className="steps-grid">
          {steps.map((s, i) => (
            <div key={i} className="step-card glass-card">
              <div className="step-number">{s.number}</div>
              <div className="step-icon">{s.icon}</div>
              <h3 className="step-title">{s.title}</h3>
              <p className="step-desc">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="cta-banner-section container">
        <div className="glass-card cta-card">
          <div className="cta-content">
            <h2 className="cta-title">Ready to Benchmark Your Technical Prowess?</h2>
            <p className="cta-subtitle">
              Join thousands of developers using AI to practice under realistic interview pressure.
            </p>
            <Link to={isAuthenticated ? "/interview/setup" : "/register"} className="btn-primary hero-btn">
              Start Free Interview Now <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <span className="logo-emoji">🧠</span>
            <span className="logo-text gradient-text">InterviewAI</span>
          </div>
          <p className="footer-text">
            © {new Date().getFullYear()} InterviewAI Adaptive Engine. Engineered for high-impact technical preparation.
          </p>
          <div className="footer-links">
            <Link to="/login">Sign In</Link>
            <Link to="/register">Create Account</Link>
          </div>
        </div>
      </footer>

      <style>{`
        .landing-page {
          position: relative;
          overflow: hidden;
          padding-top: 2rem;
        }

        /* Ambient Orbs */
        .gradient-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(120px);
          opacity: 0.22;
          pointer-events: none;
          z-index: 0;
        }

        .orb-1 {
          width: 500px;
          height: 500px;
          background: #6366f1;
          top: -100px;
          left: -150px;
        }

        .orb-2 {
          width: 450px;
          height: 450px;
          background: #8b5cf6;
          top: 30%;
          right: -100px;
        }

        .orb-3 {
          width: 400px;
          height: 400px;
          background: #06b6d4;
          bottom: 10%;
          left: 10%;
        }

        /* Hero */
        .hero-section {
          text-align: center;
          padding: 3rem 1.5rem 5rem;
          position: relative;
          z-index: 1;
        }

        .hero-badge {
          margin-bottom: 1.5rem;
        }

        .hero-headline {
          font-family: 'Outfit', sans-serif;
          font-size: 3.75rem;
          font-weight: 800;
          line-height: 1.15;
          letter-spacing: -0.03em;
          max-width: 900px;
          margin: 0 auto 1.5rem;
        }

        .hero-subtext {
          font-size: 1.2rem;
          color: var(--text-secondary);
          max-width: 680px;
          margin: 0 auto 2.5rem;
          line-height: 1.6;
        }

        .hero-cta-group {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1.25rem;
          margin-bottom: 3.5rem;
        }

        .hero-btn {
          padding: 0.9rem 2.25rem;
          font-size: 1.05rem;
        }

        /* Hero Preview Card */
        .hero-preview-wrapper {
          max-width: 820px;
          margin: 0 auto;
        }

        .hero-preview-card {
          padding: 1.75rem;
          border: 1px solid rgba(99, 102, 241, 0.3);
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4), var(--shadow-glow);
          text-align: left;
        }

        .preview-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 1.25rem;
          border-bottom: 1px solid var(--glass-border);
          margin-bottom: 1.5rem;
        }

        .preview-dots {
          display: flex;
          gap: 6px;
        }

        .dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
        }

        .dot.red { background: #ef4444; }
        .dot.yellow { background: #f59e0b; }
        .dot.green { background: #10b981; }

        .preview-title {
          font-size: 0.88rem;
          color: var(--text-secondary);
          font-weight: 600;
          display: flex;
          align-items: center;
        }

        .preview-question {
          margin-bottom: 1.5rem;
        }

        .q-tag {
          font-size: 0.8rem;
          color: #f97316;
          font-weight: 700;
          display: block;
          margin-bottom: 0.5rem;
          letter-spacing: 0.04em;
        }

        .preview-question h3 {
          font-size: 1.2rem;
          color: var(--text-primary);
          line-height: 1.5;
        }

        .preview-evaluation {
          display: flex;
          align-items: center;
          gap: 1.25rem;
          background: rgba(16, 185, 129, 0.08);
          border: 1px solid rgba(16, 185, 129, 0.25);
          border-radius: var(--radius-md);
          padding: 1rem 1.25rem;
        }

        .eval-score {
          display: flex;
          align-items: baseline;
          gap: 2px;
        }

        .score-num {
          font-size: 1.8rem;
          font-weight: 800;
          color: var(--accent-2);
        }

        .score-denom {
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        .eval-text {
          font-size: 0.9rem;
          color: var(--text-secondary);
          line-height: 1.45;
        }

        /* Stats */
        .stats-section {
          position: relative;
          z-index: 1;
          margin-bottom: 5rem;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          padding: 2.25rem 2rem;
          gap: 1.5rem;
          text-align: center;
        }

        .stat-value {
          font-family: 'Outfit', sans-serif;
          font-size: 2.5rem;
          font-weight: 800;
          margin-bottom: 0.4rem;
        }

        .stat-label {
          color: var(--text-secondary);
          font-size: 0.9rem;
          font-weight: 500;
        }

        /* Features */
        .features-section {
          padding-bottom: 6rem;
          position: relative;
          z-index: 1;
        }

        .text-center {
          text-align: center;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
          margin-top: 3rem;
        }

        .feature-card {
          padding: 2.25rem 2rem;
          transition: var(--transition);
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }

        .feature-card:hover {
          transform: translateY(-6px);
          border-color: rgba(99, 102, 241, 0.4);
          box-shadow: 0 15px 35px rgba(99, 102, 241, 0.2);
        }

        .feature-icon-wrapper {
          width: 54px;
          height: 54px;
          border-radius: var(--radius-md);
          background: rgba(99, 102, 241, 0.15);
          color: var(--primary);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          margin-bottom: 1.25rem;
        }

        .feature-tag {
          margin-bottom: 1rem;
        }

        .feature-title {
          font-family: 'Outfit', sans-serif;
          font-size: 1.35rem;
          font-weight: 700;
          margin-bottom: 0.75rem;
          color: var(--text-primary);
        }

        .feature-desc {
          color: var(--text-secondary);
          line-height: 1.6;
          font-size: 0.95rem;
        }

        /* How it works */
        .how-section {
          padding-bottom: 6rem;
          position: relative;
          z-index: 1;
        }

        .steps-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
          margin-top: 3rem;
        }

        .step-card {
          padding: 2rem 1.5rem;
          position: relative;
          transition: var(--transition);
        }

        .step-card:hover {
          transform: translateY(-4px);
          border-color: rgba(99, 102, 241, 0.35);
        }

        .step-number {
          font-family: 'Outfit', sans-serif;
          font-size: 2.5rem;
          font-weight: 900;
          color: rgba(99, 102, 241, 0.2);
          position: absolute;
          top: 1rem;
          right: 1.25rem;
        }

        .step-icon {
          font-size: 1.6rem;
          color: var(--accent);
          margin-bottom: 1.25rem;
        }

        .step-title {
          font-size: 1.15rem;
          font-weight: 700;
          margin-bottom: 0.6rem;
          color: var(--text-primary);
        }

        .step-desc {
          font-size: 0.88rem;
          color: var(--text-secondary);
          line-height: 1.5;
        }

        /* CTA */
        .cta-banner-section {
          padding-bottom: 6rem;
          position: relative;
          z-index: 1;
        }

        .cta-card {
          padding: 3.5rem 2rem;
          text-align: center;
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.12), rgba(139, 92, 246, 0.12));
          border: 1px solid rgba(99, 102, 241, 0.35);
        }

        .cta-title {
          font-family: 'Outfit', sans-serif;
          font-size: 2.25rem;
          font-weight: 800;
          margin-bottom: 1rem;
        }

        .cta-subtitle {
          color: var(--text-secondary);
          font-size: 1.1rem;
          max-width: 600px;
          margin: 0 auto 2rem;
        }

        /* Footer */
        .landing-footer {
          border-top: 1px solid var(--border-color);
          padding: 2.5rem 0;
          background: rgba(10, 10, 15, 0.8);
          position: relative;
          z-index: 1;
        }

        .footer-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1.5rem;
        }

        .footer-brand {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .footer-text {
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        .footer-links {
          display: flex;
          gap: 1.5rem;
        }

        .footer-links a {
          color: var(--text-secondary);
          text-decoration: none;
          font-size: 0.88rem;
          transition: var(--transition);
        }

        .footer-links a:hover {
          color: var(--text-primary);
        }

        @media (max-width: 992px) {
          .hero-headline {
            font-size: 2.85rem;
          }
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .features-grid {
            grid-template-columns: 1fr;
          }
          .steps-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 640px) {
          .hero-headline {
            font-size: 2.25rem;
          }
          .hero-cta-group {
            flex-direction: column;
            width: 100%;
          }
          .hero-btn {
            width: 100%;
          }
          .stats-grid {
            grid-template-columns: 1fr;
          }
          .steps-grid {
            grid-template-columns: 1fr;
          }
          .footer-inner {
            flex-direction: column;
            text-align: center;
          }
        }
      `}</style>
    </div>
  );
};

export default Landing;
