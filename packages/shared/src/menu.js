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
