import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupByDay } from '../src/lib/groupByDay.js';

const now = new Date(2026, 11, 3, 19, 0);
const at = (...parts) => ({ at: new Date(...parts).toISOString() });

test('groups newest-first items by day with friendly labels', () => {
  const groups = groupByDay(
    [at(2026, 11, 3, 9), at(2026, 11, 3, 7), at(2026, 11, 2, 18), at(2026, 10, 30, 8)],
    'at',
    now,
  );
  assert.deepEqual(
    groups.map((g) => [g.label, g.items.length]),
    [
      ['Today', 2],
      ['Yesterday', 1],
      ['Mon 30 Nov', 1],
    ],
  );
});

test('returns nothing for an empty list', () => {
  assert.deepEqual(groupByDay([], 'at', now), []);
});
