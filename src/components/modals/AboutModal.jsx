import React from 'react';
import { X } from 'lucide-react';

const AboutModal = ({ isOpen = false, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--backdrop-color)] backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[var(--panel-bg)] border border-[var(--panel-border)] rounded-2xl flex flex-col shadow-[var(--modal-shadow)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--panel-border)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--accent-subtle)] text-[var(--accent)] flex items-center justify-center font-bold">
              ✨
            </div>
            <div>
              <h2 className="text-[16px] font-semibold text-[var(--text-main)]">
                About Learnly Platform
              </h2>
              <p className="text-[12px] text-[var(--text-muted)]">
                Multi-Subject Adaptive Learning Platform
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--surface-hover)] transition-colors"
            aria-label="Close about modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 text-[13px] text-[var(--text-main)] leading-relaxed overflow-y-auto max-h-[70vh] scrollbar-thin">
          <p>
            <strong>Learnly</strong> is an AI-powered learning workspace designed with a Linear/Notion minimalist aesthetic. It transforms passive textbook reading into active Socratic dialogues, guided practice, and adaptive quizzes.
          </p>

          <div className="grid grid-cols-3 gap-2.5 my-3">
            <div className="p-3 rounded-xl border border-[var(--panel-border)] bg-[var(--surface)] text-center space-y-1">
              <span className="text-[18px]">🧠</span>
              <div className="text-[12px] font-semibold text-[var(--text-main)]">Learn Mode</div>
              <div className="text-[11px] text-[var(--text-muted)]">Socratic dialogues</div>
            </div>
            <div className="p-3 rounded-xl border border-[var(--panel-border)] bg-[var(--surface)] text-center space-y-1">
              <span className="text-[18px]">🎯</span>
              <div className="text-[12px] font-semibold text-[var(--text-main)]">Practice Mode</div>
              <div className="text-[11px] text-[var(--text-muted)]">Hints & breakdown</div>
            </div>
            <div className="p-3 rounded-xl border border-[var(--panel-border)] bg-[var(--surface)] text-center space-y-1">
              <span className="text-[18px]">🏆</span>
              <div className="text-[12px] font-semibold text-[var(--text-main)]">Quiz Mode</div>
              <div className="text-[11px] text-[var(--text-muted)]">1-screen evaluation</div>
            </div>
          </div>

          <div className="space-y-2 p-3.5 rounded-xl border border-[var(--panel-border)] bg-[var(--surface)]">
            <h3 className="font-semibold text-[12px] uppercase text-[var(--text-muted)] tracking-wider">
              Core Capabilities
            </h3>
            <ul className="space-y-1 text-[12px] text-[var(--text-muted)] list-disc pl-4">
              <li>11 Data-driven subjects with KaTeX math, code highlighting & timelines.</li>
              <li>Dual LLM Support: Groq (ultra-fast LPU inference) & Google Gemini.</li>
              <li>Local-first progress persistence and personalized notes per topic.</li>
              <li>Minimal workspace: no visual clutter, Inter typography, 8px layout grid.</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[var(--panel-border)] bg-[var(--surface)] flex justify-end">
          <button
            onClick={onClose}
            className="btn btn-primary text-[12px]"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};

export default AboutModal;
