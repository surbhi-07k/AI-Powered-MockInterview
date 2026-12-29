import React from 'react';

const levelLabels = {
  1: 'Beginner',
  2: 'Easy',
  3: 'Intermediate',
  4: 'Hard',
  5: 'Expert',
};

const levelColors = {
  1: '#10b981', // green
  2: '#10b981', // green
  3: '#f59e0b', // yellow
  4: '#f97316', // orange
  5: '#ef4444', // red
};

const DifficultyMeter = ({ level = 1, showLabel = true, size = 'md' }) => {
  const currentLevel = Math.min(Math.max(Number(level) || 1, 1), 5);
  const activeColor = levelColors[currentLevel];
  const label = levelLabels[currentLevel];

  return (
    <div className={`difficulty-meter-container size-${size}`}>
      <div className="meter-bars">
        {[1, 2, 3, 4, 5].map((index) => {
          const isActive = index <= currentLevel;
          return (
            <div
              key={index}
              className={`meter-bar ${isActive ? 'meter-bar-active' : ''}`}
              style={{
                backgroundColor: isActive ? activeColor : 'rgba(255, 255, 255, 0.08)',
                boxShadow: isActive ? `0 0 10px ${activeColor}60` : 'none',
              }}
            />
          );
        })}
      </div>
      {showLabel && (
        <span
          className="meter-label"
          style={{ color: activeColor }}
        >
          {label} (Lvl {currentLevel})
        </span>
      )}

      <style>{`
        .difficulty-meter-container {
          display: inline-flex;
          align-items: center;
          gap: 0.65rem;
        }

        .meter-bars {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .meter-bar {
          height: 10px;
          border-radius: 3px;
          transition: all 0.35s ease;
        }

        .size-sm .meter-bar {
          width: 14px;
          height: 6px;
        }

        .size-md .meter-bar {
          width: 20px;
          height: 8px;
        }

        .size-lg .meter-bar {
          width: 28px;
          height: 12px;
        }

        .meter-label {
          font-size: 0.82rem;
          font-weight: 700;
          letter-spacing: 0.03em;
          text-transform: uppercase;
        }
      `}</style>
    </div>
  );
};

export default DifficultyMeter;
