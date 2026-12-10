import { LANGUAGES, useLanguage } from '../lib/i18n.jsx';

export default function LanguageSwitch() {
  const { lang, setLang, t } = useLanguage();
  return (
    <div className="segmented language-switch" role="group" aria-label={t('Language')}>
      {LANGUAGES.map((option) => (
        <button
          key={option.id}
          type="button"
          className="segment"
          aria-pressed={lang === option.id}
          lang={option.id}
          onClick={() => setLang(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
