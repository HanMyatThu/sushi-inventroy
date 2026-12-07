import { lineCost } from '@sushi/shared';

// Value of what is on the shelves at average cost. `stock` and `costs` map
// ingredient id → { quantity } / { averageCost }. Ingredients with stock but
// no known price are counted in `unpriced` so the total is honest about gaps.
export function stockValue(ingredients, stock, costs) {
  let total = 0;
  let unpriced = 0;
  const byId = {};
  for (const item of ingredients) {
    const quantity = stock[item.id]?.quantity;
    if (!quantity) continue;
    const cost = costs[item.id]?.averageCost;
    if (cost === null || cost === undefined) {
      unpriced += 1;
      continue;
    }
    byId[item.id] = lineCost(quantity, cost);
    total += byId[item.id];
  }
  return { total, unpriced, byId };
}
