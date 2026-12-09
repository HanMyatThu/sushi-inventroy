const DAY = 24 * 60 * 60 * 1000;

const iso = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

// Report periods in local calendar days. Weeks start on Monday.
export const PERIODS = [
  { id: 'week', label: 'This week' },
  { id: 'last-week', label: 'Last week' },
  { id: 'month', label: 'This month' },
  { id: '30-days', label: '30 days' },
];

export function periodRange(id, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const monday = new Date(today.getTime() - ((today.getDay() + 6) % 7) * DAY);
  switch (id) {
    case 'last-week':
      return { from: iso(new Date(monday.getTime() - 7 * DAY)), to: iso(new Date(monday.getTime() - DAY)) };
    case 'month':
      return { from: iso(new Date(today.getFullYear(), today.getMonth(), 1)), to: iso(today) };
    case '30-days':
      return { from: iso(new Date(today.getTime() - 29 * DAY)), to: iso(today) };
    default:
      return { from: iso(monday), to: iso(today) };
  }
}

// "1 Dec – 7 Dec"
export function rangeLabel({ from, to }) {
  const fmt = (day) => new Date(`${day}T00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return from === to ? fmt(from) : `${fmt(from)} – ${fmt(to)}`;
}
