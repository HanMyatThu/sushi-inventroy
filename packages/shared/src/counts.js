export const NOTE_MAX_LENGTH = 200;
export const MAX_QUANTITY = 100000;

function isQuantity(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= MAX_QUANTITY;
}

// Rounds to 3 decimals, so 0.1 + 0.2 style float noise never reaches the database.
export function roundQuantity(value) {
  return Math.round(value * 1000) / 1000;
}

// Checks a stock count sent by a client: { area?, note?, lines: [{ ingredientId, quantity }] }.
// Returns { value, errors } like validateIngredient. `errors.lines` explains a
// problem with the list as a whole; `errors.lineErrors` maps an ingredient id
// to the problem with its line.
export function validateCount(input, { areaIds } = {}) {
  const errors = {};
  const data = input && typeof input === 'object' ? input : {};

  const note = typeof data.note === 'string' ? data.note.trim() : '';
  if (note.length > NOTE_MAX_LENGTH) errors.note = `Note must be ${NOTE_MAX_LENGTH} characters or fewer.`;

  const area = data.area ?? null;
  if (area !== null && (typeof area !== 'string' || (areaIds && !areaIds.includes(area)))) {
    errors.area = 'Choose a storage area.';
  }

  const lines = [];
  const lineErrors = {};
  if (!Array.isArray(data.lines) || data.lines.length === 0) {
    errors.lines = 'Count at least one ingredient.';
  } else {
    const seen = new Set();
    for (const line of data.lines) {
      const id = line?.ingredientId;
      if (typeof id !== 'string' || !id) {
        errors.lines = 'Every line needs an ingredient.';
        continue;
      }
      if (seen.has(id)) {
        lineErrors[id] = 'This ingredient is counted twice.';
        continue;
      }
      seen.add(id);
      if (!isQuantity(line.quantity)) {
        lineErrors[id] = 'Quantity must be a number from 0 up.';
        continue;
      }
      lines.push({ ingredientId: id, quantity: roundQuantity(line.quantity) });
    }
  }
  if (Object.keys(lineErrors).length) errors.lineErrors = lineErrors;

  if (Object.keys(errors).length) return { value: null, errors };
  return { value: { area, note, lines }, errors };
}
