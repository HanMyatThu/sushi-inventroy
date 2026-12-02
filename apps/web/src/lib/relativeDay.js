const DAY = 24 * 60 * 60 * 1000;

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

// "today", "yesterday", "3 days ago", then a short date after a week.
// Counted in calendar days in the device's time zone, like a person would say it.
export function relativeDay(iso, now = new Date()) {
  const then = new Date(iso);
  const days = Math.round((startOfDay(now) - startOfDay(then)) / DAY);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  const sameYear = then.getFullYear() === now.getFullYear();
  return `on ${then.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }) })}`;
}

// Stock not counted for a week or more is probably out of date.
export function isStale(iso, now = new Date(), days = 7) {
  return now.getTime() - new Date(iso).getTime() >= days * DAY;
}
