import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupByCategory } from '../src/lib/groupByCategory.js';

test('groups ingredients by category in shelf order', () => {
  const groups = groupByCategory([
    { name: 'Wasabi', category: 'sauces' },
    { name: 'Tuna', category: 'fish' },
    { name: 'Salmon', category: 'fish' },
  ]);
  assert.deepEqual(
    groups.map((g) => [g.category.label, g.items.map((i) => i.name)]),
    [
      ['Fish and seafood', ['Salmon', 'Tuna']],
      ['Sauces and seasoning', ['Wasabi']],
    ],
  );
});

test('returns no groups for an empty list', () => {
  assert.deepEqual(groupByCategory([]), []);
});
