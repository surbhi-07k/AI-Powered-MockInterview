import React from 'react';

const LoadingSpinner = ({ fullScreen = false, message = 'Loading...', size = 'md' }) => {
  return (
    <div className={`spinner-wrapper ${fullScreen ? 'spinner-fullscreen' : 'spinner-inline'}`}>
      <div className={`spinner-circle size-${size}`}></div>
      {message && <p className="spinner-message">{message}</p>}

      <style>{`
        .spinner-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1rem;
        }

        .spinner-fullscreen {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(10, 10, 15, 0.85);
          backdrop-filter: blur(8px);
          z-index: 9999;
        }

        .spinner-inline {
          padding: 3rem 1rem;
          width: 100%;
        }

        .spinner-circle {
          border: 3px solid rgba(99, 102, 241, 0.2);
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: spin 0.8s cubic-bezier(0.6, 0.2, 0.4, 0.8) infinite;
        }

        .size-sm {
          width: 24px;
          height: 24px;
          border-width: 2px;
        }

        .size-md {
          width: 44px;
          height: 44px;
          border-width: 3px;
        }

        .size-lg {
          width: 60px;
          height: 60px;
          border-width: 4px;
        }

        .spinner-message {
          color: var(--text-secondary);
          font-size: 0.95rem;
          font-weight: 500;
          letter-spacing: 0.02em;
          animation: pulse 1.5s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default LoadingSpinner;
