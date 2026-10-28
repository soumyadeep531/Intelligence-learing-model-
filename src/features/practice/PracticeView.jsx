import React, { useState, useEffect } from 'react';
import {
  Target,
  Sparkles,
  HelpCircle,
  Lightbulb,
  CheckCircle2,
  RefreshCw,
  ArrowRight,
  BookOpen
} from 'lucide-react';
import FormattedMessage from '../../components/common/FormattedMessage';
import PracticeFeedback from './PracticeFeedback';

const PracticeView = ({
  topicData,
  subjectData,
  difficulty = 'Intermediate',
  onUpdateMastery,
  onGenerateAiProblem,
  isGeneratingAi = false
}) => {
  // Built-in curated problems for this topic
  const practiceProblems = topicData?.practiceProblems || [];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState('');
  const [shortAnswerInput, setShortAnswerInput] = useState('');
  const [revealedHints, setRevealedHints] = useState(0);
  const [submissionState, setSubmissionState] = useState(null); // { isCorrect, explanation, correctAnswer }
  const [score, setScore] = useState({ attempted: 0, correct: 0 });

  // Reset when topic changes
  useEffect(() => {
    setCurrentIndex(0);
    setSelectedOption('');
    setShortAnswerInput('');
    setRevealedHints(0);
    setSubmissionState(null);
  }, [topicData?.id]);

  const currentProblem = practiceProblems[currentIndex] || {
    id: 'default-practice',
    type: 'mcq',
    question: `Practice foundational principles on ${topicData?.name || 'this topic'}. What is the primary concept?`,
    options: ['Core Concept A', 'Alternative Concept B', 'Application C', 'Theoretical Concept D'],
    correctAnswer: 'Core Concept A',
    explanation: 'Review the topic reference sheet to understand the fundamental laws and equations.',
    hints: ['Focus on the primary definitions introduced in the overview.']
  };

  const isMcq = currentProblem.type === 'mcq' || (!currentProblem.type && currentProblem.options?.length > 0);
  const isTrueFalse = currentProblem.type === 'true-false';
  const isShortAnswer = currentProblem.type === 'short-answer';

  const options = isTrueFalse
    ? ['True', 'False']
    : (currentProblem.options || ['Option A', 'Option B', 'Option C', 'Option D']);

  // Handle Hint reveal
  const handleRevealHint = () => {
    const maxHints = currentProblem.hints?.length || 0;
    if (revealedHints < maxHints) {
      setRevealedHints(prev => prev + 1);
    }
  };

  // Submit Answer
  const handleSubmit = () => {
    if (submissionState) return;

    let studentAnswer = '';
    if (isMcq || isTrueFalse) {
      if (!selectedOption) return;
      studentAnswer = selectedOption.trim();
    } else {
      if (!shortAnswerInput.trim()) return;
      studentAnswer = shortAnswerInput.trim();
    }

    const cleanCorrect = String(currentProblem.correctAnswer || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const cleanStudent = String(studentAnswer).toLowerCase().replace(/[^a-z0-9]/g, '');
    const isCorrect = cleanStudent === cleanCorrect || cleanStudent.includes(cleanCorrect) || cleanCorrect.includes(cleanStudent);

    setSubmissionState({
      isCorrect,
      correctAnswer: currentProblem.correctAnswer,
      explanation: currentProblem.explanation
    });

    setScore(prev => ({
      attempted: prev.attempted + 1,
      correct: isCorrect ? prev.correct + 1 : prev.correct
    }));

    // Update topic mastery
    if (onUpdateMastery) {
      onUpdateMastery(isCorrect ? 15 : 5, true);
    }
  };

  // Next Problem handler
  const handleNextProblem = () => {
    setSelectedOption('');
    setShortAnswerInput('');
    setRevealedHints(0);
    setSubmissionState(null);

    if (currentIndex < practiceProblems.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      // Loop or request AI problem
      setCurrentIndex(0);
    }
  };

  return (
    <div
      className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 scrollbar-thin bg-[var(--bg)] overscroll-contain"
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      <div className="max-w-3xl mx-auto space-y-6 pb-8">
        {/* Top Header Card */}
        <div className="flex items-center justify-between p-4 rounded-xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--accent-subtle)] text-[var(--accent)] flex items-center justify-center font-bold">
              <Target size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-semibold text-[var(--text-main)]">
                  Practice Workspace
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--accent-subtle)] text-[var(--accent)]">
                  {difficulty}
                </span>
              </div>
              <span className="text-[12px] text-[var(--text-muted)]">
                Problem {currentIndex + 1} of {Math.max(1, practiceProblems.length)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[12px] font-medium text-[var(--text-muted)]">
            <span>Score:</span>
            <span className="font-semibold text-[var(--success)]">{score.correct}</span>
            <span>/</span>
            <span>{score.attempted}</span>
          </div>
        </div>

        {/* Problem Card */}
        <div className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] uppercase tracking-wider font-semibold">
            <span>
              {isTrueFalse ? 'True / False Question' : isShortAnswer ? 'Short Answer' : 'Multiple Choice'}
            </span>
            <span>{topicData?.name}</span>
          </div>

          {/* Question Text */}
          <div className="text-[16px] font-medium text-[var(--text-main)] leading-relaxed">
            <FormattedMessage content={currentProblem.question} />
          </div>

          {/* MCQ Options */}
          {(isMcq || isTrueFalse) && (
            <div className="space-y-2.5 pt-2">
              {options.map((opt, idx) => {
                const isSelected = selectedOption === opt;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={Boolean(submissionState)}
                    onClick={() => setSelectedOption(opt)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center gap-3 ${
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--accent-subtle)] text-[var(--accent)] font-semibold ring-1 ring-[var(--accent)]'
                        : 'border-[var(--panel-border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-[var(--text-main)]'
                    } ${submissionState ? 'cursor-default' : 'cursor-pointer'}`}
                  >
                    <span
                      className={`w-6 h-6 rounded-md flex items-center justify-center text-[11px] font-bold border ${
                        isSelected
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                          : 'border-[var(--panel-border)] bg-[var(--card-bg)] text-[var(--text-muted)]'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1 text-[14px]">{opt}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Short Answer Input */}
          {isShortAnswer && (
            <div className="space-y-2 pt-2">
              <label className="text-[12px] font-medium text-[var(--text-muted)] block">
                Type your answer or working:
              </label>
              <input
                type="text"
                value={shortAnswerInput}
                disabled={Boolean(submissionState)}
                onChange={(e) => setShortAnswerInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSubmit();
                }}
                placeholder="Enter final value (e.g. ₹1,025, 45 m, O(log n))..."
                className="input-text text-[14px]"
              />
            </div>
          )}

          {/* Socratic Hints Accordion */}
          {currentProblem.hints && currentProblem.hints.length > 0 && (
            <div className="pt-2 border-t border-[var(--panel-border)]">
              {revealedHints === 0 ? (
                <button
                  type="button"
                  onClick={handleRevealHint}
                  className="text-[12px] font-medium text-[var(--accent)] hover:underline flex items-center gap-1.5 py-1"
                >
                  <Lightbulb size={13} className="text-amber-500" />
                  <span>Need a hint? (Reveal Socratic hint)</span>
                </button>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span className="font-semibold flex items-center gap-1 text-amber-500">
                      <Lightbulb size={12} />
                      Hint {revealedHints} of {currentProblem.hints.length}
                    </span>
                    {revealedHints < currentProblem.hints.length && (
                      <button
                        onClick={handleRevealHint}
                        className="text-[var(--accent)] hover:underline font-medium"
                      >
                        Show next hint
                      </button>
                    )}
                  </div>
                  <div className="p-3 rounded-xl border border-amber-500/20 bg-amber-500/5 text-[13px] text-[var(--text-main)] leading-relaxed">
                    {currentProblem.hints[revealedHints - 1]}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Submit Action */}
          {!submissionState && (
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={
                  (isShortAnswer && !shortAnswerInput.trim()) ||
                  ((isMcq || isTrueFalse) && !selectedOption)
                }
                className="btn btn-primary px-5 py-2 text-[13px] font-semibold"
              >
                Check Answer
              </button>
            </div>
          )}

          {/* Feedback & Step-by-Step Explanation */}
          {submissionState && (
            <PracticeFeedback
              isCorrect={submissionState.isCorrect}
              correctAnswer={submissionState.correctAnswer}
              explanation={submissionState.explanation}
              onNextProblem={handleNextProblem}
            />
          )}
        </div>

        {/* AI Dynamic Problem Generator Card */}
        {onGenerateAiProblem && (
          <div className="p-4 rounded-xl border border-[var(--panel-border)] bg-[var(--surface)] flex items-center justify-between gap-3 text-[12px]">
            <div className="flex items-center gap-2 text-[var(--text-muted)]">
              <Sparkles size={15} className="text-[var(--accent)]" />
              <span>Want an AI-generated problem tailored to your difficulty?</span>
            </div>
            <button
              onClick={() => onGenerateAiProblem(`Generate a new ${difficulty} practice problem for ${topicData?.name} with hints and step-by-step evaluation.`)}
              disabled={isGeneratingAi}
              className="btn btn-secondary text-[12px] flex items-center gap-1.5 py-1.5 px-3 flex-shrink-0"
            >
              <RefreshCw size={12} className={isGeneratingAi ? 'animate-spin' : ''} />
              <span>{isGeneratingAi ? 'Generating...' : 'Ask AI Problem'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PracticeView;
