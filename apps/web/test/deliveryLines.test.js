import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toDeliveryLines } from '../src/lib/deliveryLines.js';

test('builds API lines from form rows', () => {
  const { lines, problems } = toDeliveryLines([
    { ingredientId: 'salmon', quantity: '4.5', expiresOn: '2026-12-06', price: '520' },
    { ingredientId: 'rice', quantity: '2', expiresOn: '' },
  ]);
  assert.deepEqual(problems, {});
  assert.deepEqual(lines, [
    { ingredientId: 'salmon', quantity: 4.5, expiresOn: '2026-12-06', unitCost: 52000 },
    { ingredientId: 'rice', quantity: 2, expiresOn: null, unitCost: null },
  ]);
});

test('flags rows without a usable quantity', () => {
  const { lines, problems } = toDeliveryLines([
    { ingredientId: 'a', quantity: '' },
    { ingredientId: 'b', quantity: '0' },
    { ingredientId: 'c', quantity: 'x' },
  ]);
  assert.equal(lines.length, 0);
  assert.deepEqual(Object.keys(problems), ['a', 'b', 'c']);
});

test('flags a price that is not money', () => {
  assert.ok(toDeliveryLines([{ ingredientId: 'a', quantity: '1', price: 'cheap' }]).problems.a);
});
