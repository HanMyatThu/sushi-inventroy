import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isStale, relativeDay } from '../src/lib/relativeDay.js';

const now = new Date(2026, 11, 2, 18, 0);

test('says today and yesterday by calendar day', () => {
  assert.equal(relativeDay(new Date(2026, 11, 2, 8, 0).toISOString(), now), 'today');
  assert.equal(relativeDay(new Date(2026, 11, 1, 23, 30).toISOString(), now), 'yesterday');
});

test('counts days within a week', () => {
  assert.equal(relativeDay(new Date(2026, 10, 28, 12).toISOString(), now), '4 days ago');
});

test('shows a date after a week', () => {
  assert.equal(relativeDay(new Date(2026, 10, 20).toISOString(), now), 'on 20 Nov');
  assert.equal(relativeDay(new Date(2025, 10, 20).toISOString(), now), 'on 20 Nov 2025');
});

test('treats future times as today', () => {
  assert.equal(relativeDay(new Date(2026, 11, 3).toISOString(), now), 'today');
});

test('flags counts a week old or more', () => {
  assert.equal(isStale(new Date(2026, 10, 25, 18).toISOString(), now), true);
  assert.equal(isStale(new Date(2026, 10, 30).toISOString(), now), false);
});
