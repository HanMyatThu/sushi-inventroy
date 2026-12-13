import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { localToday } from '@sushi/shared';
import { api } from '../lib/api.js';
import { reminders } from '../lib/reminders.js';

const KEY = 'sushi.dismissed';

// Dismissed reminders come back the next day.
function dismissedToday(day) {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return saved?.day === day ? saved.ids : [];
  } catch {
    return [];
  }
}

// A short to-do list at the top of the home screen.
export default function Reminders() {
  const day = localToday();
  const [list, setList] = useState([]);
  const [hidden, setHidden] = useState(() => dismissedToday(day));

  useEffect(() => {
    let active = true;
    Promise.all([api.getShoppingList(), api.listExpiring(), api.listCounts(), api.listMenu(), api.listSales(7)])
      .then(([shopping, expiring, counts, menu, salesDays]) => {
        if (!active) return;
        setList(
          reminders({
            shopping,
            expiring,
            lastCount: counts[0]?.countedAt ?? null,
            salesDays,
            hasMenu: menu.length > 0,
            now: new Date(),
            localDay: day,
          }),
        );
      })
      // Reminders are a nudge; the page works without them.
      .catch(() => active && setList([]));
    return () => {
      active = false;
    };
  }, [day]);

  function dismiss(id) {
    const ids = [...hidden, id];
    setHidden(ids);
    try {
      localStorage.setItem(KEY, JSON.stringify({ day, ids }));
    } catch {
      // Not remembered after a reload; fine.
    }
  }

  const visible = list.filter((r) => !hidden.includes(r.id));
  if (!visible.length) return null;
  return (
    <ul className="reminders" aria-label="Reminders">
      {visible.map((r) => (
        <li key={r.id} className={r.tone === 'urgent' ? 'reminder reminder-urgent' : 'reminder'}>
          <span>{r.text}</span>
          <span className="reminder-actions">
            <Link to={r.to} className="link-button">
              {r.action}
            </Link>
            <button
              type="button"
              className="reminder-close"
              onClick={() => dismiss(r.id)}
              aria-label="Hide until tomorrow"
            >
              ×
            </button>
          </span>
        </li>
      ))}
    </ul>
  );
}
