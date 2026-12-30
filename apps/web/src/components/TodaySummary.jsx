import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { relativeDay } from '../lib/relativeDay.js';

// Three cards at the top of the first screen: what to order, what to use
// first, and how fresh the numbers are.
export default function TodaySummary() {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([api.getShoppingList(), api.listExpiring(), api.listCounts()])
      .then(([shopping, expiring, counts]) => {
        if (!active) return;
        setSummary({
          low: shopping.reduce((n, group) => n + group.items.length, 0),
          urgent: expiring.filter((item) => item.bucket !== 'week').length,
          expiring: expiring.length,
          lastCount: counts[0]?.countedAt ?? null,
        });
      })
      // The summary is a convenience; the list below still works without it.
      .catch(() => active && setSummary(null));
    return () => {
      active = false;
    };
  }, []);

  if (!summary) return null;

  return (
    <div className="summary" aria-label="Today">
      <Link to="/shopping" className={`summary-card${summary.low ? ' summary-alert' : ''}`}>
        <strong>{summary.low}</strong>
        <span>{summary.low === 1 ? 'item to order' : 'items to order'}</span>
      </Link>
      <Link to="/expiring" className={`summary-card${summary.urgent ? ' summary-alert' : ''}`}>
        <strong>{summary.expiring}</strong>
        <span>
          {!summary.urgent
            ? 'expiring this week'
            : summary.urgent === summary.expiring
              ? 'to use by tomorrow'
              : `expiring, ${summary.urgent} by tomorrow`}
        </span>
      </Link>
      <Link to="/count" className="summary-card">
        <strong>{summary.lastCount ? relativeDay(summary.lastCount) : 'Never'}</strong>
        <span>last count</span>
      </Link>
    </div>
  );
}
