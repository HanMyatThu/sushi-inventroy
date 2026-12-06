import { test } from 'node:test';
import assert from 'node:assert/strict';
import { suggestedOrder } from '../src/index.js';

test('orders back up to twice the minimum', () => {
  assert.equal(suggestedOrder(4, 2.5, 'kg'), 5.5);
  assert.equal(suggestedOrder(2, 1, 'bag'), 3);
});

test('rounds up to the unit step', () => {
  assert.equal(suggestedOrder(250, 100, 'g'), 400);
  assert.equal(suggestedOrder(2, 0.3, 'bag'), 4);
});

test('orders nothing when there is enough', () => {
  assert.equal(suggestedOrder(2, 5, 'bag'), 0);
});
