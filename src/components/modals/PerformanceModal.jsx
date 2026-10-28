import React from 'react';
import {
  X,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Sparkles
} from 'lucide-react';

const PerformanceModal = ({
  isOpen = false,
  onClose,
  sessionMetrics = {},
  subjectData,
  allProgress = {},
  currentUser = 'alex',
  onSelectTopic
}) => {
  if (!isOpen) return null;

  const attempted = sessionMetrics.questions_attempted || 0;
  const correct = sessionMetrics.questions_correct || 0;
  const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

  const strongAreas =
    sessionMetrics.strong_areas && sessionMetrics.strong_areas.length > 0
      ? sessionMetrics.strong_areas
      : ['Basic definitions and notation', 'Fundamental problem setups'];

  const weakAreas =
    sessionMetrics.weak_areas && sessionMetrics.weak_areas.length > 0
      ? sessionMetrics.weak_areas
      : ['Multi-step word problems', 'Complex conversions'];

  const recommendedLesson =
    sessionMetrics.recommended_next_lesson || 'Continue with active practice problems';

  const userMap = allProgress[currentUser] || {};
  const chapters = subjectData?.chapters || [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--backdrop-color)] backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[88vh] bg-[var(--panel-bg)] border border-[var(--panel-border)] rounded-2xl flex flex-col shadow-[var(--modal-shadow)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--panel-border)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--accent-subtle)] text-[var(--accent)] flex items-center justify-center font-bold">
              <TrendingUp size={18} />
            </div>
            <div>
              <h2 className="text-[16px] font-semibold text-[var(--text-main)]">
                Learner Mastery Insights
              </h2>
              <p className="text-[12px] text-[var(--text-muted)]">
                Performance analytics for {subjectData?.name || 'Active Subject'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--surface-hover)] transition-colors"
            aria-label="Close performance modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 scrollbar-thin">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl border border-[var(--panel-border)] bg-[var(--surface)] text-center">
              <span className="text-[11px] font-medium text-[var(--text-muted)] block uppercase">
                Questions Attempted
              </span>
              <span className="text-[22px] font-bold text-[var(--text-main)] mt-1 block">
                {attempted}
              </span>
            </div>

            <div className="p-3.5 rounded-xl border border-[var(--panel-border)] bg-[var(--surface)] text-center">
              <span className="text-[11px] font-medium text-[var(--text-muted)] block uppercase">
                Correct Answers
              </span>
              <span className="text-[22px] font-bold text-[var(--success)] mt-1 block">
                {correct}
              </span>
            </div>

            <div className="p-3.5 rounded-xl border border-[var(--panel-border)] bg-[var(--surface)] text-center">
              <span className="text-[11px] font-medium text-[var(--text-muted)] block uppercase">
                Session Accuracy
              </span>
              <span className="text-[22px] font-bold text-[var(--accent)] mt-1 block">
                {accuracy}%
              </span>
            </div>
          </div>

          {/* Recommended Next Lesson Card */}
          <div className="p-4 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-subtle)] flex items-start gap-3">
            <Sparkles size={18} className="text-[var(--accent)] flex-shrink-0 mt-0.5" />
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)] block">
                AI Recommended Next Step
              </span>
              <p className="text-[13px] font-medium text-[var(--text-main)] mt-0.5">
                {recommendedLesson}
              </p>
            </div>
          </div>

          {/* Strengths & Growth Areas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-xl border border-[var(--panel-border)] bg-[var(--surface)] space-y-2">
              <span className="text-[12px] font-semibold text-[var(--success)] flex items-center gap-1.5 uppercase tracking-wider">
                <CheckCircle2 size={14} /> Demonstrated Strengths
              </span>
              <ul className="space-y-1.5 text-[12px] text-[var(--text-main)]">
                {strongAreas.map((area, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-[var(--success)] font-bold">•</span>
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl border border-[var(--panel-border)] bg-[var(--surface)] space-y-2">
              <span className="text-[12px] font-semibold text-amber-500 flex items-center gap-1.5 uppercase tracking-wider">
                <AlertCircle size={14} /> Focus Areas
              </span>
              <ul className="space-y-1.5 text-[12px] text-[var(--text-main)]">
                {weakAreas.map((area, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-amber-500 font-bold">•</span>
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Curriculum Mastery Breakdown */}
          <div className="space-y-2">
            <span className="text-[12px] font-semibold text-[var(--text-muted)] uppercase tracking-wider block">
              Topic Mastery Levels ({subjectData?.name})
            </span>
            <div className="space-y-1.5 max-h-52 overflow-y-auto scrollbar-thin">
              {chapters.map(ch =>
                (ch.topics || []).map(topic => {
                  const pct = Math.min(100, Math.max(0, Math.round(Number(userMap[topic.name]) || 0)));
                  return (
                    <div
                      key={topic.id}
                      onClick={() => {
                        onSelectTopic && onSelectTopic(topic.name);
                        onClose();
                      }}
                      className="p-2.5 rounded-lg border border-[var(--panel-border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] flex items-center justify-between gap-3 cursor-pointer transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="text-[13px] font-medium text-[var(--text-main)] truncate block">
                          {topic.name}
                        </span>
                        <span className="text-[11px] text-[var(--text-muted)] truncate block">
                          {ch.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <div className="w-20 h-2 rounded-full bg-[var(--panel-border)] overflow-hidden hidden sm:block">
                          <div
                            className="h-full bg-[var(--accent)] rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-mono font-semibold text-[var(--text-main)] w-9 text-right">
                          {pct}%
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[var(--panel-border)] bg-[var(--surface)] flex justify-end">
          <button
            onClick={onClose}
            className="btn btn-secondary text-[12px]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default PerformanceModal;
