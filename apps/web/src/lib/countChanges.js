import { parseQuantity } from './stepQuantity.js';

// Compares what was entered with the stock before the count.
// `baseline` and `values` map ingredient id → quantity / field text.
// Returns the changed lines (with before/after), how many were confirmed
// unchanged, and how many were left empty.
export function countChanges(ingredients, baseline, values) {
  const changed = [];
  let unchanged = 0;
  let skipped = 0;
  for (const item of ingredients) {
    const after = parseQuantity(values[item.id]);
    if (after === null || Number.isNaN(after)) {
      skipped += 1;
      continue;
    }
    const before = baseline[item.id] ?? null;
    if (before === after) unchanged += 1;
    else changed.push({ item, before, after });
  }
  return { changed, unchanged, skipped };
}
