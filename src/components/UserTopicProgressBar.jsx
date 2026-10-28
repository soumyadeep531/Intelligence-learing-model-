import React, { useState, useEffect } from 'react';
import { TOPIC_NAMES } from '../utils/topicsData';

const STORAGE_KEY = 'math_tutor_progress';

const DEFAULT_SEED_PROGRESS = {
  alex: {
    'Compounding Interest': 0,
    'Algebra Basics': 0,
    'Linear Equations': 0,
    'Geometry': 0,
    'Fractions': 0,
    'Exponents and Powers': 0,
    'Direct and Inverse Proportions': 0
  }
};

/**
 * Clean, Pure Inline CSS Progress Bar Component for Math AI Tutor
 * - Can be rendered small/collapsed by default in the sidebar
 * - Expands on click with full course mastery insights and adjustment buttons
 * - Allows switching and tracking the active course directly inside the progress bar
 * - Stores all data by course/topic in localStorage under 'math_tutor_progress':
 *     { [username]: { [courseName]: percentage } }
 * - Zero external CSS files or classes needed
 */
const UserTopicProgressBar = ({
  currentUser = 'alex',
  currentTopic = 'Compounding Interest',
  setCurrentTopic,
  topics = TOPIC_NAMES,
  onSelectTopic,
  allProgress: controlledProgress,
  onUpdateProgress: controlledUpdateProgress,
  collapsible = false,
  defaultExpanded = false,
  compact = false,
  showControls = true,
  onOpenPerformance
}) => {
  // Collapsed vs Expanded state
  const [isExpanded, setIsExpanded] = useState(!collapsible || defaultExpanded);

  // Synchronized active topic state to immediately update progress bar on selection
  const [selectedTopic, setSelectedTopic] = useState(currentTopic || 'Compounding Interest');

  useEffect(() => {
    if (currentTopic) {
      setSelectedTopic(currentTopic);
    }
  }, [currentTopic]);

  // Read all progress from localStorage on initial mount
  const [internalProgress, setInternalProgress] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {
      console.error('Error loading progress from localStorage:', e);
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SEED_PROGRESS));
    } catch {}
    return DEFAULT_SEED_PROGRESS;
  });

  const activeTopic = selectedTopic || currentTopic || 'Compounding Interest';
  const activeUser = currentUser || 'alex';

  const allProgress = (controlledProgress && typeof controlledProgress === 'object' && Object.keys(controlledProgress).length > 0)
    ? controlledProgress
    : (internalProgress && typeof internalProgress === 'object' ? internalProgress : DEFAULT_SEED_PROGRESS);

  // Sync internal progress if localStorage changes in other components/tabs
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (parsed && typeof parsed === 'object') {
            setInternalProgress(parsed);
          }
        } catch {}
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Compute derived active progress clamped between 0 and 100
  const userMap = (allProgress && typeof allProgress === 'object' && allProgress[activeUser]) || {};
  const currentPercentage = Math.min(
    100,
    Math.max(0, Math.round(Number(userMap[activeTopic]) || 0))
  );

  // Helper to get progress percentage for any specific topic
  const getTopicPercentage = (topicName) => {
    return Math.min(
      100,
      Math.max(0, Math.round(Number(userMap[topicName]) || 0))
    );
  };

  // Immediate Persistence Handler (saves by course in localStorage)
  const updateProgress = (valOrDelta, isDelta = false) => {
    if (controlledUpdateProgress) {
      controlledUpdateProgress(valOrDelta, isDelta, activeUser, activeTopic);
      return;
    }

    setInternalProgress((prev) => {
      const safePrev = (prev && typeof prev === 'object') ? prev : DEFAULT_SEED_PROGRESS;
      const currentUserMap = safePrev[activeUser] || {};
      const currentVal = Number(currentUserMap[activeTopic]) || 0;
      const newVal = isDelta ? currentVal + valOrDelta : valOrDelta;
      const clamped = Math.min(100, Math.max(0, Math.round(newVal)));

      // Immutably update { username: { topicName: percentage } }
      const updated = {
        ...safePrev,
        [activeUser]: {
          ...currentUserMap,
          [activeTopic]: clamped
        }
      };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        // Dispatch custom storage event so other components sync immediately
        window.dispatchEvent(new Event('storage'));
      } catch (err) {
        console.error('Failed to save progress to localStorage:', err);
      }

      return updated;
    });
  };

  // Handle switching the current course from within the progress bar
  const handleCourseChange = (newCourse) => {
    setSelectedTopic(newCourse);
    if (onSelectTopic) {
      onSelectTopic(newCourse);
    }
    if (setCurrentTopic) {
      setCurrentTopic(newCourse);
    }
  };

  // Color gradient based on completion percentage
  const getFillColor = (pct) => {
    if (pct >= 80) return 'linear-gradient(90deg, #10b981 0%, #34d399 100%)';
    if (pct >= 50) return 'linear-gradient(90deg, #6366f1 0%, #8b5cf6 50%, #06b6d4 100%)';
    if (pct >= 20) return 'linear-gradient(90deg, #f59e0b 0%, #ec4899 100%)';
    return 'linear-gradient(90deg, #6366f1 0%, #a855f7 100%)';
  };

  // Status badge details
  const getStatusBadge = (pct) => {
    if (pct >= 100) return { label: 'Mastered 🏆', color: '#10b981', bg: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)' };
    if (pct >= 70) return { label: 'Advanced 🚀', color: '#34d399', bg: 'rgba(52, 211, 153, 0.15)', border: '1px solid rgba(52, 211, 153, 0.3)' };
    if (pct >= 30) return { label: 'In Progress 📈', color: '#6366f1', bg: 'rgba(99, 102, 241, 0.15)', border: '1px solid rgba(99, 102, 241, 0.3)' };
    if (pct > 0) return { label: 'Started 🌱', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)', border: '1px solid rgba(245, 158, 11, 0.3)' };
    return { label: 'Not Started', color: 'var(--text-muted, #94a3b8)', bg: 'rgba(148, 163, 184, 0.1)', border: '1px solid rgba(148, 163, 184, 0.2)' };
  };

  const status = getStatusBadge(currentPercentage);
  const courseList = Array.isArray(topics) && topics.length > 0 ? topics : TOPIC_NAMES;

  // Pure Inline CSS Styles matching the application theme
  const styles = {
    // Collapsed (Small) Preview Card
    collapsedCard: {
      background: 'var(--card-bg, rgba(255, 255, 255, 0.03))',
      border: '1px solid var(--panel-border, rgba(255, 255, 255, 0.08))',
      borderRadius: '14px',
      padding: '0.75rem 0.85rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.45rem',
      color: 'var(--text-main, #f1f5f9)',
      boxShadow: '0 4px 16px -2px rgba(0, 0, 0, 0.15)',
      boxSizing: 'border-box',
      width: '100%',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)'
    },
    collapsedHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '0.4rem'
    },
    collapsedTopicName: {
      fontSize: '0.82rem',
      fontWeight: '700',
      color: 'var(--text-main, #f1f5f9)',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      maxWidth: '135px'
    },
    collapsedSubLabel: {
      fontSize: '0.66rem',
      color: status.color,
      fontWeight: '600'
    },
    collapsedMeta: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.35rem',
      flexShrink: 0
    },
    collapsedPercentage: {
      fontSize: '0.86rem',
      fontWeight: '800',
      fontFamily: 'monospace',
      color: status.color,
      lineHeight: 1
    },
    collapsedChevron: {
      fontSize: '0.75rem',
      color: 'var(--text-muted, #94a3b8)',
      transition: 'transform 0.2s ease'
    },
    slimTrack: {
      width: '100%',
      height: '6px',
      borderRadius: '999px',
      backgroundColor: 'var(--progress-track-bg, rgba(255, 255, 255, 0.08))',
      overflow: 'hidden',
      position: 'relative',
      boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.15)',
      boxSizing: 'border-box'
    },
    slimFill: {
      height: '100%',
      width: `${currentPercentage}%`,
      transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      background: getFillColor(currentPercentage),
      borderRadius: '999px',
      boxShadow: currentPercentage > 0 ? `0 0 8px ${status.color}66` : 'none'
    },
    collapsedHint: {
      fontSize: '0.64rem',
      color: 'var(--text-muted, #94a3b8)',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: '1px'
    },

    // Expanded (Full) Card
    card: {
      background: 'var(--card-bg, rgba(255, 255, 255, 0.03))',
      border: '1px solid var(--panel-border, rgba(255, 255, 255, 0.08))',
      borderRadius: '16px',
      padding: '1.05rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.8rem',
      color: 'var(--text-main, #f1f5f9)',
      boxShadow: '0 6px 24px -2px rgba(0, 0, 0, 0.2)',
      boxSizing: 'border-box',
      width: '100%',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)'
    },
    headerRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    title: {
      fontSize: '0.82rem',
      fontWeight: '700',
      letterSpacing: '0.02em',
      color: 'var(--text-main, #f1f5f9)',
      display: 'flex',
      alignItems: 'center',
      gap: '0.45rem'
    },
    badge: {
      fontSize: '0.68rem',
      fontWeight: '700',
      padding: '0.2rem 0.55rem',
      borderRadius: '999px',
      color: status.color,
      backgroundColor: status.bg,
      border: status.border,
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.25rem'
    },
    collapseBtn: {
      background: 'rgba(255, 255, 255, 0.06)',
      border: '1px solid var(--panel-border, rgba(255, 255, 255, 0.1))',
      borderRadius: '6px',
      color: 'var(--text-muted, #94a3b8)',
      cursor: 'pointer',
      padding: '0.15rem 0.4rem',
      fontSize: '0.72rem',
      fontWeight: '700',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'all 0.2s ease',
      lineHeight: 1
    },

    // Course Selector Box directly inside Progress Bar
    courseBox: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.35rem',
      background: 'rgba(99, 102, 241, 0.06)',
      border: '1px solid rgba(99, 102, 241, 0.18)',
      borderRadius: '10px',
      padding: '0.55rem 0.65rem'
    },
    courseLabelRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    courseLabel: {
      fontSize: '0.64rem',
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
      color: 'var(--accent, #6366f1)',
      display: 'flex',
      alignItems: 'center',
      gap: '0.3rem'
    },
    courseAutoBadge: {
      fontSize: '0.62rem',
      padding: '0.1rem 0.35rem',
      borderRadius: '4px',
      background: 'rgba(99, 102, 241, 0.18)',
      color: 'var(--accent, #6366f1)',
      fontWeight: '700'
    },
    courseSelect: {
      width: '100%',
      padding: '0.45rem 0.6rem',
      borderRadius: '8px',
      background: 'var(--select-bg, #111422)',
      border: '1px solid var(--panel-border, rgba(255, 255, 255, 0.12))',
      color: 'var(--text-main, #f1f5f9)',
      fontFamily: 'inherit',
      fontSize: '0.8rem',
      fontWeight: '600',
      outline: 'none',
      cursor: 'pointer',
      transition: 'all 0.2s ease'
    },
    courseOption: {
      background: 'var(--option-bg, #0f111a)',
      color: 'var(--text-main, #f1f5f9)'
    },

    // Progress Meta Row
    progressMetaRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      marginTop: '0.05rem'
    },
    progressLabel: {
      fontSize: '0.74rem',
      color: 'var(--text-muted, #94a3b8)',
      fontWeight: '500'
    },
    percentageText: {
      fontSize: '1.35rem',
      fontWeight: '800',
      fontFamily: 'monospace',
      color: status.color,
      lineHeight: 1
    },

    // Outer Track Container
    track: {
      width: '100%',
      height: '12px',
      borderRadius: '999px',
      backgroundColor: 'var(--progress-track-bg, #e2e8f0)',
      overflow: 'hidden',
      position: 'relative',
      boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.15)',
      boxSizing: 'border-box'
    },
    // Inner Fill Bar Container with smooth width transition
    fill: {
      height: '100%',
      width: `${currentPercentage}%`,
      transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      background: getFillColor(currentPercentage),
      borderRadius: '999px',
      boxShadow: currentPercentage > 0 ? `0 0 10px ${status.color}66` : 'none'
    },

    // Action Buttons (+10%, -10%, 100%, Reset)
    buttonGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '0.4rem',
      marginTop: '0.1rem'
    },
    btn: {
      padding: '0.4rem 0.2rem',
      borderRadius: '8px',
      border: '1px solid var(--panel-border, rgba(255, 255, 255, 0.12))',
      fontSize: '0.72rem',
      fontWeight: '700',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      color: 'var(--text-main, #f1f5f9)',
      background: 'rgba(255, 255, 255, 0.05)',
      textAlign: 'center',
      outline: 'none',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '2px'
    },
    btnAccent: {
      background: 'rgba(99, 102, 241, 0.14)',
      borderColor: 'rgba(99, 102, 241, 0.35)',
      color: 'var(--accent, #6366f1)'
    },
    btnDanger: {
      background: 'rgba(239, 68, 68, 0.1)',
      borderColor: 'rgba(239, 68, 68, 0.25)',
      color: '#f87171'
    },
    btnSuccess: {
      background: 'rgba(16, 185, 129, 0.12)',
      borderColor: 'rgba(16, 185, 129, 0.3)',
      color: '#10b981'
    },
    btnMuted: {
      background: 'rgba(148, 163, 184, 0.08)',
      borderColor: 'rgba(148, 163, 184, 0.2)',
      color: 'var(--text-muted, #94a3b8)'
    },

    // Footer row
    footerRow: {
      display: 'flex',
      justifyContent: collapsible ? 'space-between' : 'flex-end',
      alignItems: 'center',
      marginTop: '0.1rem'
    },
    linkBtn: {
      background: 'none',
      border: 'none',
      color: 'var(--accent, #6366f1)',
      fontSize: '0.72rem',
      fontWeight: '600',
      cursor: 'pointer',
      padding: '0.2rem 0',
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem'
    },
    collapseLinkBtn: {
      background: 'none',
      border: 'none',
      color: 'var(--text-muted, #94a3b8)',
      fontSize: '0.7rem',
      fontWeight: '600',
      cursor: 'pointer',
      padding: '0.2rem 0',
      display: 'flex',
      alignItems: 'center',
      gap: '0.2rem'
    }
  };

  // Compact Header Mode (for header pills or minimal embeds)
  if (compact) {
    return (
      <div
        onClick={onOpenPerformance}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.65rem',
          background: 'var(--card-bg, rgba(255, 255, 255, 0.04))',
          border: '1px solid var(--panel-border, rgba(255, 255, 255, 0.08))',
          padding: '0.35rem 0.75rem',
          borderRadius: '12px',
          cursor: onOpenPerformance ? 'pointer' : 'default',
          transition: 'all 0.2s ease'
        }}
        title={`Current Course: ${activeTopic} | Progress: ${currentPercentage}%`}
      >
        <div style={{ display: 'flex', flexDirection: 'column', minWidth: '70px' }}>
          <span style={{ fontSize: '0.66rem', color: 'var(--text-muted, #94a3b8)', fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '80px' }}>
            {activeTopic}
          </span>
          <span style={{ fontSize: '0.74rem', fontWeight: '800', color: status.color }}>
            {currentPercentage}%
          </span>
        </div>
        <div style={{
          width: '65px',
          height: '8px',
          borderRadius: '999px',
          backgroundColor: 'var(--progress-track-bg, #e2e8f0)',
          overflow: 'hidden'
        }}>
          <div style={{
            height: '100%',
            width: `${currentPercentage}%`,
            transition: 'width 0.4s ease',
            background: getFillColor(currentPercentage),
            borderRadius: '999px'
          }} />
        </div>
      </div>
    );
  }

  // Collapsible Small View: renders sleek compact card until clicked
  if (collapsible && !isExpanded) {
    return (
      <div
        onClick={() => setIsExpanded(true)}
        style={styles.collapsedCard}
        title={`Course: ${activeTopic} (${currentPercentage}% completed) - Click to open & manage`}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'var(--accent, #6366f1)';
          e.currentTarget.style.background = 'rgba(99, 102, 241, 0.06)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'var(--panel-border, rgba(255, 255, 255, 0.08))';
          e.currentTarget.style.background = 'var(--card-bg, rgba(255, 255, 255, 0.03))';
        }}
      >
        <div style={styles.collapsedHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0, flex: 1 }}>
            <span style={{ fontSize: '0.9rem' }}>🎯</span>
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <span style={styles.collapsedTopicName}>{activeTopic}</span>
              <span style={styles.collapsedSubLabel}>{status.label}</span>
            </div>
          </div>
          <div style={styles.collapsedMeta}>
            <span style={styles.collapsedPercentage}>{currentPercentage}%</span>
            <span style={styles.collapsedChevron}>▾</span>
          </div>
        </div>

        {/* Slim progress bar track */}
        <div style={styles.slimTrack}>
          <div style={styles.slimFill} />
        </div>

        <div style={styles.collapsedHint}>
          <span>Tap to expand & select course</span>
          <span style={{ color: 'var(--accent, #6366f1)', fontWeight: '700' }}>Open ▾</span>
        </div>
      </div>
    );
  }

  // Full Expanded Component View (opened on click or default expanded)
  return (
    <div style={styles.card}>
      {/* Header Row */}
      <div style={styles.headerRow}>
        <div style={styles.title}>
          <span>🎯</span>
          <span>Course Mastery Progress</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <div style={styles.badge}>{status.label}</div>
          {collapsible && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(false);
              }}
              style={styles.collapseBtn}
              title="Minimize progress bar"
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)'}
            >
              ▴
            </button>
          )}
        </div>
      </div>

      {/* Course Selector Dropdown inside the Progress Bar */}
      <div style={styles.courseBox}>
        <div style={styles.courseLabelRow}>
          <span style={styles.courseLabel}>
            <span>📚</span> Current Course
          </span>
          <span style={styles.courseAutoBadge}>Active</span>
        </div>
        <select
          value={activeTopic}
          onChange={(e) => handleCourseChange(e.target.value)}
          style={styles.courseSelect}
          title="Select a math course to track progress"
        >
          {courseList.map((course) => {
            const pct = getTopicPercentage(course);
            return (
              <option key={course} value={course} style={styles.courseOption}>
                {course} ({pct}%)
              </option>
            );
          })}
        </select>
      </div>

      {/* Progress Meta Row */}
      <div style={styles.progressMetaRow}>
        <span style={styles.progressLabel}>Course Completion:</span>
        <span style={styles.percentageText}>{currentPercentage}%</span>
      </div>

      {/* Outer Track Container */}
      <div 
        style={styles.track}
        title={`${activeTopic}: ${currentPercentage}% completed`}
      >
        {/* Inner Fill Bar Container */}
        <div style={styles.fill} />
      </div>

      {/* Functional Action Buttons: Increment, Decrement, 100%, Reset */}
      {showControls && (
        <>
          <div style={styles.buttonGrid}>
            <button
              type="button"
              onClick={() => updateProgress(10, true)}
              style={{ ...styles.btn, ...styles.btnAccent }}
              title="Add 10% progress"
            >
              +10%
            </button>
            <button
              type="button"
              onClick={() => updateProgress(-10, true)}
              style={{ ...styles.btn, ...styles.btnDanger }}
              title="Subtract 10% progress"
            >
              -10%
            </button>
            <button
              type="button"
              onClick={() => updateProgress(100, false)}
              style={{ ...styles.btn, ...styles.btnSuccess }}
              title="Mark 100% complete"
            >
              100%
            </button>
            <button
              type="button"
              onClick={() => updateProgress(0, false)}
              style={{ ...styles.btn, ...styles.btnMuted }}
              title="Reset progress to 0%"
            >
              Reset
            </button>
          </div>

          <div style={styles.footerRow}>
            {collapsible && (
              <button
                type="button"
                onClick={() => setIsExpanded(false)}
                style={styles.collapseLinkBtn}
              >
                ▴ Collapse
              </button>
            )}
            {onOpenPerformance && (
              <button
                type="button"
                onClick={onOpenPerformance}
                style={styles.linkBtn}
              >
                Learner Mastery Insights &rarr;
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default UserTopicProgressBar;
