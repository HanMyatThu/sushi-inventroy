import { useLanguage } from '../lib/i18n.jsx';

// A page heading in the chosen language. Pass the English text.
export default function PageTitle({ children }) {
  const { t } = useLanguage();
  return <h1 className="page-title">{t(children)}</h1>;
}
