import { test } from 'node:test';
import assert from 'node:assert/strict';
import { expiryBucket, localToday } from '../src/index.js';

test('buckets use-by dates relative to today', () => {
  const today = '2026-12-06';
  assert.equal(expiryBucket('2026-12-05', today), 'expired');
  assert.equal(expiryBucket('2026-12-06', today), 'today');
  assert.equal(expiryBucket('2026-12-07', today), 'tomorrow');
  assert.equal(expiryBucket('2026-12-13', today), 'week');
  assert.equal(expiryBucket('2026-12-14', today), null);
});

test('works across month and year ends', () => {
  assert.equal(expiryBucket('2027-01-01', '2026-12-31'), 'tomorrow');
});

test('formats the local date', () => {
  assert.equal(localToday(new Date(2026, 0, 5, 23, 30)), '2026-01-05');
});
