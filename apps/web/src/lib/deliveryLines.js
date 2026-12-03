import { parseQuantity } from './stepQuantity.js';

// Turns the delivery form's rows into API lines. Returns { lines, problems }:
// problems maps an ingredient id to what is wrong with its row.
export function toDeliveryLines(rows) {
  const lines = [];
  const problems = {};
  for (const row of rows) {
    const quantity = parseQuantity(row.quantity);
    if (quantity === null || Number.isNaN(quantity) || quantity <= 0) {
      problems[row.ingredientId] = 'Enter how much arrived.';
      continue;
    }
    lines.push({ ingredientId: row.ingredientId, quantity, expiresOn: row.expiresOn || null });
  }
  return { lines, problems };
}
