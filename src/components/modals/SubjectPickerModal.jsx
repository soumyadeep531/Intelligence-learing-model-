import React, { useState } from 'react';
import {
  X,
  Search,
  Sigma,
  Zap,
  FlaskConical,
  Dna,
  Code2,
  BookMarked,
  Landmark,
  Globe2,
  TrendingUp,
  Calculator,
  Award,
  ChevronRight,
  BookOpen
} from 'lucide-react';
import { ALL_SUBJECTS } from '../../data/curriculum';

// Icon map for dynamic subject icons
const ICON_MAP = {
  Sigma,
  Zap,
  FlaskConical,
  Dna,
  Code2,
  BookMarked,
  Landmark,
  Globe2,
  TrendingUp,
  Calculator,
  Award,
  BookOpen
};

const SubjectPickerModal = ({
  isOpen,
  onClose,
  activeSubjectId = 'mathematics',
  onSelectSubject
}) => {
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  const filteredSubjects = ALL_SUBJECTS.filter(s => {
    const q = search.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      (s.chapters || []).some(ch =>
        ch.name.toLowerCase().includes(q) ||
        (ch.topics || []).some(t => t.name.toLowerCase().includes(q))
      )
    );
  });

  const handlePick = (subject) => {
    if (onSelectSubject) {
      onSelectSubject(subject.id);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--backdrop-color)] backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] bg-[var(--panel-bg)] border border-[var(--panel-border)] rounded-2xl flex flex-col shadow-[var(--modal-shadow)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--panel-border)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--accent-subtle)] text-[var(--accent)] flex items-center justify-center font-bold text-sm">
              📚
            </div>
            <div>
              <h2 className="text-[17px] font-semibold text-[var(--text-main)]">
                Explore Curriculum Subjects
              </h2>
              <p className="text-[12px] text-[var(--text-muted)]">
                Select any subject to begin learning with Socratic guidance, practice, or quizzes.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--surface-hover)] transition-colors"
            aria-label="Close subject picker"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search Bar */}
        <div className="px-6 py-3 border-b border-[var(--panel-border)] bg-[var(--surface)]">
          <div className="relative flex items-center">
            <Search size={15} className="absolute left-3 text-[var(--text-muted)] pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search subjects, chapters, or topics (e.g. Physics, Kinematics, Python, Algebra)..."
              className="w-full bg-[var(--card-bg)] border border-[var(--panel-border)] rounded-xl pl-9 pr-4 py-2 text-[13px] text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
              autoFocus
            />
          </div>
        </div>

        {/* Subject Grid */}
        <div className="p-6 overflow-y-auto scrollbar-thin flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredSubjects.map((sub) => {
              const IconComp = ICON_MAP[sub.icon] || BookOpen;
              const isSelected = activeSubjectId === sub.id;
              const totalTopics = (sub.chapters || []).reduce(
                (acc, ch) => acc + (ch.topics || []).length,
                0
              );

              return (
                <div
                  key={sub.id}
                  onClick={() => handlePick(sub)}
                  className={`group relative p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[var(--accent-subtle)] border-[var(--accent)] ring-1 ring-[var(--accent)]'
                      : 'bg-[var(--card-bg)] border-[var(--panel-border)] hover:border-[var(--accent-border)] hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2.5">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{
                          backgroundColor: `${sub.accentColor || '#4F46E5'}15`,
                          color: sub.accentColor || '#4F46E5'
                        }}
                      >
                        <IconComp size={18} />
                      </div>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--surface)] text-[var(--text-muted)] border border-[var(--panel-border)]">
                        {sub.classLevel || 'Standard'}
                      </span>
                    </div>

                    <h3 className="text-[14px] font-semibold text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors">
                      {sub.name}
                    </h3>

                    <p className="text-[12px] text-[var(--text-muted)] line-clamp-2 mt-1 leading-relaxed">
                      {sub.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-[var(--panel-border)] text-[11px] text-[var(--text-muted)]">
                    <span>
                      {sub.chapters?.length || 0} {(sub.chapters?.length === 1) ? 'chapter' : 'chapters'} • {totalTopics} topics
                    </span>
                    <span className="flex items-center gap-0.5 text-[var(--accent)] font-medium group-hover:translate-x-0.5 transition-transform">
                      {isSelected ? 'Active' : 'Select'} <ChevronRight size={12} />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredSubjects.length === 0 && (
            <div className="py-12 text-center text-[var(--text-muted)]">
              <p className="text-[14px]">No subjects found matching "{search}".</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubjectPickerModal;
