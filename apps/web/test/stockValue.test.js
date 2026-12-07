import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stockValue } from '../src/lib/stockValue.js';

test('adds up stock at average cost and counts unpriced items', () => {
  const ingredients = [{ id: 'salmon' }, { id: 'rice' }, { id: 'nori' }, { id: 'tuna' }];
  const stock = { salmon: { quantity: 2.5 }, rice: { quantity: 2 }, nori: { quantity: 0 }, tuna: { quantity: 1 } };
  const costs = { salmon: { averageCost: 50000 }, rice: { averageCost: 80000 } };
  assert.deepEqual(stockValue(ingredients, stock, costs), {
    total: 285000,
    unpriced: 1,
    byId: { salmon: 125000, rice: 160000 },
  });
});
