import React from 'react';
import { BookOpen, History, Settings, Target, X, Award } from 'lucide-react';
import { TOPIC_NAMES, getTopicData } from '../utils/topicsData';
import UserTopicProgressBar from './UserTopicProgressBar';

const Sidebar = ({
  profile,
  setProfile,
  chatsByMode,
  llmConfig,
  sessionMetrics,
  currentUser,
  onSelectTopic,
  allProgress,
  onUpdateProgress,
  onOpenSettings,
  onOpenPerformance,
  isMobile,
  onClose
}) => {
  const handleTopicChange = (newTopic) => {
    if (onSelectTopic) {
      onSelectTopic(newTopic);
    } else {
      const newTopicData = getTopicData(newTopic);
      const firstSubtopic = newTopicData.subtopics?.[0]?.name || '';
      setProfile(prev => ({
        ...prev,
        active_topic: newTopic,
        active_subtopic: firstSubtopic
      }));
    }
  };

  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflowY: 'auto',
    padding: '1rem',
    gap: '0.9rem',
    borderRight: '1px solid var(--panel-border)',
    background: 'var(--panel-bg)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    width: '100%',
    flexShrink: 0,
    scrollbarWidth: 'thin'
  };

  const sectionStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.55rem'
  };

  const titleStyle = {
    fontSize: '0.74rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-muted)',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    gap: '0.45rem'
  };


  const navItemStyle = {
    padding: '0.5rem 0.75rem',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '0.82rem',
    transition: 'all 0.2s ease',
    color: 'var(--text-muted)'
  };

  const activeNavItemStyle = {
    ...navItemStyle,
    background: 'rgba(99, 102, 241, 0.12)',
    color: 'var(--accent)',
    fontWeight: '600'
  };

  return (
    <div style={containerStyle}>
      {/* Brand Header with Exact Same Cross Button as Right Sidebar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Target size={18} color="white" />
          </div>
          <div>
            <h2 style={{ fontSize: '0.98rem', fontWeight: '700', margin: 0 }}>AI Math Tutor</h2>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Class 8 Curriculum</div>
          </div>
        </div>
        {onClose && (
          <button
            className="btn"
            onClick={onClose}
            title="Close Sidebar"
            style={{ padding: '0.4rem', borderRadius: '8px' }}
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Course & Progress Mastery Card (Collapsible, starts small, in-component course selection) */}
      <div style={sectionStyle}>
        <div style={titleStyle}><BookOpen size={13} /> Course & Mastery</div>
        <UserTopicProgressBar
          currentUser={currentUser}
          currentTopic={profile.active_topic || 'Compounding Interest'}
          topics={TOPIC_NAMES}
          onSelectTopic={handleTopicChange}
          allProgress={allProgress}
          onUpdateProgress={onUpdateProgress}
          collapsible={true}
          defaultExpanded={false}
          showControls={true}
          onOpenPerformance={() => {
            if (onOpenPerformance) onOpenPerformance();
            if (isMobile && onClose) onClose();
          }}
        />
      </div>

      {/* Modes & History */}
      <div style={sectionStyle}>
        <div style={titleStyle}><History size={13} /> Modes & Chats</div>
        {[
          { id: 'Learn', label: 'Learn Mode', icon: BookOpen },
          { id: 'Practice', label: 'Practice Mode', icon: Target },
          { id: 'Quiz', label: 'Quiz Mode', icon: Award }
        ].map(({ id, label, icon: Icon }) => (
          <div
            key={id}
            style={{
              ...(profile.active_mode === id ? activeNavItemStyle : navItemStyle),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
            onClick={() => {
              setProfile({ ...profile, active_mode: id });
              if (isMobile && onClose) onClose();
            }}
            onMouseEnter={e => {
              if (profile.active_mode !== id) e.currentTarget.style.background = 'var(--chip-bg)';
            }}
            onMouseLeave={e => {
              if (profile.active_mode !== id) e.currentTarget.style.background = 'transparent';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Icon size={14} />
              <span>{label}</span>
            </div>
            {chatsByMode?.[id]?.length > 0 && (
              <span style={{
                fontSize: '0.68rem',
                padding: '0.1rem 0.4rem',
                borderRadius: '10px',
                background: profile.active_mode === id ? 'var(--accent)' : 'var(--chip-bg)',
                color: profile.active_mode === id ? '#fff' : 'var(--text-muted)',
                fontWeight: '600'
              }}>
                {chatsByMode[id].length}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Settings button */}
      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.45rem', paddingTop: '0.5rem' }}>
        {/* Profile & Settings Button */}
        <button
          className="btn"
          style={{ width: '100%', justifyContent: 'space-between', padding: '0.5rem 0.75rem', fontSize: '0.8rem' }}
          onClick={() => {
            onOpenSettings();
            if (isMobile && onClose) onClose();
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Settings size={14} />
            <span>Settings</span>
          </div>
          <span style={{
            fontSize: '0.65rem',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            color: llmConfig?.provider === 'groq' ? '#f97316' : 'var(--accent)',
            background: llmConfig?.provider === 'groq' ? 'rgba(249, 115, 22, 0.15)' : 'rgba(99, 102, 241, 0.15)',
            padding: '0.12rem 0.4rem',
            borderRadius: '6px'
          }}>
            {llmConfig?.provider === 'groq' ? 'Groq' : 'Gemini'}
          </span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
