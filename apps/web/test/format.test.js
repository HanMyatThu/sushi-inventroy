import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatQuantity } from '../src/lib/format.js';

test('formats a quantity with its unit label', () => {
  assert.equal(formatQuantity(2.5, 'kg'), '2.5 kg');
  assert.equal(formatQuantity(12, 'pcs'), '12 pieces');
  assert.equal(formatQuantity(1, 'bag'), '1 bag');
  assert.equal(formatQuantity(1500, 'g'), '1,500 g');
});

test('drops float noise', () => {
  assert.equal(formatQuantity(0.1 + 0.2, 'kg'), '0.3 kg');
});

test('falls back to the unit id', () => {
  assert.equal(formatQuantity(1, 'crate'), '1 crate');
});
