import React from 'react';
import { Award, RotateCcw, ArrowRight, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import ProgressRing from '../../components/common/ProgressRing';

const QuizResults = ({
  score = 0,
  total = 5,
  topicName = 'Topic',
  answers = [],
  onRetakeQuiz,
  onSwitchToLearn
}) => {
  const percentage = Math.round((score / Math.max(1, total)) * 100);

  const getBadge = (pct) => {
    if (pct >= 80) return { title: 'Mastery Achieved! 🏆', desc: 'Outstanding command of this subject material.', color: 'var(--success)' };
    if (pct >= 60) return { title: 'Solid Progress! 🚀', desc: 'Good grasp with a few minor review areas.', color: 'var(--accent)' };
    return { title: 'Review Needed 🌱', desc: 'Revisit the Socratic Learn mode for step-by-step guidance.', color: '#D97706' };
  };

  const badge = getBadge(percentage);

  return (
    <div className="max-w-xl mx-auto space-y-6 animate-fade-in py-4">
      {/* Summary Card */}
      <div className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-6 sm:p-8 text-center space-y-4 shadow-sm">
        <div className="flex justify-center">
          <ProgressRing
            progress={percentage}
            size={90}
            strokeWidth={8}
            showText={true}
            color={badge.color}
          />
        </div>

        <div>
          <h2 className="text-[20px] font-bold text-[var(--text-main)]">
            {badge.title}
          </h2>
          <p className="text-[13px] text-[var(--text-muted)] mt-1">
            You scored <strong className="text-[var(--text-main)]">{score}</strong> out of <strong className="text-[var(--text-main)]">{total}</strong> ({percentage}%) on <strong>{topicName}</strong>.
          </p>
          <p className="text-[12px] text-[var(--text-muted)] mt-0.5">
            {badge.desc}
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={onRetakeQuiz}
            className="btn btn-secondary text-[13px] flex items-center gap-1.5 px-4 py-2"
          >
            <RotateCcw size={14} />
            <span>Retake Quiz</span>
          </button>
          <button
            onClick={onSwitchToLearn}
            className="btn btn-primary text-[13px] flex items-center gap-1.5 px-4 py-2"
          >
            <span>Learn Mode</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Answer Review Accordion */}
      {answers.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-[12px] font-semibold text-[var(--text-muted)] uppercase tracking-wider px-1">
            Question Review Breakdown
          </h3>
          <div className="space-y-2">
            {answers.map((ans, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-[var(--panel-border)] bg-[var(--surface)] space-y-2 text-[13px]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="font-medium text-[var(--text-main)] leading-snug">
                    {idx + 1}. {ans.question}
                  </span>
                  {ans.isCorrect ? (
                    <span className="text-[11px] font-bold text-[var(--success)] flex items-center gap-1 flex-shrink-0">
                      <CheckCircle2 size={14} /> Correct
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-[var(--error)] flex items-center gap-1 flex-shrink-0">
                      <AlertCircle size={14} /> Incorrect
                    </span>
                  )}
                </div>

                {!ans.isCorrect && (
                  <div className="text-[12px] text-[var(--text-muted)] pt-1 border-t border-[var(--panel-border)]">
                    <span>Your answer: <strong className="text-[var(--error)]">{ans.selectedAnswer || 'None'}</strong></span>
                    <span className="mx-2">•</span>
                    <span>Correct: <strong className="text-[var(--success)]">{ans.correctAnswer}</strong></span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizResults;
