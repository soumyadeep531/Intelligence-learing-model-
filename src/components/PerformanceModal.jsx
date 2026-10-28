import React from 'react';
import { X, TrendingUp, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import UserTopicProgressBar from './UserTopicProgressBar';

const PerformanceModal = ({ 
  isOpen, 
  onClose, 
  sessionMetrics,
  currentUser,
  setCurrentUser,
  currentTopic,
  setCurrentTopic,
  onSelectTopic,
  allProgress,
  onUpdateProgress
}) => {
  if (!isOpen) return null;

  const strongAreas = sessionMetrics?.strong_areas && sessionMetrics.strong_areas.length > 0
    ? sessionMetrics.strong_areas
    : ['Basic equations', 'Addition and subtraction'];

  const weakAreas = sessionMetrics?.weak_areas && sessionMetrics.weak_areas.length > 0
    ? sessionMetrics.weak_areas
    : ['Word problems', 'Fractions'];

  const recommendedLesson = sessionMetrics?.recommended_next_lesson || 'Linear equations involving fractions';

  const overlayStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'var(--backdrop-color, rgba(0, 0, 0, 0.65))',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 110,
    padding: '1rem'
  };

  const modalStyle = {
    background: 'var(--panel-bg, #1a1b26)',
    border: '1px solid var(--panel-border, #2e304b)',
    borderRadius: '24px',
    width: '100%',
    maxWidth: '520px',
    maxHeight: '90vh',
    overflowY: 'auto',
    padding: '1.75rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    color: 'var(--text-main, #fff)',
    position: 'relative'
  };

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={modalStyle} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--panel-border)', paddingBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'var(--gradient-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <TrendingUp size={20} color="#fff" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: '700', margin: 0 }}>Today's Performance</h2>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Learner Profile & Adaptive Insights</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="btn"
            style={{ padding: '0.4rem', borderRadius: '8px' }}
            title="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* User- and Topic-Based Progress Bar */}
        <UserTopicProgressBar 
          currentUser={currentUser}
          setCurrentUser={setCurrentUser}
          currentTopic={currentTopic}
          setCurrentTopic={setCurrentTopic}
          onSelectTopic={onSelectTopic || setCurrentTopic}
          allProgress={allProgress}
          onUpdateProgress={onUpdateProgress}
          showControls={true}
        />



        {/* Strengths & Weaknesses */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {/* Strong Areas */}
          <div style={{
            background: 'rgba(16, 185, 129, 0.05)',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            borderRadius: '14px',
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem'
          }}>
            <div style={{ fontSize: '0.82rem', fontWeight: '700', color: 'var(--success, #10b981)', display: 'flex', alignItems: 'center', gap: '0.45rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              <CheckCircle2 size={16} /> Strong Areas
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {strongAreas.map((area, i) => (
                <span key={i} style={{
                  fontSize: '0.8rem',
                  padding: '0.35rem 0.65rem',
                  borderRadius: '8px',
                  background: 'rgba(16, 185, 129, 0.12)',
                  color: 'var(--success, #10b981)',
                  border: '1px solid rgba(16, 185, 129, 0.25)',
                  fontWeight: '600'
                }}>
                  • {area}
                </span>
              ))}
            </div>
          </div>

          {/* Needs Practice */}
          <div style={{
            background: 'rgba(249, 115, 22, 0.05)',
            border: '1px solid rgba(249, 115, 22, 0.2)',
            borderRadius: '14px',
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem'
          }}>
            <div style={{ fontSize: '0.82rem', fontWeight: '700', color: '#f97316', display: 'flex', alignItems: 'center', gap: '0.45rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              <AlertCircle size={16} /> Needs Practice / Improvement
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {weakAreas.map((area, i) => (
                <span key={i} style={{
                  fontSize: '0.8rem',
                  padding: '0.35rem 0.65rem',
                  borderRadius: '8px',
                  background: 'rgba(249, 115, 22, 0.12)',
                  color: '#fb923c',
                  border: '1px solid rgba(249, 115, 22, 0.25)',
                  fontWeight: '600'
                }}>
                  • {area}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Recommended Next Lesson Card */}
        <div style={{
          background: 'rgba(99, 102, 241, 0.08)',
          border: '1.5px solid rgba(99, 102, 241, 0.3)',
          borderRadius: '16px',
          padding: '1rem 1.15rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.35rem'
        }}>
          <div style={{ fontSize: '0.74rem', color: 'var(--accent)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Sparkles size={14} /> Recommended Next Lesson
          </div>
          <div style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-main)', lineHeight: '1.4' }}>
            "{recommendedLesson}"
          </div>
          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
            Personalized recommendation generated based on your real-time responses.
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceModal;
