import { test } from 'node:test';
import assert from 'node:assert/strict';
import { averageUnitCost, bahtToSatang, formatBaht, lineCost, parseBaht, priceChange } from '../src/index.js';

test('converts baht to whole satang', () => {
  assert.equal(bahtToSatang(12.34), 1234);
  assert.equal(bahtToSatang(0.1 + 0.2), 30);
});

test('parses typed prices', () => {
  assert.equal(parseBaht('120'), 12000);
  assert.equal(parseBaht('1,250.50'), 125050);
  assert.equal(parseBaht('฿99'), 9900);
  assert.equal(parseBaht('45 บาท'), 4500);
  assert.equal(parseBaht('  '), null);
  assert.ok(Number.isNaN(parseBaht('12.345')));
  assert.ok(Number.isNaN(parseBaht('-5')));
  assert.ok(Number.isNaN(parseBaht('abc')));
});

test('formats baht', () => {
  assert.equal(formatBaht(125050), '฿1,250.50');
  assert.equal(formatBaht(12000), '฿120');
  assert.equal(formatBaht(0), '฿0');
});

test('costs a quantity at a unit price', () => {
  assert.equal(lineCost(2.5, 45000), 112500);
  assert.equal(lineCost(0.333, 100), 33);
});

test('averages unit cost weighted by quantity', () => {
  assert.equal(
    averageUnitCost([
      { quantity: 3, unitCost: 50000 },
      { quantity: 1, unitCost: 54000 },
      { quantity: 2, unitCost: null },
    ]),
    51000,
  );
  assert.equal(averageUnitCost([{ quantity: 1, unitCost: null }]), null);
  assert.equal(averageUnitCost([]), null);
});

test('spots price changes of 1% or more', () => {
  assert.deepEqual(priceChange(50000, 54000), { percent: 8, up: true });
  assert.deepEqual(priceChange(50000, 45000), { percent: 10, up: false });
  assert.equal(priceChange(50000, 50200), null);
  assert.equal(priceChange(null, 50000), null);
  assert.equal(priceChange(50000, null), null);
});
