import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isLowStock } from '../src/index.js';

test('low when under the minimum', () => {
  assert.equal(isLowStock(3, 2.5), true);
  assert.equal(isLowStock(3, 0), true);
});

test('not low at or above the minimum', () => {
  assert.equal(isLowStock(3, 3), false);
  assert.equal(isLowStock(0, 0), false);
});

test('not low when never counted', () => {
  assert.equal(isLowStock(3, null), false);
  assert.equal(isLowStock(3, undefined), false);
});
