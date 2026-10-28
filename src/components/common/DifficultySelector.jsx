import React from 'react';
import { ChevronDown, Sliders } from 'lucide-react';

const DIFFICULTIES = [
  { id: 'Beginner', label: 'Beginner' },
  { id: 'Intermediate', label: 'Intermediate' },
  { id: 'Advanced', label: 'Advanced' }
];

const DifficultySelector = ({ difficulty = 'Intermediate', onChangeDifficulty, className = '' }) => {
  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <select
        value={difficulty}
        onChange={(e) => onChangeDifficulty && onChangeDifficulty(e.target.value)}
        className="appearance-none bg-[var(--surface)] hover:bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--text)] text-[13px] font-medium rounded-lg h-9 pl-8 pr-7 cursor-pointer focus:outline-none transition-colors w-full min-w-[136px]"
        title="Adjust learning difficulty"
        aria-label="Learning Difficulty"
      >
        {DIFFICULTIES.map(d => (
          <option key={d.id} value={d.id} className="bg-[var(--card-bg)] text-[var(--text)]">
            {d.label}
          </option>
        ))}
      </select>
      <Sliders size={13} className="absolute left-2.5 text-[var(--muted)] pointer-events-none" />
      <ChevronDown size={13} className="absolute right-2.5 text-[var(--muted)] pointer-events-none" />
    </div>
  );
};

export default DifficultySelector;
