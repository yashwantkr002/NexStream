export const applyTheme = (theme) => {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
};

export const loadTheme = () => {
  try {
    const stored = localStorage.getItem('theme') || localStorage.getItem('userSettings');
    if (!stored) return null;
    // if stored is userSettings JSON, try to parse and extract playback.theme
    try {
      const parsed = JSON.parse(stored);
      if (parsed && parsed.playback && parsed.playback.theme) return parsed.playback.theme;
    } catch (e) {
      // stored might be plain theme string
      return stored;
    }
    return null;
  } catch (e) {
    return null;
  }
};

export const persistTheme = (theme) => {
  try {
    localStorage.setItem('theme', theme);
  } catch (e) {
    console.warn('Failed to persist theme', e);
  }
};
