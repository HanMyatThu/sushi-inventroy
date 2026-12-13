// Appearance: 'system' follows the device, or force 'light' / 'dark'.
export const THEMES = [
  { id: 'system', label: 'Automatic' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];
const KEY = 'sushi.theme';

export function savedTheme() {
  try {
    const value = localStorage.getItem(KEY);
    return THEMES.some((t) => t.id === value) ? value : 'system';
  } catch {
    return 'system';
  }
}

// Sets data-theme on <html>; the CSS picks the colours from it.
export function applyTheme(theme, root = document.documentElement) {
  if (theme === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', theme);
}

export function saveTheme(theme) {
  applyTheme(theme);
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Not remembered; still applied for now.
  }
}
