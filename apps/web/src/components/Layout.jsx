import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';
import { useLanguage } from '../lib/i18n.jsx';
import OfflineNotice from './OfflineNotice.jsx';
import TabIcon from './TabIcon.jsx';

export const TABS = [
  { to: '/', label: 'Ingredients', icon: 'ingredients' },
  { to: '/count', label: 'Count', icon: 'count' },
  { to: '/deliveries', label: 'Deliveries', icon: 'deliveries' },
  { to: '/waste', label: 'Waste', icon: 'waste' },
  // Screens used less often (suppliers, later menu and reports) live under More.
  {
    to: '/more',
    label: 'More',
    icon: 'more',
    also: ['/suppliers', '/expiring', '/shopping', '/menu', '/sales', '/variance', '/reports', '/staff', '/activity'],
  },
];

// Header on top; the tabs sit at the bottom on phones (easy to reach with a
// thumb) and move under the header on wider screens.
export default function Layout() {
  const { pathname } = useLocation();
  const { staff, signOut } = useAuth();
  const { t } = useLanguage();
  return (
    <div className="app">
      <header className="app-header">
        <span className="app-logo" aria-hidden="true">
          🍣
        </span>
        <span className="app-title">Sushi Inventory</span>
        {staff && (
          <button type="button" className="app-user" onClick={signOut} title="Sign out">
            {staff.name} · {t('Sign out')}
          </button>
        )}
      </header>
      <nav className="tab-bar" aria-label="Main">
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.to === '/'}
            className={({ isActive }) =>
              isActive || tab.also?.some((path) => pathname.startsWith(path)) ? 'tab active' : 'tab'
            }
          >
            <TabIcon name={tab.icon} />
            <span>{t(tab.label)}</span>
          </NavLink>
        ))}
      </nav>
      <OfflineNotice />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
