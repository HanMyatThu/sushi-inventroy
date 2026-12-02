import { test } from 'node:test';
import assert from 'node:assert/strict';
import { roundQuantity, validateCount } from '../src/index.js';

test('accepts a count and cleans it', () => {
  const { value, errors } = validateCount({
    note: ' after lunch ',
    lines: [
      { ingredientId: 'a', quantity: 2.5 },
      { ingredientId: 'b', quantity: 0 },
    ],
  });
  assert.deepEqual(errors, {});
  assert.deepEqual(value, {
    area: null,
    note: 'after lunch',
    lines: [
      { ingredientId: 'a', quantity: 2.5 },
      { ingredientId: 'b', quantity: 0 },
    ],
  });
});

test('rounds away float noise', () => {
  assert.equal(roundQuantity(0.1 + 0.2), 0.3);
  const { value } = validateCount({ lines: [{ ingredientId: 'a', quantity: 1.23456 }] });
  assert.equal(value.lines[0].quantity, 1.235);
});

test('needs at least one line', () => {
  assert.ok(validateCount({ lines: [] }).errors.lines);
  assert.ok(validateCount({}).errors.lines);
  assert.ok(validateCount(null).errors.lines);
});

test('reports bad quantities per ingredient', () => {
  const { value, errors } = validateCount({
    lines: [
      { ingredientId: 'a', quantity: -1 },
      { ingredientId: 'b', quantity: '3' },
      { ingredientId: 'c', quantity: Infinity },
      { ingredientId: 'd', quantity: 1 },
    ],
  });
  assert.equal(value, null);
  assert.deepEqual(Object.keys(errors.lineErrors), ['a', 'b', 'c']);
});

test('refuses the same ingredient twice', () => {
  const { errors } = validateCount({
    lines: [
      { ingredientId: 'a', quantity: 1 },
      { ingredientId: 'a', quantity: 2 },
    ],
  });
  assert.equal(errors.lineErrors.a, 'This ingredient is counted twice.');
});

test('refuses lines without an ingredient', () => {
  assert.ok(validateCount({ lines: [{ quantity: 1 }] }).errors.lines);
});

test('checks the area against the known areas', () => {
  const lines = [{ ingredientId: 'a', quantity: 1 }];
  assert.ok(validateCount({ area: 'garage', lines }, { areaIds: ['fridge'] }).errors.area);
  assert.equal(validateCount({ area: 'fridge', lines }, { areaIds: ['fridge'] }).value.area, 'fridge');
});

test('limits the note length', () => {
  assert.ok(validateCount({ note: 'x'.repeat(201), lines: [{ ingredientId: 'a', quantity: 1 }] }).errors.note);
});
