import { describe, expect, test } from 'vitest';
import { applyTheme, saveTheme, savedTheme } from './theme.js';

describe('theme', () => {
  test('follows the device until a choice is saved', () => {
    localStorage.removeItem('sushi.theme');
    expect(savedTheme()).toBe('system');
    saveTheme('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(savedTheme()).toBe('dark');
    saveTheme('system');
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });

  test('ignores a stored value it does not know', () => {
    localStorage.setItem('sushi.theme', 'purple');
    expect(savedTheme()).toBe('system');
    applyTheme('light');
    expect(document.documentElement.dataset.theme).toBe('light');
  });
});
