import { test } from 'node:test';
import assert from 'node:assert/strict';
import { localDay, reportRange, weekOf } from '../src/index.js';

test('turns local days into UTC instants', () => {
  const { value } = reportRange({ from: '2026-12-01', to: '2026-12-07', offset: -420 });
  // Midnight in Bangkok is 17:00 UTC the day before.
  assert.equal(value.start, '2026-11-30T17:00:00.000Z');
  assert.equal(value.end, '2026-12-07T17:00:00.000Z');
});

test('rejects bad ranges', () => {
  assert.ok(reportRange({ from: '2026-12-07', to: '2026-12-01' }).errors.to);
  assert.ok(reportRange({ from: 'yesterday', to: '2026-12-01' }).errors.from);
  assert.ok(reportRange({ from: '2024-01-01', to: '2026-12-01' }).errors.to);
  assert.ok(reportRange({ from: '2026-12-01', to: '2026-12-01', offset: 'x' }).errors.offset);
});

test('finds the local day and its Monday', () => {
  assert.equal(localDay('2026-12-06T18:30:00.000Z', -420), '2026-12-07');
  assert.equal(weekOf('2026-12-07'), '2026-12-07'); // a Monday
  assert.equal(weekOf('2026-12-13'), '2026-12-07'); // Sunday belongs to the week before
  assert.equal(weekOf('2026-12-14'), '2026-12-14');
});
