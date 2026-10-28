import React, { useState, useRef, useEffect } from 'react';
import { Send, Trash2, Zap, Target, HelpCircle, ChevronDown, Sun, Moon, Menu, Binary, Check } from 'lucide-react';
import FormattedMessage from './FormattedMessage';
import { TOPIC_NAMES, getTopicData } from '../utils/topicsData';

const ChatArea = ({
  messages,
  setMessages,
  profile,
  setProfile,
  onSelectTopic,
  onSelectSubtopic,
  onSendMessage,
  isTyping,
  theme = 'dark',
  toggleTheme,
  isMobile,
  isSidebarOpen,
  isRightPanelOpen,
  onToggleSidebar,
  onToggleRightPanel
}) => {
  const [input, setInput] = useState('');
  const [isTopicMenuOpen, setIsTopicMenuOpen] = useState(false);
  const [isSubtopicMenuOpen, setIsSubtopicMenuOpen] = useState(false);
  const messagesContainerRef = useRef(null);
  const topicMenuRef = useRef(null);
  const subtopicMenuRef = useRef(null);

  // Close menus when clicking or tapping outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (topicMenuRef.current && !topicMenuRef.current.contains(e.target)) {
        setIsTopicMenuOpen(false);
      }
      if (subtopicMenuRef.current && !subtopicMenuRef.current.contains(e.target)) {
        setIsSubtopicMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleClickOutside);
    return () => {
      document.removeEventListener('pointerdown', handleClickOutside);
    };
  }, []);

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = () => {
    if (input.trim()) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const currentTopic = profile.active_topic || 'Compounding Interest';
  const currentTopicData = getTopicData(currentTopic);
  const availableSubtopics = currentTopicData?.subtopics || [];

  const handleSelectTopicItem = (newTopic) => {
    setIsTopicMenuOpen(false);
    if (onSelectTopic) {
      onSelectTopic(newTopic);
    } else if (setProfile) {
      const newTopicData = getTopicData(newTopic);
      const firstSubtopic = newTopicData.subtopics?.[0]?.name || '';
      setProfile(prev => ({
        ...prev,
        active_topic: newTopic,
        active_subtopic: firstSubtopic
      }));
    }
  };

  const handleSelectSubtopicItem = (newSubtopic) => {
    setIsSubtopicMenuOpen(false);
    if (onSelectSubtopic) {
      onSelectSubtopic(newSubtopic);
    } else if (setProfile) {
      setProfile(prev => ({
        ...prev,
        active_subtopic: newSubtopic
      }));
    }
  };

  const clearHistory = () => {
    setMessages([]);
  };

  const getQuickPrompts = () => {
    const subtopic = profile.active_subtopic || profile.active_topic;
    switch (profile.active_mode) {
      case 'Practice':
        return [
          `Practice Question on ${subtopic}`,
          "Give Me a Hint",
          "Check My Steps",
          "Explain Full Solution"
        ];
      case 'Quiz':
        return [
          `Start Quiz on ${subtopic}`,
          "Option A",
          "Option B",
          "Option C",
          "Option D",
          "Next Question"
        ];
      case 'Learn':
      default:
        return [
          `Explain ${subtopic}`,
          "Step-by-Step Example",
          "Show Formula Meaning",
          "Give Me a Practice Problem"
        ];
    }
  };

  const quickPrompts = getQuickPrompts();

  const containerStyle = {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    position: 'relative',
    minWidth: 0,
    overflow: 'hidden'
  };

  const headerStyle = {
    padding: isMobile ? '0.45rem 0.65rem' : '0.75rem 1.5rem',
    borderBottom: '1px solid var(--panel-border)',
    background: 'var(--panel-bg)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 20,
    gap: isMobile ? '0.35rem' : '0.75rem',
    minWidth: 0,
    width: '100%',
    boxSizing: 'border-box'
  };

  const messagesContainerStyle = {
    flex: 1,
    overflowY: 'auto',
    minHeight: 0,
    padding: isMobile ? '0.75rem 0.65rem' : '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: isMobile ? '0.75rem' : '1rem'
  };

  const messageBubbleStyle = (isUser) => ({
    maxWidth: isMobile ? '92%' : '80%',
    padding: isMobile ? '0.75rem 0.95rem' : '1rem 1.25rem',
    borderRadius: '16px',
    background: isUser ? 'var(--gradient-primary)' : 'var(--panel-bg)',
    border: isUser ? 'none' : '1px solid var(--panel-border)',
    alignSelf: isUser ? 'flex-end' : 'flex-start',
    boxShadow: isUser ? '0 4px 15px rgba(99, 102, 241, 0.2)' : 'none',
    borderBottomRightRadius: isUser ? '4px' : '16px',
    borderBottomLeftRadius: !isUser ? '4px' : '16px',
    color: isUser ? '#ffffff' : 'var(--text-main)',
    lineHeight: '1.5',
    fontSize: isMobile ? '0.88rem' : '0.95rem'
  });

  const inputZoneStyle = {
    flexShrink: 0,
    padding: isMobile
      ? '0.4rem 0.65rem calc(0.45rem + env(safe-area-inset-bottom, 0px)) 0.65rem'
      : '0.85rem 1.5rem',
    background: 'linear-gradient(to top, var(--bg-color) 85%, transparent)',
    display: 'flex',
    flexDirection: 'column',
    gap: isMobile ? '0.4rem' : '0.75rem',
    width: '100%',
    boxSizing: 'border-box',
    zIndex: 10
  };

  const quickPromptsStyle = {
    display: 'flex',
    gap: isMobile ? '0.45rem' : '0.75rem',
    overflowX: 'auto',
    paddingBottom: isMobile ? '0.35rem' : '0.5rem',
    scrollbarWidth: 'none',
    WebkitOverflowScrolling: 'touch',
    msOverflowStyle: 'none',
    width: '100%',
    boxSizing: 'border-box'
  };

  const chipStyle = {
    background: 'var(--chip-bg)',
    border: '1px solid var(--panel-border)',
    padding: isMobile ? '0.38rem 0.75rem' : '0.5rem 1rem',
    borderRadius: '20px',
    fontSize: isMobile ? '0.75rem' : '0.8rem',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    flexShrink: 0,
    transition: 'all 0.2s ease',
    color: 'var(--text-main)',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.35rem'
  };

  const inputWrapperStyle = {
    display: 'flex',
    gap: isMobile ? '0.45rem' : '0.75rem',
    alignItems: 'flex-end',
    background: 'var(--panel-bg)',
    border: '1px solid var(--panel-border)',
    padding: isMobile ? '0.35rem 0.45rem' : '0.5rem',
    borderRadius: isMobile ? '14px' : '16px',
    backdropFilter: 'blur(12px)',
    width: '100%',
    boxSizing: 'border-box'
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '0.4rem' : '0.6rem', minWidth: 0, flex: 1 }}>
          <button
            className="btn"
            onClick={onToggleSidebar}
            title={isSidebarOpen ? "Close Sidebar" : "Open Sidebar"}
            style={{
              padding: isMobile ? '0.35rem' : '0.45rem',
              borderRadius: '8px',
              flexShrink: 0,
              background: isSidebarOpen ? 'rgba(99, 102, 241, 0.18)' : 'var(--panel-bg)',
              borderColor: isSidebarOpen ? 'var(--accent)' : 'var(--panel-border)',
              color: isSidebarOpen ? 'var(--accent)' : 'var(--text-main)',
              boxShadow: isSidebarOpen ? '0 0 10px rgba(99, 102, 241, 0.25)' : 'none',
              width: isMobile ? '32px' : '36px',
              height: isMobile ? '32px' : '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Menu size={isMobile ? 16 : 18} />
          </button>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0, flex: 1, position: 'relative' }}>
            {/* Top Row: Topic Selector Pill & Mode */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', minWidth: 0 }}>
              <div ref={topicMenuRef} style={{ position: 'relative', display: 'inline-flex', minWidth: 0, flexShrink: 1 }}>
                <button
                  type="button"
                  onClick={() => {
                    setIsTopicMenuOpen(prev => !prev);
                    setIsSubtopicMenuOpen(false);
                  }}
                  style={{
                    background: isTopicMenuOpen ? 'rgba(99, 102, 241, 0.22)' : 'rgba(99, 102, 241, 0.1)',
                    color: 'var(--accent, #6366f1)',
                    border: '1px solid rgba(99, 102, 241, 0.35)',
                    borderRadius: '6px',
                    padding: isMobile ? '0.12rem 0.35rem' : '0.15rem 0.45rem',
                    fontSize: isMobile ? '0.64rem' : '0.7rem',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    letterSpacing: '0.03em',
                    outline: 'none',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '3px',
                    transition: 'all 0.2s ease',
                    maxWidth: isMobile ? '110px' : '260px',
                    minWidth: 0
                  }}
                  title="Click to switch topic"
                >
                  <span style={{ display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: isMobile ? '90px' : '230px' }}>
                    {currentTopic}
                  </span>
                  <ChevronDown
                    size={isMobile ? 10 : 11}
                    style={{
                      transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      transform: isTopicMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      flexShrink: 0
                    }}
                  />
                </button>

                {/* Custom Topic Popover Menu */}
                {isTopicMenuOpen && (
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 6px)',
                      left: 0,
                      zIndex: 1000,
                      minWidth: isMobile ? '210px' : '230px',
                      maxWidth: isMobile ? 'min(280px, calc(100vw - 32px))' : '280px',
                      maxHeight: '270px',
                      overflowY: 'auto',
                      scrollbarWidth: 'thin',
                      background: theme === 'dark' ? '#141828' : '#ffffff',
                      border: theme === 'dark' ? '1px solid rgba(255, 255, 255, 0.14)' : '1px solid rgba(0, 0, 0, 0.12)',
                      borderRadius: '12px',
                      boxShadow: '0 16px 40px rgba(0, 0, 0, 0.65)',
                      padding: '0.35rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '2px'
                    }}
                  >
                    <div style={{
                      fontSize: '0.64rem',
                      fontWeight: '700',
                      textTransform: 'uppercase',
                      color: 'var(--text-muted, #94a3b8)',
                      padding: '0.3rem 0.5rem 0.2rem',
                      letterSpacing: '0.05em'
                    }}>
                      Select Topic
                    </div>
                    {TOPIC_NAMES.map(topic => {
                      const isSelected = topic === currentTopic;
                      return (
                        <div
                          key={topic}
                          onClick={() => handleSelectTopicItem(topic)}
                          style={{
                            padding: '0.45rem 0.6rem',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '0.78rem',
                            fontWeight: isSelected ? '700' : '500',
                            color: isSelected ? 'var(--accent, #6366f1)' : (theme === 'dark' ? '#f1f5f9' : '#0f172a'),
                            background: isSelected ? 'rgba(99, 102, 241, 0.18)' : 'transparent',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.5rem',
                            transition: 'all 0.15s ease'
                          }}
                          onMouseEnter={(e) => {
                            if (!isSelected) e.currentTarget.style.background = theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)';
                          }}
                          onMouseLeave={(e) => {
                            if (!isSelected) e.currentTarget.style.background = 'transparent';
                          }}
                        >
                          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {topic}
                          </span>
                          {isSelected && <Check size={13} color="var(--accent, #6366f1)" style={{ flexShrink: 0 }} />}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted, #94a3b8)', fontWeight: '600', flexShrink: 0 }}>•</span>

              <span style={{
                fontSize: isMobile ? '0.62rem' : '0.68rem',
                color: 'var(--text-muted, #94a3b8)',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}>
                {profile.active_mode}
              </span>
            </div>

            {/* Main Title Row: Subtopic Selector with on-the-spot reversing chevron */}
            <div ref={subtopicMenuRef} style={{ position: 'relative', display: 'inline-flex', minWidth: 0, maxWidth: '100%' }}>
              <button
                type="button"
                onClick={() => {
                  setIsSubtopicMenuOpen(prev => !prev);
                  setIsTopicMenuOpen(false);
                }}
                style={{
                  background: isSubtopicMenuOpen ? 'var(--chip-bg, rgba(255, 255, 255, 0.08))' : 'transparent',
                  color: 'var(--text-main, #f1f5f9)',
                  border: isSubtopicMenuOpen ? '1px solid var(--panel-border, rgba(255, 255, 255, 0.15))' : '1px solid transparent',
                  borderRadius: '6px',
                  padding: isMobile ? '0.1rem 0.25rem' : '0.15rem 0.4rem',
                  fontSize: isMobile ? '0.88rem' : '1.14rem',
                  fontWeight: '700',
                  outline: 'none',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: isMobile ? '4px' : '6px',
                  transition: 'all 0.2s ease',
                  maxWidth: '100%',
                  minWidth: 0
                }}
                title="Click to select subtopic"
                onMouseEnter={(e) => {
                  if (!isSubtopicMenuOpen) {
                    e.currentTarget.style.borderColor = 'var(--panel-border, rgba(255, 255, 255, 0.12))';
                    e.currentTarget.style.background = 'var(--chip-bg, rgba(255, 255, 255, 0.05))';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSubtopicMenuOpen) {
                    e.currentTarget.style.borderColor = 'transparent';
                    e.currentTarget.style.background = 'transparent';
                  }
                }}
              >
                <span style={{ display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' }}>
                  {profile.active_subtopic || availableSubtopics[0]?.name || currentTopic}
                </span>
                <ChevronDown
                  size={isMobile ? 12 : 14}
                  color="var(--text-muted, #94a3b8)"
                  style={{
                    transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    transform: isSubtopicMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    flexShrink: 0
                  }}
                />
              </button>

              {/* Custom Subtopic Popover Menu */}
              {isSubtopicMenuOpen && (
                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    left: 0,
                    zIndex: 1000,
                    minWidth: isMobile ? '210px' : '230px',
                    maxWidth: isMobile ? 'min(300px, calc(100vw - 32px))' : '320px',
                    maxHeight: '270px',
                    overflowY: 'auto',
                    scrollbarWidth: 'thin',
                    background: theme === 'dark' ? '#141828' : '#ffffff',
                    border: theme === 'dark' ? '1px solid rgba(255, 255, 255, 0.14)' : '1px solid rgba(0, 0, 0, 0.12)',
                    borderRadius: '12px',
                    boxShadow: '0 16px 40px rgba(0, 0, 0, 0.65)',
                    padding: '0.35rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px'
                  }}
                >
                  <div style={{
                    fontSize: '0.64rem',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    color: 'var(--text-muted, #94a3b8)',
                    padding: '0.3rem 0.5rem 0.2rem',
                    letterSpacing: '0.05em'
                  }}>
                    Select Subtopic ({currentTopic})
                  </div>
                  {availableSubtopics.map(sub => {
                    const isSelected = sub.name === (profile.active_subtopic || availableSubtopics[0]?.name);
                    return (
                      <div
                        key={sub.id || sub.name}
                        onClick={() => handleSelectSubtopicItem(sub.name)}
                        style={{
                          padding: '0.45rem 0.6rem',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontSize: '0.82rem',
                          fontWeight: isSelected ? '700' : '500',
                          color: isSelected ? 'var(--accent, #6366f1)' : (theme === 'dark' ? '#f1f5f9' : '#0f172a'),
                          background: isSelected ? 'rgba(99, 102, 241, 0.18)' : 'transparent',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.5rem',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSelected) e.currentTarget.style.background = theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)';
                        }}
                        onMouseLeave={(e) => {
                          if (!isSelected) e.currentTarget.style.background = 'transparent';
                        }}
                      >
                        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {sub.name}
                        </span>
                        {isSelected && <Check size={14} color="var(--accent, #6366f1)" style={{ flexShrink: 0 }} />}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: isMobile ? '0.22rem' : '0.45rem', alignItems: 'center', flexShrink: 0 }}>
          <div style={{
            display: isMobile ? 'none' : 'block',
            background: profile.active_mode === 'Quiz' ? 'rgba(234, 179, 8, 0.15)' :
              profile.active_mode === 'Practice' ? 'rgba(59, 130, 246, 0.15)' :
                'rgba(99, 102, 241, 0.15)',
            color: profile.active_mode === 'Quiz' ? '#eab308' :
              profile.active_mode === 'Practice' ? '#60a5fa' :
                'var(--accent)',
            padding: '0.25rem 0.75rem',
            borderRadius: '20px',
            fontSize: '0.8rem',
            fontWeight: '600',
            border: `1px solid ${profile.active_mode === 'Quiz' ? 'rgba(234, 179, 8, 0.3)' :
                profile.active_mode === 'Practice' ? 'rgba(59, 130, 246, 0.3)' :
                  'rgba(99, 102, 241, 0.3)'
              }`
          }}>
            {profile.active_mode} Chat
          </div>

          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <select
              value={profile.difficulty || 'Beginner'}
              onChange={(e) => setProfile && setProfile({ ...profile, difficulty: e.target.value })}
              style={{
                background: 'var(--chip-bg)',
                color: 'var(--text-main)',
                border: '1px solid var(--panel-border)',
                padding: isMobile ? '0.22rem 1.1rem 0.22rem 0.45rem' : '0.25rem 1.4rem 0.25rem 0.65rem',
                borderRadius: '20px',
                fontSize: isMobile ? '0.7rem' : '0.78rem',
                fontWeight: '500',
                outline: 'none',
                cursor: 'pointer',
                fontFamily: 'inherit',
                appearance: 'none',
                WebkitAppearance: 'none',
                MozAppearance: 'none',
                transition: 'all 0.2s ease',
                maxWidth: isMobile ? '76px' : 'none'
              }}
              title="Select Learning Difficulty"
            >
              <option value="Beginner" style={{ background: 'var(--option-bg)', color: 'var(--text-main)' }}>
                {isMobile ? 'Beg' : 'Beginner'}
              </option>
              <option value="Intermediate" style={{ background: 'var(--option-bg)', color: 'var(--text-main)' }}>
                {isMobile ? 'Int' : 'Intermediate'}
              </option>
              <option value="Advanced" style={{ background: 'var(--option-bg)', color: 'var(--text-main)' }}>
                {isMobile ? 'Adv' : 'Advanced'}
              </option>
            </select>
            <ChevronDown
              size={isMobile ? 10 : 12}
              color="var(--text-muted)"
              style={{ position: 'absolute', right: isMobile ? '4px' : '6px', pointerEvents: 'none' }}
            />
          </div>

          {/* Theme Toggle Button */}
          <button
            className="btn"
            onClick={toggleTheme}
            title={theme === 'dark' ? "Switch to Light Theme" : "Switch to Dark Theme"}
            style={{
              padding: isMobile ? '0.35rem' : '0.45rem',
              borderRadius: '50%',
              width: isMobile ? '30px' : '34px',
              height: isMobile ? '30px' : '34px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            {theme === 'dark' ? <Sun size={isMobile ? 14 : 15} color="#fbbf24" /> : <Moon size={isMobile ? 14 : 15} color="#6366f1" />}
          </button>

          {/* Clear History Button */}
          <button
            className="btn"
            onClick={clearHistory}
            title={`Clear ${profile.active_mode} Chat History`}
            style={{
              padding: isMobile ? '0.35rem' : '0.45rem',
              borderRadius: '50%',
              width: isMobile ? '30px' : '34px',
              height: isMobile ? '30px' : '34px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <Trash2 size={isMobile ? 14 : 15} />
          </button>

          {/* Formula Cheat Sheet Slidebar Button */}
          <button
            className="btn"
            onClick={onToggleRightPanel}
            title={isRightPanelOpen ? "Close Formula Cheat Sheet" : "Open Formula Cheat Sheet"}
            style={{
              padding: isMobile ? '0.35rem' : '0.45rem',
              borderRadius: '8px',
              width: isMobile ? '30px' : '34px',
              height: isMobile ? '30px' : '34px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              background: isRightPanelOpen ? 'rgba(99, 102, 241, 0.18)' : 'var(--panel-bg)',
              borderColor: isRightPanelOpen ? 'var(--accent)' : 'var(--panel-border)',
              color: 'var(--accent)',
              boxShadow: isRightPanelOpen ? '0 0 10px rgba(99, 102, 241, 0.25)' : 'none'
            }}
          >
            <Binary size={isMobile ? 15 : 18} />
          </button>
        </div>
      </div>

      <div ref={messagesContainerRef} style={messagesContainerStyle}>
        {messages.length === 0 && (
          <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-muted)', maxWidth: '440px', padding: isMobile ? '0.5rem' : '1rem' }}>
            <div style={{
              width: isMobile ? '48px' : '64px',
              height: isMobile ? '48px' : '64px',
              margin: isMobile ? '0 auto 0.75rem' : '0 auto 1.25rem',
              background: profile.active_mode === 'Quiz' ? 'rgba(234, 179, 8, 0.1)' :
                profile.active_mode === 'Practice' ? 'rgba(59, 130, 246, 0.1)' :
                  'rgba(99, 102, 241, 0.1)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: `1px solid ${profile.active_mode === 'Quiz' ? 'rgba(234, 179, 8, 0.3)' :
                  profile.active_mode === 'Practice' ? 'rgba(59, 130, 246, 0.3)' :
                    'var(--panel-border)'
                }`
            }}>
              {profile.active_mode === 'Quiz' ? <HelpCircle size={isMobile ? 24 : 32} color="#eab308" /> :
                profile.active_mode === 'Practice' ? <Target size={isMobile ? 24 : 32} color="#60a5fa" /> :
                  <Zap size={isMobile ? 24 : 32} color="var(--accent)" />}
            </div>
            <h3 style={{ color: 'var(--text-main)', fontSize: isMobile ? '1.05rem' : '1.25rem', fontWeight: '700', marginBottom: isMobile ? '0.35rem' : '0.5rem' }}>
              {profile.active_mode === 'Quiz' ? `Quiz Mode: ${profile.active_topic}` :
                profile.active_mode === 'Practice' ? `Practice Mode: ${profile.active_topic}` :
                  `Learn Mode: ${profile.active_topic}`}
            </h3>
            <p style={{ fontSize: isMobile ? '0.82rem' : '0.9rem', lineHeight: isMobile ? '1.45' : '1.6', marginBottom: isMobile ? '0.85rem' : '1.5rem', color: 'var(--text-muted)' }}>
              {profile.active_mode === 'Quiz' ?
                'The AI asks 4-option multiple-choice questions (A, B, C, D). If correct: no explanation. If wrong: detailed step-by-step explanation.' :
                profile.active_mode === 'Practice' ?
                  'The AI generates practice questions for you to solve step-by-step without spoiling the answer upfront.' :
                  'Ask questions, explore concepts, and build mastery with friendly Socratic guidance.'}
            </p>
            <button
              className="btn btn-primary"
              style={{ margin: '0 auto', padding: isMobile ? '0.55rem 1.25rem' : '0.65rem 1.5rem', fontSize: isMobile ? '0.84rem' : '0.9rem' }}
              onClick={() => {
                if (profile.active_mode === 'Quiz') {
                  onSendMessage(`Start the quiz on ${profile.active_topic}. Give me question 1 with options (A), (B), (C), and (D).`);
                } else if (profile.active_mode === 'Practice') {
                  onSendMessage(`Generate a practice problem on ${profile.active_topic}.`);
                } else {
                  onSendMessage(`Can you explain the main concept of ${profile.active_topic}?`);
                }
              }}
            >
              {profile.active_mode === 'Quiz' ? 'Start 4-Option Quiz' :
                profile.active_mode === 'Practice' ? 'Generate Question' :
                  'Start Learning'}
            </button>
          </div>
        )}
        {messages.map((msg, index) => (
          <div key={index} style={messageBubbleStyle(msg.sender === 'user')}>
            {msg.sender === 'user' ? (
              <span style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</span>
            ) : (
              <FormattedMessage content={msg.content} />
            )}
          </div>
        ))}
        {isTyping && (
          <div style={messageBubbleStyle(false)}>
            <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', height: '20px' }}>
              <div style={{ width: '6px', height: '6px', background: 'var(--text-muted)', borderRadius: '50%', animation: 'pulse 1.5s infinite' }}></div>
              <div style={{ width: '6px', height: '6px', background: 'var(--text-muted)', borderRadius: '50%', animation: 'pulse 1.5s infinite 0.2s' }}></div>
              <div style={{ width: '6px', height: '6px', background: 'var(--text-muted)', borderRadius: '50%', animation: 'pulse 1.5s infinite 0.4s' }}></div>
            </div>
          </div>
        )}
      </div>

      <div style={inputZoneStyle}>
        <div style={quickPromptsStyle}>
          {quickPrompts.map(prompt => (
            <div
              key={prompt}
              style={chipStyle}
              onClick={() => onSendMessage(prompt)}
              onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.1)'}
              onMouseLeave={e => e.target.style.background = 'rgba(255,255,255,0.05)'}
            >
              {prompt}
            </div>
          ))}
        </div>

        <div style={inputWrapperStyle}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              profile.active_mode === 'Quiz' ? "Choose A, B, C, or D (or type answer)..." :
                profile.active_mode === 'Practice' ? "Type working, answer, or ask hint..." :
                  `Ask about ${profile.active_topic}...`
            }
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              color: 'var(--text-main)',
              fontFamily: 'inherit',
              fontSize: '1rem',
              padding: isMobile ? '0.45rem 0.6rem' : '0.75rem',
              resize: 'none',
              outline: 'none',
              height: isMobile ? '42px' : '56px',
              minHeight: isMobile ? '42px' : '56px',
              maxHeight: '130px',
              lineHeight: '1.4'
            }}
          />
          <button
            className="btn btn-primary"
            style={{
              padding: 0,
              borderRadius: isMobile ? '10px' : '12px',
              height: isMobile ? '42px' : '48px',
              width: isMobile ? '42px' : '48px',
              minWidth: isMobile ? '42px' : '48px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
            onClick={handleSend}
            disabled={isTyping}
            title="Send Message"
          >
            <Send size={isMobile ? 18 : 20} />
          </button>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
};

export default ChatArea;
