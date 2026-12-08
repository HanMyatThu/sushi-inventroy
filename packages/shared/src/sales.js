import { isIsoDate } from './dates.js';

export const MAX_SOLD = 10000;

// Checks an end-of-day sales entry: { soldOn: 'YYYY-MM-DD', lines: [{ menuItemId, quantity }] }.
// Quantities are whole portions. Lines with 0 are dropped, so staff can leave
// dishes that did not sell at zero.
export function validateSales(input) {
  const errors = {};
  const data = input && typeof input === 'object' ? input : {};
  if (!isIsoDate(data.soldOn)) errors.soldOn = 'Choose the day these sales are for.';
  if (!Array.isArray(data.lines)) {
    errors.lines = 'Send a list of dishes.';
    return { value: null, errors };
  }
  const lines = [];
  const seen = new Set();
  for (const line of data.lines) {
    const id = line?.menuItemId;
    if (typeof id !== 'string' || !id) {
      errors.lines = 'Every line needs a dish.';
      continue;
    }
    if (seen.has(id)) {
      errors[id] = 'This dish is listed twice.';
      continue;
    }
    seen.add(id);
    const q = line.quantity;
    if (!Number.isInteger(q) || q < 0 || q > MAX_SOLD) {
      errors[id] = 'Enter how many were sold.';
      continue;
    }
    if (q > 0) lines.push({ menuItemId: id, quantity: q });
  }
  if (Object.keys(errors).length) return { value: null, errors };
  return { value: { soldOn: data.soldOn, lines }, errors };
}

// Ingredients used by a day's sales: portions × recipe, added up per
// ingredient. `recipes` maps menu item id → [{ ingredientId, quantity }].
export function salesUsage(lines, recipes) {
  const usage = new Map();
  for (const line of lines) {
    for (const r of recipes.get(line.menuItemId) ?? []) {
      usage.set(r.ingredientId, (usage.get(r.ingredientId) ?? 0) + r.quantity * line.quantity);
    }
  }
  return usage;
}
