import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareByCategory, getCategory, getUnit, unitLabel, validateIngredient } from '../src/index.js';

test('looks up units and categories by id', () => {
  assert.equal(getUnit('kg').label, 'kg');
  assert.equal(getCategory('fish').label, 'Fish and seafood');
  assert.equal(getUnit('ton'), undefined);
});

test('accepts a valid ingredient and trims its name', () => {
  const { value, errors } = validateIngredient({ name: '  Salmon fillet ', category: 'fish', unit: 'kg', minLevel: 3 });
  assert.deepEqual(errors, {});
  assert.deepEqual(value, {
    name: 'Salmon fillet',
    category: 'fish',
    unit: 'kg',
    area: 'fridge',
    supplierId: null,
    minLevel: 3,
  });
});

test('defaults the minimum level to zero', () => {
  const { value } = validateIngredient({ name: 'Nori', category: 'dry', unit: 'pack' });
  assert.equal(value.minLevel, 0);
});

test('reports every bad field', () => {
  const { value, errors } = validateIngredient({
    name: ' ',
    category: 'cake',
    unit: 'ton',
    area: 'roof',
    minLevel: -1,
  });
  assert.equal(value, null);
  assert.deepEqual(Object.keys(errors).sort(), ['area', 'category', 'minLevel', 'name', 'unit']);
});

test('picks a storage area from the category unless one is given', () => {
  assert.equal(validateIngredient({ name: 'Nori', category: 'dry', unit: 'pack' }).value.area, 'dry');
  assert.equal(validateIngredient({ name: 'Beer', category: 'drinks', unit: 'bottle' }).value.area, 'bar');
  assert.equal(
    validateIngredient({ name: 'Ebi', category: 'fish', unit: 'pack', area: 'freezer' }).value.area,
    'freezer',
  );
});

test('rejects long names and non-numeric levels', () => {
  const { errors } = validateIngredient({ name: 'x'.repeat(61), category: 'fish', unit: 'kg', minLevel: '2' });
  assert.ok(errors.name);
  assert.ok(errors.minLevel);
});

test('handles missing input', () => {
  assert.equal(validateIngredient(undefined).value, null);
});

test('sorts by shelf order, then by name', () => {
  const items = [
    { name: 'Wasabi', category: 'sauces' },
    { name: 'Tuna', category: 'fish' },
    { name: 'Salmon', category: 'fish' },
    { name: 'Mystery', category: 'unknown' },
  ];
  assert.deepEqual(
    items.sort(compareByCategory).map((item) => item.name),
    ['Salmon', 'Tuna', 'Wasabi', 'Mystery'],
  );
});

test('keeps an optional usual supplier', () => {
  const base = { name: 'Salmon', category: 'fish', unit: 'kg' };
  assert.equal(validateIngredient({ ...base, supplierId: 's1' }).value.supplierId, 's1');
  assert.equal(validateIngredient({ ...base, supplierId: '' }).value.supplierId, null);
  assert.ok(validateIngredient({ ...base, supplierId: 7 }).errors.supplierId);
});

test('uses the singular unit for exactly one', () => {
  assert.equal(unitLabel('bag', 1), 'bag');
  assert.equal(unitLabel('bag', 2), 'bags');
  assert.equal(unitLabel('kg', 1), 'kg');
  assert.equal(unitLabel('crate', 1), 'crate');
});
