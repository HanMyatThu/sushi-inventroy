import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isIsoDate } from '../src/index.js';

test('accepts real dates', () => {
  assert.equal(isIsoDate('2026-12-03'), true);
  assert.equal(isIsoDate('2028-02-29'), true);
});

test('rejects impossible or badly written dates', () => {
  assert.equal(isIsoDate('2026-02-29'), false);
  assert.equal(isIsoDate('2026-13-01'), false);
  assert.equal(isIsoDate('3/12/2026'), false);
  assert.equal(isIsoDate('2026-12-03T10:00'), false);
  assert.equal(isIsoDate(null), false);
});
