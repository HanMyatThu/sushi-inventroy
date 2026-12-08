import { test } from 'node:test';
import assert from 'node:assert/strict';
import { varianceSummary } from '../src/lib/varianceSummary.js';

const line = (name, expected, counted, cost = null) => ({
  name,
  expected,
  counted,
  difference: expected === null ? null : counted - expected,
  cost,
});

test('puts the costliest gaps first and adds up what is missing', () => {
  const summary = varianceSummary([
    line('Rice', 12, 11, -6000),
    line('Salmon', 4, 3, -65000),
    line('Nori', 100, 99, -200), // within 5%
    line('Wasabi', null, 2),
  ]);
  assert.deepEqual(
    summary.lines.map((l) => [l.name, l.ok]),
    [
      ['Salmon', false],
      ['Rice', false],
      ['Nori', true],
    ],
  );
  assert.equal(summary.missingCost, 71000);
  assert.equal(summary.gaps, 2);
  assert.deepEqual(
    summary.first.map((l) => l.name),
    ['Wasabi'],
  );
});

test('counts gaps without a price separately and ignores extra stock in the total', () => {
  const summary = varianceSummary([line('Ginger', 2, 1), line('Rice', 10, 12, 12000)]);
  assert.equal(summary.unpriced, 1);
  assert.equal(summary.missingCost, 0);
  assert.equal(summary.gaps, 2);
});
