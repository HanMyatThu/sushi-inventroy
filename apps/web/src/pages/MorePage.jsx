import { Link } from 'react-router-dom';
import LanguageSwitch from '../components/LanguageSwitch.jsx';
import ThemeSwitch from '../components/ThemeSwitch.jsx';
import { useAuth } from '../lib/auth.jsx';
import { useLanguage } from '../lib/i18n.jsx';
import PageTitle from '../components/PageTitle.jsx';

const LINKS = [
  { to: '/reports', label: 'Reports', description: 'Spending, waste and what gets used most' },
  { to: '/sales', label: 'End of day sales', description: 'How many of each dish sold today' },
  { to: '/menu', label: 'Menu', description: 'Dishes, prices and what goes into each one' },
  { to: '/variance', label: 'Stock check', description: 'Expected against counted, after sales' },
  { to: '/shopping', label: 'Shopping list', description: 'What to order, by supplier' },
  { to: '/expiring', label: 'Expiring soon', description: 'Fresh items to use first' },
  { to: '/suppliers', label: 'Suppliers', description: 'Who delivers what, and how to reach them' },
];

const OWNER_LINKS = [
  { to: '/activity', label: 'Activity', description: 'Who counted, received, threw away or changed what' },
  { to: '/staff', label: 'Staff', description: 'Who can sign in, and their PINs' },
];

export default function MorePage() {
  const { isOwner } = useAuth();
  const { t } = useLanguage();
  const links = isOwner ? [...LINKS, ...OWNER_LINKS] : LINKS;
  return (
    <>
      <PageTitle>More</PageTitle>
      <ul className="card-list">
        {links.map((link) => (
          <li key={link.to}>
            <Link to={link.to} className="menu-link">
              <strong>{t(link.label)}</strong>
              <span className="muted">{t(link.description)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="group-head">{t('Language')}</h2>
      <LanguageSwitch />
      <h2 className="group-head">{t('Appearance')}</h2>
      <ThemeSwitch />
    </>
  );
}
