import { validateIngredient } from '@sushi/shared';
import { SEED_INGREDIENTS } from './seedData.js';

// Adds the sample ingredients that are not there yet (matched by name), so
// running the seed twice does not create duplicates. Returns how many it added.
export function seedIngredients(store, items = SEED_INGREDIENTS) {
  const existing = new Set(store.list().map((item) => item.name.toLowerCase()));
  let added = 0;
  for (const item of items) {
    if (existing.has(item.name.toLowerCase())) continue;
    store.create(validateIngredient(item).value);
    added += 1;
  }
  return added;
}
