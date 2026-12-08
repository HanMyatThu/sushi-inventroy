import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dishCost, dishMargin, validateMenuItem, validateRecipe } from '../src/index.js';

test('accepts a dish with a price in satang', () => {
  assert.deepEqual(validateMenuItem({ name: ' Salmon nigiri ', price: 9000 }).value, {
    name: 'Salmon nigiri',
    price: 9000,
  });
});

test('needs a name and a whole-satang price', () => {
  const { value, errors } = validateMenuItem({ name: '', price: 90.5 });
  assert.equal(value, null);
  assert.deepEqual(Object.keys(errors).sort(), ['name', 'price']);
});

test('checks a recipe', () => {
  assert.deepEqual(validateRecipe([{ ingredientId: 'salmon', quantity: 0.0251 }]).value, [
    { ingredientId: 'salmon', quantity: 0.025 },
  ]);
  assert.deepEqual(validateRecipe([]).value, []);
  const bad = validateRecipe([
    { ingredientId: 'a', quantity: 0 },
    { ingredientId: 'b', quantity: 1 },
    { ingredientId: 'b', quantity: 2 },
  ]);
  assert.deepEqual(Object.keys(bad.errors).sort(), ['a', 'b']);
  assert.ok(validateRecipe('salmon').errors.lines);
});

test('food cost adds up each line at its average price', () => {
  const lines = [
    { ingredientId: 'rice', quantity: 0.04 },
    { ingredientId: 'salmon', quantity: 0.03 },
  ];
  // rice ฿60/kg, salmon ฿650/kg → 2.40 + 19.50 = ฿21.90
  assert.deepEqual(dishCost(lines, { rice: 6000, salmon: 65000 }), { cost: 2190, unpriced: 0 });
});

test('food cost counts lines without a price', () => {
  const lines = [
    { ingredientId: 'rice', quantity: 0.04 },
    { ingredientId: 'nori', quantity: 1 },
  ];
  assert.deepEqual(dishCost(lines, { rice: 6000 }), { cost: 240, unpriced: 1 });
  assert.deepEqual(dishCost([], {}), { cost: 0, unpriced: 0 });
});

test('margin is price minus food cost, with food cost as a percent', () => {
  assert.deepEqual(dishMargin(12000, 3600), { amount: 8400, percent: 30 });
  assert.deepEqual(dishMargin(0, 100), { amount: -100, percent: null });
});
