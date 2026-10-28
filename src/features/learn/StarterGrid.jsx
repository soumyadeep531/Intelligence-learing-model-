import React from 'react';
import { HelpCircle, ListOrdered, FileCode, Target, ArrowRight } from 'lucide-react';

const ICONS = [HelpCircle, ListOrdered, FileCode, Target];

const StarterGrid = ({ starterPrompts = [], onSelectPrompt, topicName = 'this topic' }) => {
  const defaultStarters = [
    `Explain the intuition behind ${topicName} in simple terms.`,
    `Walk me through a step-by-step example problem on ${topicName}.`,
    `Explain the core formula or key terms and what each means.`,
    `Give me a practice problem to test my understanding.`
  ];

  const prompts = (starterPrompts && starterPrompts.length >= 4)
    ? starterPrompts.slice(0, 4)
    : defaultStarters;

  const labels = [
    { title: 'Explain concept', desc: 'Socratic breakdown with analogies' },
    { title: 'Step-by-step example', desc: 'Trace a complete worked solution' },
    { title: 'Formulas & key terms', desc: 'Definitions, units & variables' },
    { title: 'Practice problem', desc: 'Solve an active challenge' }
  ];

  return (
    <div className="space-y-3">
      <span className="text-[12px] font-semibold text-[var(--muted)] block">
        Recommended learning starters
      </span>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {prompts.map((promptText, idx) => {
          const Icon = ICONS[idx % ICONS.length];
          const info = labels[idx] || { title: 'Quick starter', desc: 'Explore this concept' };
          return (
            <button
              key={idx}
              onClick={() => onSelectPrompt && onSelectPrompt(promptText)}
              className="text-left p-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] hover:border-[var(--accent-border)] transition-all group flex flex-col justify-between h-full min-h-[96px]"
            >
              <div className="flex items-start justify-between gap-3 w-full">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[var(--accent-subtle)] text-[var(--accent)] flex items-center justify-center flex-shrink-0">
                    <Icon size={14} />
                  </div>
                  <span className="text-[13px] font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                    {info.title}
                  </span>
                </div>
                <ArrowRight
                  size={14}
                  className="text-[var(--muted)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition-all flex-shrink-0 opacity-0 sm:opacity-70 group-hover:opacity-100"
                />
              </div>
              <p className="text-[12px] text-[var(--muted)] mt-2 line-clamp-2 leading-relaxed">
                {promptText}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default StarterGrid;
