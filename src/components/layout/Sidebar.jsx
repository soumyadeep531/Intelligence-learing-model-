import React, { useState } from 'react';
import {
  GraduationCap,
  Settings,
  TrendingUp,
  X,
  ChevronDown,
  ChevronRight,
  BookOpen
} from 'lucide-react';
import ThemeToggle from '../common/ThemeToggle';
import { ALL_SUBJECTS } from '../../data/curriculum';

const Sidebar = ({
  isOpen = true,
  onClose,
  isMobile = false,
  subjectData,
  activeTopicName,
  onSelectTopic,
  onOpenSubjectPicker,
  onOpenSettings,
  onOpenPerformance,
  allProgress = {},
  currentUser = 'alex',
  theme = 'system',
  onCycleTheme
}) => {
  const [expandedChapters, setExpandedChapters] = useState({});

  if (!isOpen) return null;

  const currentSubject = subjectData || ALL_SUBJECTS[0];
  const chapters = currentSubject.chapters || [];

  const toggleChapter = (chId) => {
    setExpandedChapters(prev => ({
      ...prev,
      [chId]: !prev[chId]
    }));
  };

  const userProgress = allProgress[currentUser] || {};
  const getTopicProgress = (tName) => {
    return Math.min(100, Math.max(0, Math.round(Number(userProgress[tName]) || 0)));
  };

  const allTopicNames = [];
  chapters.forEach(ch => (ch.topics || []).forEach(t => allTopicNames.push(t.name)));
  const subjectProgress = allTopicNames.length > 0
    ? Math.round(allTopicNames.reduce((acc, t) => acc + getTopicProgress(t), 0) / allTopicNames.length)
    : 0;

  return (
    <>
      {/* Mobile backdrop (<1024px) */}
      <div
        className="lg:hidden fixed inset-0 z-40 bg-[var(--backdrop-color)] backdrop-blur-sm animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 flex flex-col bg-[var(--panel-bg)] border-r border-[var(--border)] transition-all duration-200 ease-in-out h-full overflow-hidden ${
          'w-[280px] min-w-[280px] max-w-[280px] lg:w-[240px] lg:min-w-[240px] xl:w-[280px] xl:min-w-[280px] shadow-2xl lg:shadow-none'
        }`}
        aria-label="Navigation Sidebar"
      >
        {/* Brand Header (56px) */}
        <div className="h-14 min-h-[56px] flex items-center justify-between px-4 border-b border-[var(--border)] flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--accent)] text-white flex items-center justify-center font-bold shadow-sm flex-shrink-0">
              <GraduationCap size={18} />
            </div>
            <div>
              <div className="flex items-center gap-1.5 leading-none">
                <span className="text-[15px] font-bold tracking-tight text-[var(--text)]">
                  Learnly
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--accent-subtle)] text-[var(--accent)] uppercase tracking-wider">
                  AI
                </span>
              </div>
              <span className="text-[11px] text-[var(--muted)] mt-0.5 block leading-none">Adaptive Learning</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="lg:hidden h-8 w-8 inline-flex items-center justify-center rounded-lg text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Current Subject Selector Card (40px row) */}
        <div className="p-3 border-b border-[var(--border)] space-y-2.5 flex-shrink-0">
          <button
            onClick={onOpenSubjectPicker}
            className="w-full h-11 px-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] hover:border-[var(--accent-border)] transition-all group flex items-center justify-between gap-2"
            title="Switch subject curriculum"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold flex-shrink-0"
                style={{
                  backgroundColor: `${currentSubject.accentColor || '#4F46E5'}18`,
                  color: currentSubject.accentColor || '#4F46E5'
                }}
              >
                <BookOpen size={14} />
              </div>
              <div className="min-w-0 text-left">
                <span className="text-[12px] font-semibold text-[var(--text)] group-hover:text-[var(--accent)] truncate block">
                  {currentSubject.name}
                </span>
                <span className="text-[10px] text-[var(--muted)] truncate block leading-none">
                  {currentSubject.classLevel || 'Curriculum'}
                </span>
              </div>
            </div>
            <ChevronRight size={14} className="text-[var(--muted)] group-hover:translate-x-0.5 transition-transform flex-shrink-0" />
          </button>

          {/* Subject Mastery Bar */}
          <div
            onClick={onOpenPerformance}
            className="px-1 flex items-center justify-between text-[11px] text-[var(--muted)] cursor-pointer hover:text-[var(--text)] transition-colors"
            title="View mastery breakdown"
          >
            <span className="flex items-center gap-1 font-medium">
              <TrendingUp size={12} className="text-[var(--accent)]" />
              Course Mastery
            </span>
            <span className="font-semibold text-[var(--text)] tabular-nums">
              {subjectProgress}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[var(--surface)] border border-[var(--border)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${subjectProgress}%` }}
            />
          </div>
        </div>

        {/* Curriculum Topic Tree (Strict 40px Row Height with Right-Aligned Tabular Percentages) */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin">
          <div className="text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider px-2">
            Curriculum Topics
          </div>

          <div className="space-y-1">
            {chapters.map((chapter) => {
              const isExpanded = expandedChapters[chapter.id] !== false;
              return (
                <div key={chapter.id} className="space-y-0.5">
                  {/* Chapter Header */}
                  <button
                    onClick={() => toggleChapter(chapter.id)}
                    className="w-full h-8 text-left px-2 rounded-md text-[12px] font-semibold text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface)] transition-colors flex items-center justify-between"
                  >
                    <span className="truncate pr-1">{chapter.name}</span>
                    {isExpanded ? <ChevronDown size={13} className="flex-shrink-0" /> : <ChevronRight size={13} className="flex-shrink-0" />}
                  </button>

                  {/* Chapter Topics */}
                  {isExpanded && (
                    <div className="space-y-1 pl-2 border-l border-[var(--border)] ml-2">
                      {(chapter.topics || []).map((topic) => {
                        const isSelected = activeTopicName === topic.name;
                        const pct = getTopicProgress(topic.name);
                        return (
                          <button
                            key={topic.id}
                            onClick={() => {
                              onSelectTopic && onSelectTopic(topic.name);
                              if (isMobile) onClose && onClose();
                            }}
                            className={`w-full h-10 text-left px-2.5 rounded-lg text-[13px] font-medium transition-all flex items-center justify-between gap-2.5 group ${
                              isSelected
                                ? 'bg-[var(--accent-subtle)] text-[var(--accent)] font-semibold'
                                : 'text-[var(--text)] hover:bg-[var(--surface-hover)]'
                            }`}
                            title={topic.name}
                          >
                            <span className="truncate flex-1 min-w-0">{topic.name}</span>
                            <span
                              className={`text-[11px] font-mono tabular-nums text-right w-10 px-1.5 py-0.5 rounded flex-shrink-0 ${
                                pct >= 80
                                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-semibold'
                                  : pct > 0
                                  ? 'bg-indigo-500/10 text-indigo-500 font-semibold'
                                  : 'text-[var(--muted)] opacity-60'
                              }`}
                            >
                              {pct}%
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Pinned Bottom Profile & Theme / Settings Footer */}
        <div className="p-3 border-t border-[var(--border)] bg-[var(--surface)] flex items-center justify-between gap-2 flex-shrink-0 safe-pb">
          <div
            onClick={onOpenPerformance}
            className="flex items-center gap-2 cursor-pointer p-1 rounded-md hover:bg-[var(--surface-hover)] transition-colors flex-1 min-w-0"
            title="View student profile & analytics"
          >
            <div className="w-7 h-7 rounded-full bg-[var(--accent-subtle)] border border-[var(--accent-border)] text-[var(--accent)] flex items-center justify-center font-bold text-xs flex-shrink-0">
              A
            </div>
            <div className="min-w-0">
              <span className="text-[12px] font-semibold text-[var(--text)] truncate block leading-none">
                {currentUser === 'alex' ? 'Alex Learner' : currentUser}
              </span>
              <span className="text-[10px] text-[var(--muted)] truncate block mt-0.5 leading-none">
                {currentSubject.classLevel || 'Class 8'}
              </span>
            </div>
          </div>

          {/* Sidebar Theme Toggle (especially useful on mobile) */}
          {onCycleTheme && (
            <ThemeToggle
              theme={theme}
              onCycleTheme={onCycleTheme}
              className="lg:hidden"
            />
          )}

          <button
            onClick={onOpenSettings}
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors focus-visible:outline-none"
            title="Configure settings"
            aria-label="Settings"
          >
            <Settings size={16} />
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
