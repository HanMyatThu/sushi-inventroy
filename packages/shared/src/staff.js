export const STAFF_NAME_MAX = 40;
export const ROLES = [
  { id: 'owner', label: 'Owner' },
  { id: 'staff', label: 'Staff' },
];

const PIN = /^\d{4}$/;

// Checks a staff account: { name, role, pin }. The PIN is four digits, short
// enough to type with wet hands. `pinRequired: false` lets an edit keep the
// old PIN when the field is left empty.
export function validateStaff(input, { pinRequired = true } = {}) {
  const errors = {};
  const data = input && typeof input === 'object' ? input : {};

  const name = typeof data.name === 'string' ? data.name.trim() : '';
  if (!name) errors.name = 'Name is required.';
  else if (name.length > STAFF_NAME_MAX) errors.name = `Name must be ${STAFF_NAME_MAX} characters or fewer.`;

  const role = data.role ?? 'staff';
  if (!ROLES.some((r) => r.id === role)) errors.role = 'Choose owner or staff.';

  const pin = typeof data.pin === 'string' ? data.pin.trim() : '';
  if (pin || pinRequired) {
    if (!PIN.test(pin)) errors.pin = 'PIN must be 4 digits.';
  }

  if (Object.keys(errors).length) return { value: null, errors };
  return { value: { name, role, ...(pin ? { pin } : {}) }, errors };
}

export const isValidPin = (pin) => typeof pin === 'string' && PIN.test(pin);
