import React from 'react';
import { CheckCircle2, AlertCircle, ArrowRight, Lightbulb } from 'lucide-react';
import FormattedMessage from '../../components/common/FormattedMessage';

const PracticeFeedback = ({
  isCorrect,
  correctAnswer,
  explanation,
  onNextProblem
}) => {
  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 mt-4 space-y-3.5 animate-fade-in ${
        isCorrect
          ? 'bg-emerald-500/10 border-emerald-500/25'
          : 'bg-red-500/10 border-red-500/25'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {isCorrect ? (
            <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400" />
          ) : (
            <AlertCircle size={18} className="text-red-600 dark:text-red-400" />
          )}
          <span
            className={`text-[14px] font-bold ${
              isCorrect
                ? 'text-emerald-700 dark:text-emerald-300'
                : 'text-red-700 dark:text-red-300'
            }`}
          >
            {isCorrect ? 'Correct! Great job.' : 'Not quite right.'}
          </span>
        </div>

        {!isCorrect && correctAnswer && (
          <span className="text-[12px] font-medium text-[var(--text-muted)]">
            Correct Answer: <strong className="text-[var(--text-main)] font-semibold">{correctAnswer}</strong>
          </span>
        )}
      </div>

      {explanation && (
        <div className="text-[13px] text-[var(--text-main)] leading-relaxed border-t border-[var(--panel-border)] pt-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1.5">
            <Lightbulb size={12} className="text-amber-500" />
            Step-by-Step Explanation
          </div>
          <FormattedMessage content={explanation} />
        </div>
      )}

      <div className="flex justify-end pt-2">
        <button
          onClick={onNextProblem}
          className="btn btn-primary text-[13px] flex items-center gap-1.5 py-2 px-4 shadow-sm"
        >
          <span>Next Practice Problem</span>
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
};

export default PracticeFeedback;
