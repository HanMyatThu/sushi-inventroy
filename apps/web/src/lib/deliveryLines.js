import { parseBaht } from '@sushi/shared';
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
    const unitCost = parseBaht(row.price);
    if (Number.isNaN(unitCost)) {
      problems[row.ingredientId] = 'Price should look like 120 or 99.50.';
      continue;
    }
    lines.push({ ingredientId: row.ingredientId, quantity, expiresOn: row.expiresOn || null, unitCost });
  }
  return { lines, problems };
}
