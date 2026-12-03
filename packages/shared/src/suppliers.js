export const SUPPLIER_NAME_MAX = 60;
export const SUPPLIER_NOTES_MAX = 300;

const PHONE = /^[+0-9 ()-]{6,20}$/;

function text(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// Checks a supplier: a name, and optionally a phone number and free notes
// (delivery days, minimum order, who to ask for).
export function validateSupplier(input) {
  const errors = {};
  const data = input && typeof input === 'object' ? input : {};

  const name = text(data.name);
  if (!name) errors.name = 'Name is required.';
  else if (name.length > SUPPLIER_NAME_MAX) errors.name = `Name must be ${SUPPLIER_NAME_MAX} characters or fewer.`;

  const phone = text(data.phone);
  if (phone && !PHONE.test(phone)) errors.phone = 'Use digits, spaces, +, - or brackets.';

  const notes = text(data.notes);
  if (notes.length > SUPPLIER_NOTES_MAX) errors.notes = `Notes must be ${SUPPLIER_NOTES_MAX} characters or fewer.`;

  if (Object.keys(errors).length) return { value: null, errors };
  return { value: { name, phone, notes }, errors };
}
