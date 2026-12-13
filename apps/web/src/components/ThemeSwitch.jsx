import { useState } from 'react';
import { useLanguage } from '../lib/i18n.jsx';
import { THEMES, saveTheme, savedTheme } from '../lib/theme.js';

export default function ThemeSwitch() {
  const { t } = useLanguage();
  const [theme, setTheme] = useState(savedTheme);
  return (
    <div className="segmented" role="group" aria-label={t('Appearance')}>
      {THEMES.map((option) => (
        <button
          key={option.id}
          type="button"
          className="segment"
          aria-pressed={theme === option.id}
          onClick={() => {
            setTheme(option.id);
            saveTheme(option.id);
          }}
        >
          {t(option.label)}
        </button>
      ))}
    </div>
  );
}
