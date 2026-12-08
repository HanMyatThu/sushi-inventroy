import { MAX_QUANTITY, roundQuantity } from './counts.js';

export const DISH_NAME_MAX = 60;

// Checks a menu item: { name, price } with price in satang (whole number).
export function validateMenuItem(input) {
  const errors = {};
  const data = input && typeof input === 'object' ? input : {};

  const name = typeof data.name === 'string' ? data.name.trim() : '';
  if (!name) errors.name = 'Name is required.';
  else if (name.length > DISH_NAME_MAX) errors.name = `Name must be ${DISH_NAME_MAX} characters or fewer.`;

  const price = data.price;
  if (!(Number.isInteger(price) && price >= 0 && price <= 100_000_000)) errors.price = 'Enter the menu price.';

  if (Object.keys(errors).length) return { value: null, errors };
  return { value: { name, price }, errors };
}

// Checks a recipe: [{ ingredientId, quantity }], how much of each ingredient
// one portion uses, in the ingredient's own unit. An empty recipe is allowed
// (drinks bought in, or not set up yet).
export function validateRecipe(input) {
  const errors = {};
  const lines = [];
  if (!Array.isArray(input)) return { value: null, errors: { lines: 'Send a list of ingredients.' } };
  const seen = new Set();
  for (const line of input) {
    const id = line?.ingredientId;
    if (typeof id !== 'string' || !id) {
      errors.lines = 'Every line needs an ingredient.';
      continue;
    }
    if (seen.has(id)) {
      errors[id] = 'This ingredient is listed twice.';
      continue;
    }
    seen.add(id);
    const q = line.quantity;
    if (typeof q !== 'number' || !Number.isFinite(q) || q <= 0 || q > MAX_QUANTITY) {
      errors[id] = 'Amount must be more than 0.';
      continue;
    }
    lines.push({ ingredientId: id, quantity: roundQuantity(q) });
  }
  if (Object.keys(errors).length) return { value: null, errors };
  return { value: lines, errors };
}
