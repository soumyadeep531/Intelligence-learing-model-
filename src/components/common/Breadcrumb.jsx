import React from 'react';
import { ChevronRight, BookOpen, Layers, Bookmark } from 'lucide-react';

const Breadcrumb = ({
  subjectName = 'Mathematics',
  chapterName = 'Commercial Mathematics',
  topicName = 'Compounding Interest',
  onOpenSubjectPicker
}) => {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] text-[var(--muted)] min-w-0">
      {/* Subject - Hidden on tiny mobile screens */}
      <button
        onClick={onOpenSubjectPicker}
        className="hidden sm:inline-flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-[var(--surface-hover)] hover:text-[var(--text)] transition-colors font-medium text-[var(--text)] truncate max-w-[110px] md:max-w-[160px] focus-visible:outline-none flex-shrink-0"
        title={`Change subject: ${subjectName}`}
      >
        <BookOpen size={14} className="text-[var(--accent)] flex-shrink-0" />
        <span className="truncate">{subjectName}</span>
      </button>

      <ChevronRight size={13} className="text-[var(--text-subtle)] flex-shrink-0 hidden sm:inline" />

      {/* Chapter - Hidden on tablets and mobile */}
      <span
        className="hidden lg:inline-flex items-center gap-1 text-[var(--muted)] truncate max-w-[140px]"
        title={chapterName}
      >
        <Layers size={13} className="text-[var(--text-subtle)] flex-shrink-0" />
        <span className="truncate">{chapterName}</span>
      </span>

      <ChevronRight size={13} className="text-[var(--text-subtle)] flex-shrink-0 hidden lg:inline" />

      {/* Current Topic - Always visible */}
      <span
        className="inline-flex items-center gap-1.5 font-semibold text-[var(--text)] px-2 py-1 rounded-md bg-[var(--surface)] border border-[var(--border)] truncate max-w-[150px] sm:max-w-[200px] md:max-w-[240px]"
        title={topicName}
      >
        <Bookmark size={13} className="text-[var(--accent)] flex-shrink-0" />
        <span className="truncate">{topicName}</span>
      </span>
    </nav>
  );
};

export default Breadcrumb;
