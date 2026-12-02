import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseQuantity, stepQuantity } from '../src/lib/stepQuantity.js';

test('parses count fields', () => {
  assert.equal(parseQuantity(''), null);
  assert.equal(parseQuantity('  '), null);
  assert.equal(parseQuantity('2.5'), 2.5);
  assert.equal(parseQuantity('2,5'), 2.5);
  assert.ok(Number.isNaN(parseQuantity('abc')));
  assert.ok(Number.isNaN(parseQuantity('-1')));
});

test('steps up and down by the unit step', () => {
  assert.equal(stepQuantity('2', 1, 1), '3');
  assert.equal(stepQuantity('2', 1, -1), '1');
  assert.equal(stepQuantity('0.2', 0.1, 1), '0.3');
});

test('starts from zero and never goes below it', () => {
  assert.equal(stepQuantity('', 50, 1), '50');
  assert.equal(stepQuantity('0', 1, -1), '0');
  assert.equal(stepQuantity('0.05', 0.1, -1), '0');
  assert.equal(stepQuantity('oops', 1, 1), '1');
});
