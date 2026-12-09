import { test } from 'node:test';
import assert from 'node:assert/strict';
import { periodRange, rangeLabel } from '../src/lib/periods.js';

// Wednesday 9 Dec 2026, mid-afternoon local time.
const now = new Date(2026, 11, 9, 15, 0);

test('this week runs from Monday to today', () => {
  assert.deepEqual(periodRange('week', now), { from: '2026-12-07', to: '2026-12-09' });
});

test('last week is the whole Monday to Sunday before', () => {
  assert.deepEqual(periodRange('last-week', now), { from: '2026-11-30', to: '2026-12-06' });
});

test('this month and the last 30 days', () => {
  assert.deepEqual(periodRange('month', now), { from: '2026-12-01', to: '2026-12-09' });
  assert.deepEqual(periodRange('30-days', now), { from: '2026-11-10', to: '2026-12-09' });
});

test('a Sunday still belongs to the week that started on Monday', () => {
  assert.deepEqual(periodRange('week', new Date(2026, 11, 13)), { from: '2026-12-07', to: '2026-12-13' });
});

test('labels a range', () => {
  assert.equal(rangeLabel({ from: '2026-12-07', to: '2026-12-09' }), '7 Dec – 9 Dec');
  assert.equal(rangeLabel({ from: '2026-12-07', to: '2026-12-07' }), '7 Dec');
});
