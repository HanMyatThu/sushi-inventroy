// Groups items with an ISO timestamp under a heading per calendar day (in the
// device's time zone), newest day first. `key` names the timestamp field.
export function groupByDay(items, key, now = new Date()) {
  const groups = [];
  const today = now.toDateString();
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).toDateString();
  for (const item of items) {
    const date = new Date(item[key]);
    const day = date.toDateString();
    let label;
    if (day === today) label = 'Today';
    else if (day === yesterday) label = 'Yesterday';
    else label = date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    const last = groups.at(-1);
    if (last?.day === day) last.items.push(item);
    else groups.push({ day, label, items: [item] });
  }
  return groups;
}
