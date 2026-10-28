import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import RightPanel from './components/RightPanel';
import SettingsModal from './components/SettingsModal';
import PerformanceModal from './components/PerformanceModal';
import { getStorage, setStorage } from './utils/storage';
import { callLLM } from './utils/llm';
import { getTopicData } from './utils/topicsData';
import 'katex/dist/katex.min.css';
import './index.css';

const DEFAULT_PROFILE = {
  student_name: 'Alex',
  grade_level: 'Grade 8',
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
  strong_areas: ['Basic equations', 'Addition and subtraction'],
  weak_areas: ['Word problems', 'Fractions'],
  recommended_next_lesson: 'Linear equations involving fractions'
};

function App() {
  const [llmConfig, setLlmConfig] = useState(() => {
    const saved = getStorage('ai_tutor_llm_config', null);
    const legacyKey = getStorage('ai_tutor_api_key', '');
    if (saved && typeof saved === 'object') {
      const merged = {
        ...DEFAULT_LLM_CONFIG,
        ...saved,
        provider: saved.provider || 'groq',
        geminiKey: saved.geminiKey || legacyKey
      };
      if (!merged.groqModel || merged.groqModel.startsWith('llama-')) {
        merged.groqModel = 'qwen/qwen3.8-27b';
      }
      return merged;
    }
    return {
      ...DEFAULT_LLM_CONFIG,
      geminiKey: legacyKey
    };
  });

  const apiKey = llmConfig.geminiKey;
  const setApiKey = (key) => setLlmConfig(prev => ({ ...prev, geminiKey: key }));
  const isConfigured = llmConfig.provider === 'groq'
    ? Boolean(llmConfig.groqKey)
    : Boolean(llmConfig.geminiKey);

  const [profile, setProfile] = useState(() => {
    const saved = getStorage('ai_tutor_profile', DEFAULT_PROFILE);
    return {
      ...DEFAULT_PROFILE,
      ...saved,
      active_subtopic: saved?.active_subtopic || DEFAULT_PROFILE.active_subtopic
    };
  });

  const [chatsByMode, setChatsByMode] = useState(() => {
    const saved = getStorage('ai_tutor_mode_chats', null);
    if (saved && typeof saved === 'object') {
      return {
        Learn: Array.isArray(saved.Learn) ? saved.Learn : [],
        Practice: Array.isArray(saved.Practice) ? saved.Practice : [],
        Quiz: Array.isArray(saved.Quiz) ? saved.Quiz : []
      };
    }
    const legacy = getStorage('ai_tutor_chat_history', []);
    return {
      Learn: Array.isArray(legacy) ? legacy : [],
      Practice: [],
      Quiz: []
    };
  });

  const [knowledgePanelsByTopic, setKnowledgePanelsByTopic] = useState(() => {
    const saved = getStorage('ai_tutor_knowledge_panel_by_topic', null);
    if (saved && typeof saved === 'object') return saved;
    const legacy = getStorage('ai_tutor_knowledge_panel', null);
    if (legacy) {
      return { 'Compounding Interest': legacy };
    }
    return {};
  });

  const [sessionMetrics, setSessionMetrics] = useState(() => {
    const saved = getStorage('ai_tutor_session_metrics', null);
    if (saved && typeof saved === 'object') {
      return { ...DEFAULT_SESSION_METRICS, ...saved };
    }
    return DEFAULT_SESSION_METRICS;
  });

  const [theme, setTheme] = useState(() => getStorage('ai_tutor_theme', 'dark'));
  const [windowWidth, setWindowWidth] = useState(() => typeof window !== 'undefined' ? window.innerWidth : 1200);
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth > 800;
    }
    return true;
  });
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPerformanceOpen, setIsPerformanceOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  // Theme synchronization
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    setStorage('ai_tutor_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));

  // Screen resize listener: update width and auto open/close sidebar across 800px threshold
  useEffect(() => {
    let prevWidth = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const handleResize = () => {
      const width = window.innerWidth;
      setWindowWidth(width);
      if (prevWidth <= 800 && width > 800) {
        setIsSidebarOpen(true);
      } else if (prevWidth > 800 && width <= 800) {
        setIsSidebarOpen(false);
      }
      prevWidth = width;
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = windowWidth <= 800;

  // Keyboard shortcut: Escape to close open drawers
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isMobile) {
          if (isSidebarOpen) setIsSidebarOpen(false);
          if (isRightPanelOpen) setIsRightPanelOpen(false);
        } else {
          if (isRightPanelOpen) setIsRightPanelOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSidebarOpen, isRightPanelOpen, isMobile]);

  // Initial setup check
  useEffect(() => {
    window.scrollTo(0, 0);
    if (!isConfigured) {
      setIsSettingsOpen(true);
    }
  }, []);

  // Sync state to LocalStorage
  useEffect(() => {
    setStorage('ai_tutor_llm_config', llmConfig);
    setStorage('ai_tutor_api_key', llmConfig.geminiKey || '');
  }, [llmConfig]);

  useEffect(() => {
    setStorage('ai_tutor_profile', profile);
  }, [profile]);

  useEffect(() => {
    setStorage('ai_tutor_mode_chats', chatsByMode);
  }, [chatsByMode]);

  useEffect(() => {
    setStorage('ai_tutor_knowledge_panel_by_topic', knowledgePanelsByTopic);
    setStorage('ai_tutor_knowledge_panel', knowledgePanelsByTopic[profile.active_topic] || null);
  }, [knowledgePanelsByTopic, profile.active_topic]);

  useEffect(() => {
    setStorage('ai_tutor_session_metrics', sessionMetrics);
  }, [sessionMetrics]);

  const activeMode = profile.active_mode || 'Learn';
  const currentMessages = chatsByMode[activeMode] || [];

  const handleSetMessages = (newMessagesOrUpdater) => {
    setChatsByMode(prev => {
      const current = prev[activeMode] || [];
      const updated = typeof newMessagesOrUpdater === 'function' ? newMessagesOrUpdater(current) : newMessagesOrUpdater;
      return {
        ...prev,
        [activeMode]: updated
      };
    });
  };

  const handleTopicSelect = (newTopic, optionalSubtopic) => {
    const topicData = getTopicData(newTopic);
    const subtopic = optionalSubtopic || topicData.subtopics?.[0]?.name || '';
    setProfile(prev => ({
      ...prev,
      active_topic: newTopic,
      active_subtopic: subtopic
    }));
  };

  const handleSubtopicSelect = (subtopicName) => {
    setProfile(prev => ({
      ...prev,
      active_subtopic: subtopicName
    }));
  };

  const handleSendMessage = async (text) => {
    if (!isConfigured) {
      const providerName = llmConfig.provider === 'groq' ? 'Groq' : 'Gemini';
      alert(`Please configure your ${providerName} API Key in Settings.`);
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

    const newMessages = [...currentMsgs, newMessage];
    setChatsByMode(prev => ({
      ...prev,
      [currentMode]: newMessages
    }));
    setIsTyping(true);

    try {
      const response = await callLLM(newMessages, llmConfig, profile, sessionMetrics);

      const tutorMessage = {
        id: `msg_${Date.now() + 1}`,
        sender: 'tutor',
        timestamp: new Date().toISOString(),
        content: response.text
      };

      setChatsByMode(prev => ({
        ...prev,
        [currentMode]: [...newMessages, tutorMessage]
      }));

      if (response.data) {
        if (response.data.formula_cheat_sheet || response.data.key_takeaways) {
          const currentTopic = profile.active_topic || 'Compounding Interest';
          setKnowledgePanelsByTopic(prev => ({
            ...prev,
            [currentTopic]: {
              formula_cheat_sheet: response.data.formula_cheat_sheet,
              key_takeaways: response.data.key_takeaways
            }
          }));
        }
      }

      // Automatically track Quiz and Practice question progress
      const isStartCmd = text.toLowerCase().includes('start quiz') || text.toLowerCase().includes('start the quiz');
      const isQuizAnswer = currentMode === 'Quiz' && !isStartCmd && currentMsgs.length > 0;
      const respText = (response.text || '').toLowerCase();
      const isCorrect = respText.includes('✅') || (respText.includes('correct') && !respText.includes('incorrect'));

      if (isQuizAnswer) {
        // Auto-update active topic progress in localStorage
        try {
          const studentKey = profile.student_name ? profile.student_name.toLowerCase().replace(/\s+/g, '_') : 'alex';
          const topicKey = profile.active_topic || 'Compounding Interest';
          const raw = localStorage.getItem('math_tutor_progress');
          const allProg = raw ? JSON.parse(raw) : {};
          const userMap = allProg[studentKey] || {};
          const currentVal = Number(userMap[topicKey]) || 0;
          const addVal = isCorrect ? 10 : 5;
          const newVal = Math.min(100, Math.max(0, currentVal + addVal));
          const updated = {
            ...allProg,
            [studentKey]: {
              ...userMap,
              [topicKey]: newVal
            }
          };
          localStorage.setItem('math_tutor_progress', JSON.stringify(updated));
          window.dispatchEvent(new Event('storage'));
        } catch {}
      }

      setSessionMetrics(prev => {
        const prevAttempted = prev?.questions_attempted || 0;
        const prevCorrect = prev?.questions_correct || 0;

        let newAttempted = prevAttempted;
        let newCorrect = prevCorrect;

        if (isQuizAnswer) {
          newAttempted = prevAttempted + 1;
          if (isCorrect) newCorrect = prevCorrect + 1;
        }

        if (response.data?.metrics) {
          if (response.data.metrics.questions_attempted !== undefined) {
            newAttempted = Math.max(newAttempted, Number(response.data.metrics.questions_attempted));
          }
          if (response.data.metrics.questions_correct !== undefined) {
            newCorrect = Math.max(newCorrect, Number(response.data.metrics.questions_correct));
          }
        }

        return {
          ...prev,
          questions_attempted: newAttempted,
          questions_correct: newCorrect,
          strong_areas: (response.data?.metrics?.strong_areas && response.data.metrics.strong_areas.length > 0)
            ? response.data.metrics.strong_areas
            : prev?.strong_areas,
          weak_areas: (response.data?.metrics?.weak_areas && response.data.metrics.weak_areas.length > 0)
            ? response.data.metrics.weak_areas
            : prev?.weak_areas,
          recommended_next_lesson: response.data?.metrics?.recommended_next_lesson || prev?.recommended_next_lesson
        };
      });
    } catch (error) {
      let advice = "Please try again in a few moments.";
      const msg = error.message || '';

      if (msg.includes('400') || msg.includes('401') || msg.includes('403') || msg.toLowerCase().includes('key')) {
        advice = "Please check your API key in Settings.";
      } else if (msg.includes('503') || msg.toLowerCase().includes('overloaded') || msg.toLowerCase().includes('unavailable')) {
        advice = "AI servers are temporarily overloaded (503). Automatic fallback has been configured; please retry your message in a few seconds.";
      } else if (msg.includes('429')) {
        advice = "API rate limit reached. Please wait a minute or add backup keys before sending another message.";
      }

      const errorMessage = {
        id: `msg_${Date.now() + 1}`,
        sender: 'tutor',
        timestamp: new Date().toISOString(),
        content: `**Connection Notice:** \n\n\`${error.message}\`\n\n💡 **What to do:** ${advice}`
      };
      setChatsByMode(prev => ({
        ...prev,
        [currentMode]: [...newMessages, errorMessage]
      }));
    } finally {
      setIsTyping(false);
    }
  };

  const currentKnowledgePanel = knowledgePanelsByTopic[profile.active_topic] || null;

  return (
    <div style={{ display: 'flex', flexDirection: 'row', height: '100%', width: '100%', overflow: 'hidden', alignItems: 'stretch', position: 'relative' }}>
      {/* Mobile Backdrop Overlay - only for mobile screen size <= 800px */}
      {isMobile && (isSidebarOpen || isRightPanelOpen) && (
        <div
          onClick={() => {
            setIsSidebarOpen(false);
            setIsRightPanelOpen(false);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'var(--backdrop-color)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            zIndex: 40,
            transition: 'opacity 0.25s ease'
          }}
        />
      )}

      {/* Left Sidebar - Inline collapsible (> 800px) or Mobile Slide Drawer (<= 800px) */}
      {isMobile ? (
        <div style={{
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: 0,
          zIndex: 45,
          width: 'min(310px, 88vw)',
          transform: isSidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          boxShadow: isSidebarOpen ? '8px 0 32px rgba(0, 0, 0, 0.5)' : 'none',
          height: '100%',
          pointerEvents: isSidebarOpen ? 'auto' : 'none'
        }}>
          <Sidebar
            profile={profile}
            setProfile={setProfile}
            chatsByMode={chatsByMode}
            llmConfig={llmConfig}
            sessionMetrics={sessionMetrics}
            currentUser={profile.student_name ? profile.student_name.toLowerCase().replace(/\s+/g, '_') : 'alex'}
            currentTopic={profile.active_topic || 'Compounding Interest'}
            onSelectTopic={handleTopicSelect}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenPerformance={() => setIsPerformanceOpen(true)}
            isMobile={true}
            onClose={() => setIsSidebarOpen(false)}
          />
        </div>
      ) : (
        <div style={{
          width: isSidebarOpen ? '260px' : '0px',
          minWidth: isSidebarOpen ? '260px' : '0px',
          height: '100%',
          overflow: 'hidden',
          transition: 'width 0.3s cubic-bezier(0.16, 1, 0.3, 1), min-width 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          flexShrink: 0,
          visibility: isSidebarOpen ? 'visible' : 'hidden'
        }}>
          <div style={{ width: '260px', height: '100%' }}>
            <Sidebar
              profile={profile}
              setProfile={setProfile}
              chatsByMode={chatsByMode}
              llmConfig={llmConfig}
              sessionMetrics={sessionMetrics}
              currentUser={profile.student_name ? profile.student_name.toLowerCase().replace(/\s+/g, '_') : 'alex'}
              currentTopic={profile.active_topic || 'Compounding Interest'}
              onSelectTopic={handleTopicSelect}
              onOpenSettings={() => setIsSettingsOpen(true)}
              onOpenPerformance={() => setIsPerformanceOpen(true)}
              isMobile={false}
              onClose={() => setIsSidebarOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Central Chat Area - automatically adjusts width */}
      <ChatArea
        messages={currentMessages}
        setMessages={handleSetMessages}
        profile={profile}
        setProfile={setProfile}
        onSelectTopic={handleTopicSelect}
        onSelectSubtopic={handleSubtopicSelect}
        onSendMessage={handleSendMessage}
        isTyping={isTyping}
        theme={theme}
        toggleTheme={toggleTheme}
        isMobile={isMobile}
        isSidebarOpen={isSidebarOpen}
        isRightPanelOpen={isRightPanelOpen}
        onToggleSidebar={() => {
          setIsSidebarOpen(prev => {
            const next = !prev;
            if (isMobile && next) setIsRightPanelOpen(false);
            return next;
          });
        }}
        onToggleRightPanel={() => {
          setIsRightPanelOpen(prev => {
            const next = !prev;
            if (isMobile && next) setIsSidebarOpen(false);
            return next;
          });
        }}
      />

      {/* Right Knowledge Panel - Inline collapsible (> 800px) or Mobile Slide Drawer (<= 800px) */}
      {isMobile ? (
        <div style={{
          position: 'fixed',
          top: 0,
          bottom: 0,
          right: 0,
          zIndex: 45,
          width: 'min(340px, 90vw)',
          transform: isRightPanelOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          boxShadow: isRightPanelOpen ? '-8px 0 32px rgba(0, 0, 0, 0.5)' : 'none',
          height: '100%',
          pointerEvents: isRightPanelOpen ? 'auto' : 'none'
        }}>
          <RightPanel
            knowledgePanel={currentKnowledgePanel}
            sessionMetrics={sessionMetrics}
            activeTopic={profile.active_topic}
            activeSubtopic={profile.active_subtopic}
            onSelectSubtopic={handleSubtopicSelect}
            isMobile={true}
            onClose={() => setIsRightPanelOpen(false)}
          />
        </div>
      ) : (
        <div style={{
          width: isRightPanelOpen ? '320px' : '0px',
          minWidth: isRightPanelOpen ? '320px' : '0px',
          height: '100%',
          overflow: 'hidden',
          transition: 'width 0.3s cubic-bezier(0.16, 1, 0.3, 1), min-width 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          flexShrink: 0,
          visibility: isRightPanelOpen ? 'visible' : 'hidden'
        }}>
          <div style={{ width: '320px', height: '100%' }}>
            <RightPanel
              knowledgePanel={currentKnowledgePanel}
              sessionMetrics={sessionMetrics}
              activeTopic={profile.active_topic}
              activeSubtopic={profile.active_subtopic}
              onSelectSubtopic={handleSubtopicSelect}
              isMobile={false}
              onClose={() => setIsRightPanelOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        llmConfig={llmConfig}
        setLlmConfig={setLlmConfig}
        apiKey={apiKey}
        setApiKey={setApiKey}
        profile={profile}
        setProfile={setProfile}
      />

      {/* Today's Performance Popup Modal */}
      <PerformanceModal
        isOpen={isPerformanceOpen}
        onClose={() => setIsPerformanceOpen(false)}
        sessionMetrics={sessionMetrics}
        currentUser={profile.student_name ? profile.student_name.toLowerCase().replace(/\s+/g, '_') : 'alex'}
        currentTopic={profile.active_topic || 'Compounding Interest'}
        setCurrentTopic={handleTopicSelect}
        onSelectTopic={handleTopicSelect}
      />
    </div>
  );
}

export default App;
