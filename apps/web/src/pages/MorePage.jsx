import { Link } from 'react-router-dom';

const LINKS = [
  { to: '/reports', label: 'Reports', description: 'Spending, waste and what gets used most' },
  { to: '/sales', label: 'End of day sales', description: 'How many of each dish sold today' },
  { to: '/menu', label: 'Menu', description: 'Dishes, prices and what goes into each one' },
  { to: '/variance', label: 'Stock check', description: 'Expected against counted, after sales' },
  { to: '/shopping', label: 'Shopping list', description: 'What to order, by supplier' },
  { to: '/expiring', label: 'Expiring soon', description: 'Fresh items to use first' },
  { to: '/suppliers', label: 'Suppliers', description: 'Who delivers what, and how to reach them' },
];

export default function MorePage() {
  return (
    <>
      <h1 className="page-title">More</h1>
      <ul className="card-list">
        {LINKS.map((link) => (
          <li key={link.to}>
            <Link to={link.to} className="menu-link">
              <strong>{link.label}</strong>
              <span className="muted">{link.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
