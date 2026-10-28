/**
 * Learnly 3-State Theme Engine (System, Light, Dark)
 */

const STORAGE_KEY = 'learnly_theme';

export const getStoredTheme = () => {
  try {
    const item = localStorage.getItem(STORAGE_KEY);
    if (!item) return 'system';
    const parsed = JSON.parse(item);
    if (['system', 'light', 'dark'].includes(parsed)) return parsed;
    return 'system';
  } catch (e) {
    console.error('Error reading theme from localStorage:', e);
    return 'system';
  }
};

export const setStoredTheme = (theme) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(theme));
  } catch (e) {
    console.error('Error writing theme to localStorage:', e);
  }
};

export const resolveTheme = (themeMode) => {
  if (themeMode === 'light') return 'light';
  if (themeMode === 'dark') return 'dark';
  // System mode: query OS preference
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
};

export const applyTheme = (themeMode) => {
  const resolved = resolveTheme(themeMode);
  const root = document.documentElement;

  root.setAttribute('data-theme', resolved);
  if (resolved === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  return resolved;
};
