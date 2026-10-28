import React from 'react';
import { Sun, Moon, Laptop } from 'lucide-react';

const ThemeToggle = ({ theme = 'system', onCycleTheme, className = '' }) => {
  const getIcon = () => {
    if (theme === 'light') return <Sun size={15} className="text-amber-500" />;
    if (theme === 'dark') return <Moon size={15} className="text-indigo-400" />;
    return <Laptop size={15} className="text-[var(--muted)]" />;
  };

  const getLabel = () => {
    if (theme === 'light') return 'Theme: Light';
    if (theme === 'dark') return 'Theme: Dark';
    return 'Theme: System';
  };

  return (
    <button
      type="button"
      onClick={onCycleTheme}
      className={`h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-[var(--text)] transition-colors focus-visible:outline-none ${className}`}
      title={`${getLabel()} (Click to toggle)`}
      aria-label={getLabel()}
    >
      {getIcon()}
    </button>
  );
};

export default ThemeToggle;
