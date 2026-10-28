import React from 'react';

/**
 * Minimal SVG circular progress ring
 */
const ProgressRing = ({
  progress = 0,
  size = 36,
  strokeWidth = 3.5,
  color = 'var(--accent)',
  trackColor = 'var(--panel-border)',
  showText = false,
  className = ''
}) => {
  const normalizedProgress = Math.min(100, Math.max(0, Math.round(progress)));
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (normalizedProgress / 100) * circumference;

  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      title={`${normalizedProgress}% Mastered`}
    >
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.4s ease' }}
        />
      </svg>
      {showText && (
        <span
          className="absolute text-[11px] font-semibold text-[var(--text-main)]"
          style={{ fontFamily: 'var(--font-main)' }}
        >
          {normalizedProgress}%
        </span>
      )}
    </div>
  );
};

export default ProgressRing;
