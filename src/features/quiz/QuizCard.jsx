import React, { useState } from 'react';
import { Check, X, ArrowRight, HelpCircle, CheckCircle2, AlertCircle } from 'lucide-react';
import FormattedMessage from '../../components/common/FormattedMessage';

const QuizCard = ({
  questionData,
  currentIndex = 0,
  totalQuestions = 10,
  onAnswerSelected
}) => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  if (!questionData) return null;

  const options = questionData.options || ['Option A', 'Option B', 'Option C', 'Option D'];
  const correctAnswer = questionData.correctAnswer;

  const handleSelectOption = (opt) => {
    if (hasSubmitted) return;
    setSelectedOption(opt);
    setHasSubmitted(true);
  };

  const isOptionCorrect = (opt) => {
    if (!correctAnswer) return false;
    const cleanOpt = String(opt).toLowerCase().trim();
    const cleanCorrect = String(correctAnswer).toLowerCase().trim();
    return cleanOpt === cleanCorrect || cleanCorrect.includes(cleanOpt) || cleanOpt.includes(cleanCorrect);
  };

  const handleNext = () => {
    const isCorrect = isOptionCorrect(selectedOption);
    onAnswerSelected({
      question: questionData.question,
      selectedAnswer: selectedOption,
      correctAnswer: correctAnswer,
      isCorrect: isCorrect,
      explanation: questionData.explanation
    });

    setSelectedOption(null);
    setHasSubmitted(false);
  };

  return (
    <div className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-6 sm:p-8 shadow-sm space-y-6 animate-fade-in">
      {/* Question Counter & Step Indicator */}
      <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)] font-medium">
        <span className="uppercase tracking-wider font-semibold text-[var(--accent)]">
          Question {currentIndex + 1} of {totalQuestions}
        </span>
        <span>Select one option</span>
      </div>

      {/* Question Prompt */}
      <div className="text-[17px] sm:text-[19px] font-semibold text-[var(--text-main)] leading-relaxed">
        <FormattedMessage content={questionData.question} />
      </div>

      {/* Large Accessible Answer Options */}
      <div className="space-y-3 pt-2">
        {options.map((opt, idx) => {
          const isSelected = selectedOption === opt;
          const isCorrect = isOptionCorrect(opt);

          let optionStyle =
            'border-[var(--panel-border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] hover:border-[var(--accent-border)] text-[var(--text-main)]';

          if (hasSubmitted) {
            if (isCorrect) {
              optionStyle = 'border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 font-semibold ring-1 ring-emerald-500';
            } else if (isSelected && !isCorrect) {
              optionStyle = 'border-red-500 bg-red-500/10 text-red-800 dark:text-red-300 font-semibold ring-1 ring-red-500';
            } else {
              optionStyle = 'border-[var(--panel-border)] bg-[var(--surface)] opacity-50 text-[var(--text-muted)]';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={hasSubmitted}
              onClick={() => handleSelectOption(opt)}
              className={`w-full text-left p-4 sm:p-4.5 rounded-xl border transition-all flex items-center justify-between gap-3 text-[14px] sm:text-[15px] ${optionStyle} ${
                hasSubmitted ? 'cursor-default' : 'cursor-pointer'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-[12px] font-bold border flex-shrink-0 ${
                    hasSubmitted && isCorrect
                      ? 'border-emerald-500 bg-emerald-500 text-white'
                      : hasSubmitted && isSelected && !isCorrect
                      ? 'border-red-500 bg-red-500 text-white'
                      : isSelected
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                      : 'border-[var(--panel-border)] bg-[var(--card-bg)] text-[var(--text-muted)]'
                  }`}
                >
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="truncate">{opt}</span>
              </div>

              {hasSubmitted && isCorrect && (
                <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              )}
              {hasSubmitted && isSelected && !isCorrect && (
                <AlertCircle size={18} className="text-red-600 dark:text-red-400 flex-shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Immediate Green/Red Feedback & Explanation */}
      {hasSubmitted && (
        <div className="pt-4 border-t border-[var(--panel-border)] space-y-4 animate-fade-in">
          <div
            className={`p-3.5 rounded-xl border flex items-start gap-2.5 ${
              isOptionCorrect(selectedOption)
                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-800 dark:text-emerald-300'
                : 'bg-red-500/10 border-red-500/25 text-red-800 dark:text-red-300'
            }`}
          >
            {isOptionCorrect(selectedOption) ? (
              <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle size={18} className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            )}
            <div className="text-[13px] leading-relaxed">
              <span className="font-bold block">
                {isOptionCorrect(selectedOption) ? 'Correct!' : 'Incorrect.'}
              </span>
              {questionData.explanation && (
                <span className="text-[var(--text-main)] mt-0.5 block">
                  {questionData.explanation}
                </span>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleNext}
              className="btn btn-primary px-5 py-2.5 text-[13px] font-semibold flex items-center gap-2"
            >
              <span>{currentIndex + 1 >= totalQuestions ? 'Complete Quiz' : 'Next Question'}</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizCard;
