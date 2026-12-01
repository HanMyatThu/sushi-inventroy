import { NavLink, Outlet } from 'react-router-dom';
import TabIcon from './TabIcon.jsx';

export const TABS = [
  { to: '/', label: 'Ingredients', icon: 'ingredients' },
  { to: '/count', label: 'Count', icon: 'count' },
  { to: '/deliveries', label: 'Deliveries', icon: 'deliveries' },
  { to: '/waste', label: 'Waste', icon: 'waste' },
];

// Header on top; the tabs sit at the bottom on phones (easy to reach with a
// thumb) and move under the header on wider screens.
export default function Layout() {
  return (
    <div className="app">
      <header className="app-header">
        <span className="app-logo" aria-hidden="true">
          🍣
        </span>
        <span className="app-title">Sushi Inventory</span>
      </header>
      <nav className="tab-bar" aria-label="Main">
        {TABS.map((tab) => (
          <NavLink key={tab.to} to={tab.to} end={tab.to === '/'} className="tab">
            <TabIcon name={tab.icon} />
            <span>{tab.label}</span>
          </NavLink>
        ))}
      </nav>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
