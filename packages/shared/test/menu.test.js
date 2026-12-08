import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateMenuItem, validateRecipe } from '../src/index.js';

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
