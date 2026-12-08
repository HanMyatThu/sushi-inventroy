import { test } from 'node:test';
import assert from 'node:assert/strict';
import { salesUsage, validateSales } from '../src/index.js';

test('accepts a day of sales and drops dishes sold 0 times', () => {
  const { value } = validateSales({
    soldOn: '2026-12-08',
    lines: [
      { menuItemId: 'nigiri', quantity: 12 },
      { menuItemId: 'roll', quantity: 0 },
    ],
  });
  assert.deepEqual(value, { soldOn: '2026-12-08', lines: [{ menuItemId: 'nigiri', quantity: 12 }] });
});

test('rejects a bad day, half portions and duplicates', () => {
  assert.ok(validateSales({ soldOn: '2026-02-30', lines: [] }).errors.soldOn);
  assert.ok(validateSales({ soldOn: '2026-12-08', lines: [{ menuItemId: 'a', quantity: 1.5 }] }).errors.a);
  const twice = validateSales({
    soldOn: '2026-12-08',
    lines: [
      { menuItemId: 'a', quantity: 1 },
      { menuItemId: 'a', quantity: 2 },
    ],
  });
  assert.ok(twice.errors.a);
  assert.ok(validateSales({ soldOn: '2026-12-08' }).errors.lines);
});

test('adds up ingredient usage across dishes', () => {
  const recipes = new Map([
    ['nigiri', [{ ingredientId: 'rice', quantity: 0.04 }]],
    [
      'roll',
      [
        { ingredientId: 'rice', quantity: 0.1 },
        { ingredientId: 'nori', quantity: 1 },
      ],
    ],
  ]);
  const usage = salesUsage(
    [
      { menuItemId: 'nigiri', quantity: 10 },
      { menuItemId: 'roll', quantity: 3 },
      { menuItemId: 'drink', quantity: 5 },
    ],
    recipes,
  );
  assert.equal(Math.round(usage.get('rice') * 1000) / 1000, 0.7);
  assert.equal(usage.get('nori'), 3);
  assert.equal(usage.size, 2);
});
