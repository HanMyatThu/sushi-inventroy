import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getWasteReason, validateWaste } from '../src/index.js';

test('accepts a waste entry', () => {
  const { value } = validateWaste({ ingredientId: 'a', quantity: 0.4, reason: 'expired', note: ' smelled off ' });
  assert.deepEqual(value, { ingredientId: 'a', quantity: 0.4, reason: 'expired', note: 'smelled off' });
});

test('reports every bad field', () => {
  const { value, errors } = validateWaste({ quantity: 0, reason: 'cat' });
  assert.equal(value, null);
  assert.deepEqual(Object.keys(errors).sort(), ['ingredientId', 'quantity', 'reason']);
});

test('knows its reasons', () => {
  assert.equal(getWasteReason('dropped').label, 'Dropped or spilled');
  assert.equal(getWasteReason('nope'), undefined);
});
