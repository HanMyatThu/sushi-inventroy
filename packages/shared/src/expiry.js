const DAY = 24 * 60 * 60 * 1000;

function daysBetween(fromIso, toIso) {
  return Math.round((Date.parse(`${toIso}T00:00:00Z`) - Date.parse(`${fromIso}T00:00:00Z`)) / DAY);
}

// Sorts a use-by date into the buckets the kitchen cares about, relative to
// `today` (both YYYY-MM-DD in the restaurant's time zone). Null means it is
// more than a week away.
export function expiryBucket(expiresOn, today) {
  const days = daysBetween(today, expiresOn);
  if (days < 0) return 'expired';
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  if (days <= 7) return 'week';
  return null;
}

export const EXPIRY_BUCKETS = [
  { id: 'expired', label: 'Past use-by' },
  { id: 'today', label: 'Use today' },
  { id: 'tomorrow', label: 'Use tomorrow' },
  { id: 'week', label: 'This week' },
];

// Today's date as YYYY-MM-DD in the device's own time zone.
export function localToday(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
