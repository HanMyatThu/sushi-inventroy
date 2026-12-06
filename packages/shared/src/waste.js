import { MAX_QUANTITY, NOTE_MAX_LENGTH, roundQuantity } from './counts.js';

// Why something was thrown away. Kept short so staff can pick one in a tap.
export const WASTE_REASONS = [
  { id: 'expired', label: 'Expired' },
  { id: 'quality', label: 'Bad quality' },
  { id: 'dropped', label: 'Dropped or spilled' },
  { id: 'prep', label: 'Prep trimmings' },
  { id: 'other', label: 'Other' },
];

export function getWasteReason(id) {
  return WASTE_REASONS.find((reason) => reason.id === id);
}

// Checks one waste entry: { ingredientId, quantity, reason, note? }.
export function validateWaste(input) {
  const errors = {};
  const data = input && typeof input === 'object' ? input : {};

  if (typeof data.ingredientId !== 'string' || !data.ingredientId) errors.ingredientId = 'Choose an ingredient.';

  const q = data.quantity;
  if (typeof q !== 'number' || !Number.isFinite(q) || q <= 0 || q > MAX_QUANTITY) {
    errors.quantity = 'Quantity must be more than 0.';
  }

  if (!getWasteReason(data.reason)) errors.reason = 'Choose a reason.';

  const note = typeof data.note === 'string' ? data.note.trim() : '';
  if (note.length > NOTE_MAX_LENGTH) errors.note = `Note must be ${NOTE_MAX_LENGTH} characters or fewer.`;

  if (Object.keys(errors).length) return { value: null, errors };
  return { value: { ingredientId: data.ingredientId, quantity: roundQuantity(q), reason: data.reason, note }, errors };
}
