import React from 'react';
import { Sparkles, Target, HelpCircle } from 'lucide-react';

const MODES = [
  { id: 'Learn', label: 'Learn', icon: Sparkles },
  { id: 'Practice', label: 'Practice', icon: Target },
  { id: 'Quiz', label: 'Quiz', icon: HelpCircle }
];

const SegmentedControl = ({ activeMode = 'Learn', onChangeMode }) => {
  return (
    <div
      role="tablist"
      aria-label="Learning Mode"
      className="segmented-control"
    >
      {MODES.map(({ id, label, icon: Icon }) => {
        const isActive = activeMode === id;
        return (
          <button
            key={id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChangeMode && onChangeMode(id)}
            className={`segmented-item ${isActive ? 'segmented-item-active' : ''}`}
          >
            <Icon
              size={13}
              className={isActive ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}
            />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default SegmentedControl;
