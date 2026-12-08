import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateMenuItem } from '../src/index.js';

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
