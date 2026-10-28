import React, { useState, useEffect } from 'react';
import { HelpCircle, Sparkles, RotateCcw } from 'lucide-react';
import QuizCard from './QuizCard';
import QuizResults from './QuizResults';

const QuizView = ({
  topicData,
  subjectData,
  onUpdateMastery,
  onSwitchToLearn
}) => {
  const quizQuestions = topicData?.quizQuestions || [];

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);
  const [isCompleted, setIsCompleted] = useState(false);

  // Reset when topic changes
  useEffect(() => {
    setCurrentQuestionIndex(0);
    setUserAnswers([]);
    setIsCompleted(false);
  }, [topicData?.id]);

  // Fallback default questions if topic bank is brief
  const questionsList = quizQuestions.length > 0 ? quizQuestions : [
    {
      id: 'q-default-1',
      question: `What is the core definition of ${topicData?.name || 'this topic'}?`,
      options: [
        'A foundational mathematical or conceptual principle',
        'An unrelated secondary phenomenon',
        'A purely random empirical coincidence',
        'None of the above'
      ],
      correctAnswer: 'A foundational mathematical or conceptual principle',
      explanation: 'Foundational concepts govern all subsequent theorems and deductions in the curriculum.'
    }
  ];

  const totalQuestions = questionsList.length;
  const currentQuestion = questionsList[currentQuestionIndex];

  const handleAnswerSelected = (answerRecord) => {
    const updated = [...userAnswers, answerRecord];
    setUserAnswers(updated);

    if (currentQuestionIndex + 1 < totalQuestions) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // Quiz complete!
      setIsCompleted(true);
      const correctCount = updated.filter(a => a.isCorrect).length;
      const masteryGain = Math.round((correctCount / totalQuestions) * 25);
      if (onUpdateMastery) {
        onUpdateMastery(masteryGain, true);
      }
    }
  };

  const handleRetake = () => {
    setCurrentQuestionIndex(0);
    setUserAnswers([]);
    setIsCompleted(false);
  };

  const progressPercent = Math.round(((currentQuestionIndex + 1) / totalQuestions) * 100);
  const correctCount = userAnswers.filter(a => a.isCorrect).length;

  return (
    <div
      className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 scrollbar-thin bg-[var(--bg)] overscroll-contain"
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      <div className="max-w-3xl mx-auto space-y-6 pb-8">
        {/* Step Indicator Header (Only while quiz is active) */}
        {!isCompleted && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)] font-medium">
              <span className="flex items-center gap-1.5 font-semibold text-[var(--text-main)]">
                <HelpCircle size={14} className="text-[var(--accent)]" />
                <span>{topicData?.name} Quiz</span>
              </span>
              <span>
                Step {currentQuestionIndex + 1} of {totalQuestions}
              </span>
            </div>

            {/* Smooth Step Progress Track */}
            <div className="h-2 w-full rounded-full bg-[var(--surface)] border border-[var(--panel-border)] overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] rounded-full transition-all duration-300 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* 1 Question Per Screen Card */}
        {!isCompleted && currentQuestion && (
          <QuizCard
            key={currentQuestion.id || currentQuestionIndex}
            questionData={currentQuestion}
            currentIndex={currentQuestionIndex}
            totalQuestions={totalQuestions}
            onAnswerSelected={handleAnswerSelected}
          />
        )}

        {/* Results Screen */}
        {isCompleted && (
          <QuizResults
            score={correctCount}
            total={totalQuestions}
            topicName={topicData?.name}
            answers={userAnswers}
            onRetakeQuiz={handleRetake}
            onSwitchToLearn={onSwitchToLearn}
          />
        )}
      </div>
    </div>
  );
};

export default QuizView;
