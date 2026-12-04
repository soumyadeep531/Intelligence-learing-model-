import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  PanelRight,
  MoreVertical,
  Settings,
  TrendingUp,
  Info,
  RotateCcw,
  BookOpen,
  LogOut
} from 'lucide-react';
import Breadcrumb from '../common/Breadcrumb';
import SegmentedControl from '../common/SegmentedControl';
import DifficultySelector from '../common/DifficultySelector';
import ThemeToggle from '../common/ThemeToggle';
import ReadAloudControl from '../common/ReadAloudControl';

const AppHeader = ({
  subjectName = 'Mathematics',
  chapterName = 'Commercial Mathematics',
  topicName = 'Compounding Interest',
  activeMode = 'Learn',
  onChangeMode,
  difficulty = 'Intermediate',
  onChangeDifficulty,
  theme = 'system',
  onCycleTheme,
  isSidebarOpen,
  onToggleSidebar,
  isRightDrawerOpen,
  onToggleRightDrawer,
  onOpenSubjectPicker,
  onOpenSettings,
  onOpenPerformance,
  onOpenAbout,
  onResetChat,
  onLogout
}) => {
  const [isOverflowOpen, setIsOverflowOpen] = useState(false);
  const overflowRef = useRef(null);

  // Close overflow menu on outside click or escape
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (overflowRef.current && !overflowRef.current.contains(e.target)) {
        setIsOverflowOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOverflowOpen(false);
    };
    document.addEventListener('pointerdown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <header className="h-14 min-h-[56px] w-full border-b border-[var(--border)] bg-[var(--panel-bg)] px-3 sm:px-5 flex items-center justify-between gap-2.5 flex-shrink-0 z-30 select-none touch-none">
      {/* Left Region: Hamburger (<1024px) & Collapsible Breadcrumb */}
      <div className="flex items-center gap-2 min-w-0 flex-shrink">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors focus-visible:outline-none flex-shrink-0"
          title={isSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          aria-label="Toggle navigation menu"
        >
          <Menu size={18} />
        </button>

        <Breadcrumb
          subjectName={subjectName}
          chapterName={chapterName}
          topicName={topicName}
          onOpenSubjectPicker={onOpenSubjectPicker}
        />
      </div>

      {/* Center: Segmented Control (Learn | Practice | Quiz) on desktop/tablet */}
      <div className="hidden md:flex items-center justify-center flex-shrink-0">
        <SegmentedControl
          activeMode={activeMode}
          onChangeMode={onChangeMode}
        />
      </div>

      {/* Right Controls: Normalized to 36px height with gap-2 */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {/* Difficulty Selector (desktop & tablet) */}
        <div className="hidden sm:block">
          <DifficultySelector
            difficulty={difficulty}
            onChangeDifficulty={onChangeDifficulty}
          />
        </div>

        {/* Reference Drawer Toggle Button */}
        <button
          onClick={onToggleRightDrawer}
          className={`h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-lg border text-[13px] font-medium transition-colors focus-visible:outline-none ${
            isRightDrawerOpen
              ? 'bg-[var(--accent-subtle)] border-[var(--accent-border)] text-[var(--accent)] font-semibold'
              : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)]'
          }`}
          title="Toggle Reference & Notes Drawer"
          aria-label="Toggle Reference & Notes Drawer"
        >
          <PanelRight size={15} />
          <span className="hidden xl:inline">Reference</span>
        </button>

        {/* Read Aloud Speaker + Language Selector */}
        <ReadAloudControl
          activeMode={activeMode}
          topicName={topicName}
        />

        {/* Theme Toggle (System / Light / Dark) */}
        <ThemeToggle
          theme={theme}
          onCycleTheme={onCycleTheme}
        />

        {/* Overflow Menu with Safe Margins */}
        <div className="relative" ref={overflowRef}>
          <button
            onClick={() => setIsOverflowOpen(prev => !prev)}
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors focus-visible:outline-none"
            title="More workspace options"
            aria-label="More options"
            aria-expanded={isOverflowOpen}
          >
            <MoreVertical size={16} />
          </button>

          {isOverflowOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl bg-[var(--panel-bg)] border border-[var(--border)] shadow-[var(--modal-shadow)] py-1.5 z-50 text-[13px] animate-fade-in">
              {/* Mobile Difficulty inside overflow */}
              <div className="sm:hidden px-3.5 py-2 border-b border-[var(--border)] flex items-center justify-between">
                <span className="text-[12px] text-[var(--muted)]">Difficulty</span>
                <DifficultySelector
                  difficulty={difficulty}
                  onChangeDifficulty={onChangeDifficulty}
                />
              </div>

              <button
                onClick={() => {
                  setIsOverflowOpen(false);
                  onOpenSubjectPicker();
                }}
                className="w-full text-left px-3.5 py-2.5 flex items-center gap-2.5 text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors"
              >
                <BookOpen size={15} className="text-[var(--accent)]" />
                <span>Switch Subject</span>
              </button>

              <button
                onClick={() => {
                  setIsOverflowOpen(false);
                  onOpenPerformance();
                }}
                className="w-full text-left px-3.5 py-2.5 flex items-center gap-2.5 text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors"
              >
                <TrendingUp size={15} className="text-[var(--success)]" />
                <span>Mastery & Performance</span>
              </button>

              <button
                onClick={() => {
                  setIsOverflowOpen(false);
                  onOpenSettings();
                }}
                className="w-full text-left px-3.5 py-2.5 flex items-center gap-2.5 text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors"
              >
                <Settings size={15} className="text-indigo-400" />
                <span>Settings (LLM Provider)</span>
              </button>

              <button
                onClick={() => {
                  setIsOverflowOpen(false);
                  onOpenAbout();
                }}
                className="w-full text-left px-3.5 py-2.5 flex items-center gap-2.5 text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors"
              >
                <Info size={15} className="text-sky-400" />
                <span>About Learnly</span>
              </button>

              <div className="my-1 border-t border-[var(--border)]" />

              <button
                onClick={() => {
                  setIsOverflowOpen(false);
                  onResetChat && onResetChat();
                }}
                className="w-full text-left px-3.5 py-2 flex items-center gap-2.5 text-[var(--danger)] hover:bg-[var(--error-subtle)] transition-colors text-[12px]"
              >
                <RotateCcw size={14} />
                <span>Reset Conversation</span>
              </button>

              {onLogout && (
                <button
                  onClick={() => {
                    setIsOverflowOpen(false);
                    onLogout();
                  }}
                  className="w-full text-left px-3.5 py-2 flex items-center gap-2.5 text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors text-[12px]"
                >
                  <LogOut size={14} />
                  <span>Logout</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
