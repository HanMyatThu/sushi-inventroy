import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countChanges } from '../src/lib/countChanges.js';

const items = [{ id: 'salmon' }, { id: 'rice' }, { id: 'nori' }, { id: 'wasabi' }];

test('sorts lines into changed, unchanged and skipped', () => {
  const result = countChanges(
    items,
    { salmon: 4, rice: 2, nori: 3 },
    { salmon: '2.5', rice: '2', nori: '', wasabi: '100' },
  );
  assert.deepEqual(
    result.changed.map((c) => [c.item.id, c.before, c.after]),
    [
      ['salmon', 4, 2.5],
      ['wasabi', null, 100],
    ],
  );
  assert.equal(result.unchanged, 1);
  assert.equal(result.skipped, 1);
});

test('skips fields that are not numbers', () => {
  assert.equal(countChanges([{ id: 'a' }], {}, { a: 'x' }).skipped, 1);
});
