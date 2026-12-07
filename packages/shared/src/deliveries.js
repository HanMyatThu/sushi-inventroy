import { MAX_QUANTITY, NOTE_MAX_LENGTH, roundQuantity } from './counts.js';
import { isIsoDate } from './dates.js';

// Checks a delivery: { supplierId?, note?, lines: [{ ingredientId, quantity, expiresOn? }] }.
// expiresOn is an optional YYYY-MM-DD date, mainly for fresh fish.
// unitCost is an optional price per unit in satang (whole number, 0 or more).
// Unlike a count, every quantity must be more than zero: a line of nothing
// did not arrive. Errors follow validateCount: `lines` for the list,
// `lineErrors` keyed by ingredient id.
export function validateDelivery(input) {
  const errors = {};
  const data = input && typeof input === 'object' ? input : {};

  const supplierId = data.supplierId ?? null;
  if (supplierId !== null && (typeof supplierId !== 'string' || !supplierId)) errors.supplierId = 'Choose a supplier.';

  const note = typeof data.note === 'string' ? data.note.trim() : '';
  if (note.length > NOTE_MAX_LENGTH) errors.note = `Note must be ${NOTE_MAX_LENGTH} characters or fewer.`;

  const lines = [];
  const lineErrors = {};
  if (!Array.isArray(data.lines) || data.lines.length === 0) {
    errors.lines = 'Add at least one item.';
  } else {
    const seen = new Set();
    for (const line of data.lines) {
      const id = line?.ingredientId;
      if (typeof id !== 'string' || !id) {
        errors.lines = 'Every item needs an ingredient.';
        continue;
      }
      if (seen.has(id)) {
        lineErrors[id] = 'This ingredient is listed twice.';
        continue;
      }
      seen.add(id);
      const q = line.quantity;
      if (typeof q !== 'number' || !Number.isFinite(q) || q <= 0 || q > MAX_QUANTITY) {
        lineErrors[id] = 'Quantity must be more than 0.';
        continue;
      }
      const expiresOn = line.expiresOn || null;
      if (expiresOn !== null && !isIsoDate(expiresOn)) {
        lineErrors[id] = 'Expiry must be a real date.';
        continue;
      }
      const unitCost = line.unitCost ?? null;
      if (unitCost !== null && !(Number.isInteger(unitCost) && unitCost >= 0 && unitCost <= 100_000_000)) {
        lineErrors[id] = 'Price must be a whole number of satang.';
        continue;
      }
      lines.push({ ingredientId: id, quantity: roundQuantity(q), expiresOn, unitCost });
    }
  }
  if (Object.keys(lineErrors).length) errors.lineErrors = lineErrors;

  if (Object.keys(errors).length) return { value: null, errors };
  return { value: { supplierId, note, lines }, errors };
}
