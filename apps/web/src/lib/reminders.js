const DAY = 24 * 60 * 60 * 1000;
export const CLOSING_HOUR = 20;

// "Salmon, Tuna and 2 more"
export function nameList(names, max = 3) {
  const unique = [...new Set(names)];
  if (unique.length <= max) return unique.join(', ');
  return `${unique.slice(0, max).join(', ')} and ${unique.length - max} more`;
}

// What needs doing now, most urgent first. Each reminder links to the screen
// where it gets done. `localDay` is today's YYYY-MM-DD on this device.
export function reminders({
  shopping = [],
  expiring = [],
  lastCount = null,
  salesDays = [],
  hasMenu = false,
  now,
  localDay,
}) {
  const list = [];
  const expired = expiring.filter((item) => item.bucket === 'expired');
  const today = expiring.filter((item) => item.bucket === 'today');
  if (expired.length) {
    list.push({
      id: 'expired',
      tone: 'urgent',
      text: `Past use-by: ${nameList(expired.map((i) => i.name))}. Check it, and log it as waste if it has to go.`,
      to: '/waste',
      action: 'Log waste',
    });
  }
  if (today.length) {
    list.push({
      id: 'use-today',
      tone: 'urgent',
      text: `Use today: ${nameList(today.map((i) => i.name))}.`,
      to: '/expiring',
      action: 'See what expires',
    });
  }
  const low = shopping.flatMap((group) => group.items.map((item) => item.name));
  if (low.length) {
    list.push({
      id: 'low',
      tone: 'info',
      text: `${low.length === 1 ? '1 item is' : `${low.length} items are`} below the minimum: ${nameList(low)}.`,
      to: '/shopping',
      action: 'Shopping list',
    });
  }
  if (!lastCount) {
    list.push({
      id: 'count',
      tone: 'info',
      text: 'No stock count yet. Count once so the numbers are right.',
      to: '/count',
      action: 'Count now',
    });
  } else {
    const days = Math.floor((now.getTime() - new Date(lastCount).getTime()) / DAY);
    if (days >= 7) {
      list.push({
        id: 'count',
        tone: 'info',
        text: `The last count was ${days} days ago.`,
        to: '/count',
        action: 'Count now',
      });
    }
  }
  if (hasMenu && now.getHours() >= CLOSING_HOUR && !salesDays.some((day) => day.soldOn === localDay)) {
    list.push({
      id: 'sales',
      tone: 'info',
      text: "Today's sales are not logged yet.",
      to: '/sales',
      action: 'Log sales',
    });
  }
  return list;
}
