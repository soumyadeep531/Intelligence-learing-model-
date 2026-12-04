import React, { useState, useEffect } from 'react';
import AppShell from './components/layout/AppShell';
import AppHeader from './components/layout/AppHeader';
import Sidebar from './components/layout/Sidebar';
import RightDrawer from './components/layout/RightDrawer';
import LearnView from './features/learn/LearnView';
import PracticeView from './features/practice/PracticeView';
import QuizView from './features/quiz/QuizView';
import SegmentedControl from './components/common/SegmentedControl';

import SubjectPickerModal from './components/modals/SubjectPickerModal';
import SettingsModal from './components/modals/SettingsModal';
import PerformanceModal from './components/modals/PerformanceModal';
import AboutModal from './components/modals/AboutModal';
import AuthPage from './features/auth/AuthPage';
import { Analytics } from '@vercel/analytics/react';

import { getStorage, setStorage } from './utils/storage';
import { getStoredTheme, setStoredTheme, applyTheme } from './lib/theme';
import { callLLM } from './lib/api/llm';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import {
  getSubject,
  findTopicContext,
  getTopicData
} from './data/curriculum';

import 'katex/dist/katex.min.css';
import './index.css';

const DEFAULT_PROFILE = {
  student_name: 'Alex',
  grade_level: 'Class 8',
  active_subject_id: 'mathematics',
  active_subject: 'Mathematics',
  active_topic: 'Compounding Interest',
  active_subtopic: 'Compound Amount',
  difficulty: 'Intermediate',
  active_mode: 'Learn'
};

const DEFAULT_LLM_CONFIG = {
  provider: 'groq',
  groqModel: 'qwen/qwen3.8-27b',
  groqKey: '',
  geminiModel: 'gemini-2.5-flash-lite',
  geminiKey: ''
};

const DEFAULT_SESSION_METRICS = {
  questions_attempted: 0,
  questions_correct: 0,
  strong_areas: ['Fundamental equations', 'Concept definitions'],
  weak_areas: ['Multi-step word problems', 'Complex conversions'],
  recommended_next_lesson: 'Continue active recall and practice problems'
};

const DEFAULT_SEED_PROGRESS = {
  alex: {
    'Compounding Interest': 25,
    'Algebra Basics': 10,
    'Linear Equations': 0
  }
};

function App() {
  // Authentication State
  const [authUser, setAuthUser] = useState(() => {
    const remembered = getStorage('learnly_auth_user', null);
    if (remembered && typeof remembered === 'object') return remembered;
    try {
      const session = sessionStorage.getItem('learnly_auth_user');
      return session ? JSON.parse(session) : null;
    } catch {
      return null;
    }
  });

  const handleAuthSuccess = (user) => {
    setAuthUser(user);
    if (user.rememberMe) {
      setStorage('learnly_auth_user', user);
    } else {
      try {
        sessionStorage.setItem('learnly_auth_user', JSON.stringify(user));
      } catch {
        // ignore storage errors
      }
    }
    if (user.name) {
      setProfile(prev => ({
        ...prev,
        student_name: user.name
      }));
    }
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setAuthUser(null);
    try {
      localStorage.removeItem('learnly_auth_user');
      sessionStorage.removeItem('learnly_auth_user');
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        const u = session.user;
        const name = u.user_metadata?.full_name || u.email?.split('@')[0] || 'Student';
        setAuthUser({ id: u.id, name, email: u.email, provider: 'supabase', rememberMe: true });
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const u = session.user;
        const name = u.user_metadata?.full_name || u.email?.split('@')[0] || 'Student';
        setAuthUser({ id: u.id, name, email: u.email, provider: 'supabase', rememberMe: true });
      } else {
        setAuthUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // LLM Configuration with environment variable fallback
  const [llmConfig, setLlmConfig] = useState(() => {
    const saved = getStorage('learnly_llm_config', null) || getStorage('ai_tutor_llm_config', null);
    const envGroq = typeof import.meta !== 'undefined' && import.meta.env?.VITE_GROQ_API_KEY;
    const envGemini = typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_API_KEY;

    if (saved && typeof saved === 'object') {
      return {
        ...DEFAULT_LLM_CONFIG,
        ...saved,
        groqKey: saved.groqKey || envGroq || '',
        geminiKey: saved.geminiKey || envGemini || ''
      };
    }
    return {
      ...DEFAULT_LLM_CONFIG,
      groqKey: envGroq || '',
      geminiKey: envGemini || ''
    };
  });

  // Student Profile & Active Topic Context
  const [profile, setProfile] = useState(() => {
    const saved = getStorage('learnly_profile', null) || getStorage('ai_tutor_profile', null);
    return {
      ...DEFAULT_PROFILE,
      ...saved
    };
  });

  // Chats organized by Mode and Topic
  const [chatsByMode, setChatsByMode] = useState(() => {
    const saved = getStorage('learnly_chats_by_mode', null) || getStorage('ai_tutor_mode_chats', null);
    if (saved && typeof saved === 'object') {
      return {
        Learn: Array.isArray(saved.Learn) ? saved.Learn : [],
        Practice: Array.isArray(saved.Practice) ? saved.Practice : [],
        Quiz: Array.isArray(saved.Quiz) ? saved.Quiz : []
      };
    }
    return {
      Learn: [],
      Practice: [],
      Quiz: []
    };
  });

  // Topic Mastery Progress across all subjects and topics
  const [allProgress, setAllProgress] = useState(() => {
    const saved = getStorage('learnly_mastery_progress', null) || getStorage('math_tutor_progress', null);
    if (saved && typeof saved === 'object') return saved;
    return DEFAULT_SEED_PROGRESS;
  });

  // AI Knowledge Drawer Panel Data by Topic
  const [knowledgePanelsByTopic, setKnowledgePanelsByTopic] = useState(() => {
    const saved = getStorage('learnly_knowledge_by_topic', null) || getStorage('ai_tutor_knowledge_panel_by_topic', null);
    if (saved && typeof saved === 'object') return saved;
    return {};
  });

  // Session Analytics & Metrics
  const [sessionMetrics, setSessionMetrics] = useState(() => {
    const saved = getStorage('learnly_session_metrics', null) || getStorage('ai_tutor_session_metrics', null);
    if (saved && typeof saved === 'object') return { ...DEFAULT_SESSION_METRICS, ...saved };
    return DEFAULT_SESSION_METRICS;
  });

  // 3-State Theme Engine (System, Light, Dark)
  const [theme, setTheme] = useState(() => getStoredTheme());

  useEffect(() => {
    applyTheme(theme);
    setStoredTheme(theme);

    if (theme === 'system' && typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = () => applyTheme('system');
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [theme]);

  const handleCycleTheme = () => {
    setTheme(prev => {
      if (prev === 'system') return 'light';
      if (prev === 'light') return 'dark';
      return 'system';
    });
  };

  // Window responsiveness
  const [windowWidth, setWindowWidth] = useState(() => (typeof window !== 'undefined' ? window.innerWidth : 1280));
  const isDesktop = windowWidth >= 1024;

  const [isSidebarOpen, setIsSidebarOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 1024 : false));
  const [isRightDrawerOpen, setIsRightDrawerOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 1280 : false));

  // Modals
  const [isSubjectPickerOpen, setIsSubjectPickerOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPerformanceOpen, setIsPerformanceOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  const [isTyping, setIsTyping] = useState(false);

  // Resize Listener
  useEffect(() => {
    let prevWidth = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const handleResize = () => {
      const width = window.innerWidth;
      setWindowWidth(width);
      if (prevWidth < 1024 && width >= 1024) {
        setIsSidebarOpen(true);
      } else if (prevWidth >= 1024 && width < 1024) {
        setIsSidebarOpen(false);
      }
      if (prevWidth < 1280 && width >= 1280) {
        setIsRightDrawerOpen(true);
      }
      prevWidth = width;
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Keyboard shortcut: Escape to close open drawers & modals
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isSubjectPickerOpen) setIsSubjectPickerOpen(false);
        else if (isSettingsOpen) setIsSettingsOpen(false);
        else if (isPerformanceOpen) setIsPerformanceOpen(false);
        else if (isAboutOpen) setIsAboutOpen(false);
        else if (isRightDrawerOpen && windowWidth < 1280) setIsRightDrawerOpen(false);
        else if (isSidebarOpen && !isDesktop) setIsSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSubjectPickerOpen, isSettingsOpen, isPerformanceOpen, isAboutOpen, isRightDrawerOpen, isSidebarOpen, isDesktop, windowWidth]);

  // Sync state to LocalStorage
  useEffect(() => {
    setStorage('learnly_llm_config', llmConfig);
  }, [llmConfig]);

  useEffect(() => {
    setStorage('learnly_profile', profile);
  }, [profile]);

  useEffect(() => {
    setStorage('learnly_chats_by_mode', chatsByMode);
  }, [chatsByMode]);

  useEffect(() => {
    setStorage('learnly_mastery_progress', allProgress);
    setStorage('math_tutor_progress', allProgress);
  }, [allProgress]);

  useEffect(() => {
    setStorage('learnly_knowledge_by_topic', knowledgePanelsByTopic);
  }, [knowledgePanelsByTopic]);

  useEffect(() => {
    setStorage('learnly_session_metrics', sessionMetrics);
  }, [sessionMetrics]);

  // Active Subject & Topic Context Objects
  const currentSubjectId = profile.active_subject_id || 'mathematics';
  const currentSubject = getSubject(currentSubjectId);
  const activeTopicName = profile.active_topic || 'Compounding Interest';
  const topicContext = findTopicContext(activeTopicName, currentSubjectId);
  const currentTopicData = getTopicData(activeTopicName, currentSubjectId);

  // Active student mastery percentage
  const currentUser = profile.student_name ? profile.student_name.toLowerCase().replace(/\s+/g, '_') : 'alex';
  const activeUserMap = allProgress[currentUser] || {};
  const topicMastery = Math.min(100, Math.max(0, Math.round(Number(activeUserMap[activeTopicName]) || 0)));

  // Current Mode & Messages
  const activeMode = profile.active_mode || 'Learn';
  const currentMessages = chatsByMode[activeMode] || [];

  // Update topic mastery helper
  const handleUpdateMastery = (valOrDelta, isDelta = false) => {
    setAllProgress(prev => {
      const userMap = prev[currentUser] || {};
      const currentVal = Number(userMap[activeTopicName]) || 0;
      const newVal = isDelta ? currentVal + valOrDelta : valOrDelta;
      const clamped = Math.min(100, Math.max(0, Math.round(newVal)));

      return {
        ...prev,
        [currentUser]: {
          ...userMap,
          [activeTopicName]: clamped
        }
      };
    });
  };

  // Change Subject Handler
  const handleSelectSubject = (subjectId) => {
    const sub = getSubject(subjectId);
    if (!sub) return;

    const firstTopic = sub.chapters?.[0]?.topics?.[0];
    const firstSubtopic = firstTopic?.subtopics?.[0]?.name || '';

    setProfile(prev => ({
      ...prev,
      active_subject_id: sub.id,
      active_subject: sub.name,
      grade_level: sub.classLevel || prev.grade_level,
      active_topic: firstTopic?.name || prev.active_topic,
      active_subtopic: firstSubtopic
    }));
  };

  // Change Topic Handler
  const handleSelectTopic = (newTopicName) => {
    const context = findTopicContext(newTopicName, currentSubjectId);
    const firstSubtopic = context.topic?.subtopics?.[0]?.name || '';

    setProfile(prev => ({
      ...prev,
      active_topic: newTopicName,
      active_subtopic: firstSubtopic,
      active_subject_id: context.subject?.id || prev.active_subject_id,
      active_subject: context.subject?.name || prev.active_subject
    }));
  };

  // Change Mode Handler (Learn | Practice | Quiz)
  const handleChangeMode = (newMode) => {
    setProfile(prev => ({
      ...prev,
      active_mode: newMode
    }));
  };

  // Change Difficulty Handler
  const handleChangeDifficulty = (newDiff) => {
    setProfile(prev => ({
      ...prev,
      difficulty: newDiff
    }));
  };

  // Reset Chat Conversation Handler
  const handleResetChat = () => {
    if (confirm(`Reset conversation history for ${activeMode} Mode?`)) {
      setChatsByMode(prev => ({
        ...prev,
        [activeMode]: []
      }));
    }
  };

  // Send Message / Prompt Handler
  const handleSendMessage = async (text) => {
    const isConfigured = Boolean(llmConfig.groqKey || llmConfig.geminiKey);
    if (!isConfigured) {
      alert('Please configure your Groq or Gemini API Key in Settings to enable real-time AI responses.');
      setIsSettingsOpen(true);
      return;
    }

    const currentMode = profile.active_mode || 'Learn';
    const currentMsgs = chatsByMode[currentMode] || [];

    const newMessage = {
      id: `msg_${Date.now()}`,
      sender: 'user',
      timestamp: new Date().toISOString(),
      content: text
    };

    const updatedMessages = [...currentMsgs, newMessage];
    setChatsByMode(prev => ({
      ...prev,
      [currentMode]: updatedMessages
    }));
    setIsTyping(true);

    try {
      const response = await callLLM(updatedMessages, llmConfig, profile, sessionMetrics);

      const tutorMessage = {
        id: `msg_${Date.now() + 1}`,
        sender: 'tutor',
        timestamp: new Date().toISOString(),
        content: response.text
      };

      setChatsByMode(prev => ({
        ...prev,
        [currentMode]: [...updatedMessages, tutorMessage]
      }));

      if (response.data) {
        setKnowledgePanelsByTopic(prev => ({
          ...prev,
          [activeTopicName]: {
            ...prev[activeTopicName],
            ...response.data
          }
        }));

        if (response.data.metrics) {
          setSessionMetrics(prev => ({
            ...prev,
            questions_attempted: Math.max(prev.questions_attempted, response.data.metrics.questions_attempted || prev.questions_attempted),
            questions_correct: Math.max(prev.questions_correct, response.data.metrics.questions_correct || prev.questions_correct),
            strong_areas: response.data.metrics.strong_areas?.length > 0 ? response.data.metrics.strong_areas : prev.strong_areas,
            weak_areas: response.data.metrics.weak_areas?.length > 0 ? response.data.metrics.weak_areas : prev.weak_areas,
            recommended_next_lesson: response.data.metrics.recommended_next_lesson || prev.recommended_next_lesson
          }));
        }
      }
    } catch (error) {
      console.error('LLM invocation failed:', error);
      const errorMessage = {
        id: `msg_${Date.now() + 1}`,
        sender: 'tutor',
        timestamp: new Date().toISOString(),
        content: `⚠️ **Connection Note:** ${error.message || 'Unable to connect to LLM provider.'} Please check your API key in Settings.`
      };
      setChatsByMode(prev => ({
        ...prev,
        [currentMode]: [...updatedMessages, errorMessage]
      }));
    } finally {
      setIsTyping(false);
    }
  };

  if (!authUser) {
    return (
      <>
        <AuthPage onAuthSuccess={handleAuthSuccess} />
        <Analytics />
      </>
    );
  }

  return (
    <>
      <AppShell
        sidebar={
          <Sidebar
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            isMobile={!isDesktop}
            subjectData={currentSubject}
            activeTopicName={activeTopicName}
            onSelectTopic={handleSelectTopic}
            onOpenSubjectPicker={() => setIsSubjectPickerOpen(true)}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenPerformance={() => setIsPerformanceOpen(true)}
            allProgress={allProgress}
            currentUser={currentUser}
            theme={theme}
            onCycleTheme={handleCycleTheme}
          />
        }
        header={
          <AppHeader
            subjectName={currentSubject.name}
            chapterName={topicContext.chapter?.name || 'Chapter'}
            topicName={activeTopicName}
            activeMode={activeMode}
            onChangeMode={handleChangeMode}
            difficulty={profile.difficulty}
            onChangeDifficulty={handleChangeDifficulty}
            theme={theme}
            onCycleTheme={handleCycleTheme}
            isSidebarOpen={isSidebarOpen}
            onToggleSidebar={() => setIsSidebarOpen(prev => !prev)}
            isRightDrawerOpen={isRightDrawerOpen}
            onToggleRightDrawer={() => setIsRightDrawerOpen(prev => !prev)}
            onOpenSubjectPicker={() => setIsSubjectPickerOpen(true)}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenPerformance={() => setIsPerformanceOpen(true)}
            onOpenAbout={() => setIsAboutOpen(true)}
            onResetChat={handleResetChat}
            onLogout={handleLogout}
          />
        }
        mobileNav={
          <div className="md:hidden px-3 py-2 border-b border-[var(--border)] bg-[var(--surface)] flex justify-center flex-shrink-0 select-none touch-none">
            <SegmentedControl
              activeMode={activeMode}
              onChangeMode={handleChangeMode}
            />
          </div>
        }
        drawer={
          <RightDrawer
            isOpen={isRightDrawerOpen}
            onClose={() => setIsRightDrawerOpen(false)}
            isMobile={windowWidth < 1280}
            subjectData={currentSubject}
            topicData={currentTopicData}
            activeSubtopicName={profile.active_subtopic}
            aiKnowledgeData={knowledgePanelsByTopic[activeTopicName]}
          />
        }
      >
        {activeMode === 'Learn' && (
          <LearnView
            messages={currentMessages}
            onSendMessage={handleSendMessage}
            isTyping={isTyping}
            topicData={currentTopicData}
            subjectData={currentSubject}
            masteryPercentage={topicMastery}
            onOpenDrawer={() => setIsRightDrawerOpen(true)}
          />
        )}

        {activeMode === 'Practice' && (
          <PracticeView
            topicData={currentTopicData}
            subjectData={currentSubject}
            difficulty={profile.difficulty}
            onUpdateMastery={handleUpdateMastery}
            onGenerateAiProblem={handleSendMessage}
            isGeneratingAi={isTyping}
          />
        )}

        {activeMode === 'Quiz' && (
          <QuizView
            topicData={currentTopicData}
            subjectData={currentSubject}
            onUpdateMastery={handleUpdateMastery}
            onSwitchToLearn={() => handleChangeMode('Learn')}
          />
        )}
      </AppShell>

      {/* Modals */}
      <SubjectPickerModal
        isOpen={isSubjectPickerOpen}
        onClose={() => setIsSubjectPickerOpen(false)}
        activeSubjectId={currentSubjectId}
        onSelectSubject={handleSelectSubject}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        llmConfig={llmConfig}
        setLlmConfig={setLlmConfig}
        profile={profile}
        setProfile={setProfile}
      />

      <PerformanceModal
        isOpen={isPerformanceOpen}
        onClose={() => setIsPerformanceOpen(false)}
        sessionMetrics={sessionMetrics}
        subjectData={currentSubject}
        allProgress={allProgress}
        currentUser={currentUser}
        onSelectTopic={handleSelectTopic}
      />

      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
      />

      {/* Vercel Web Analytics */}
      <Analytics />
    </>
  );
}

export default App;
