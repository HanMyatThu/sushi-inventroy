import { defaultAreaFor, getArea } from './areas.js';
import { getCategory } from './categories.js';
import { getUnit } from './units.js';

export const NAME_MAX_LENGTH = 60;

function isNonNegativeNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

// Checks an ingredient sent by a client. Returns { value, errors }: `value` is
// the cleaned ingredient when there are no errors, and `errors` maps each bad
// field to a message a person can read.
export function validateIngredient(input) {
  const errors = {};
  const data = input && typeof input === 'object' ? input : {};

  const name = typeof data.name === 'string' ? data.name.trim() : '';
  if (!name) errors.name = 'Name is required.';
  else if (name.length > NAME_MAX_LENGTH) errors.name = `Name must be ${NAME_MAX_LENGTH} characters or fewer.`;

  if (!getCategory(data.category)) errors.category = 'Choose a category.';
  if (!getUnit(data.unit)) errors.unit = 'Choose a unit.';

  // Area is optional: without one, the ingredient goes where its category usually lives.
  const area = data.area ?? defaultAreaFor(data.category);
  if (!getArea(area)) errors.area = 'Choose where it is kept.';

  // The usual supplier is optional; the API checks that it exists.
  const supplierId = data.supplierId || null;
  if (supplierId !== null && typeof supplierId !== 'string') errors.supplierId = 'Choose a supplier.';

  const minLevel = data.minLevel ?? 0;
  if (!isNonNegativeNumber(minLevel)) errors.minLevel = 'Minimum level must be zero or more.';

  if (Object.keys(errors).length) return { value: null, errors };
  return {
    value: { name, category: data.category, unit: data.unit, area, supplierId, minLevel },
    errors,
  };
}
