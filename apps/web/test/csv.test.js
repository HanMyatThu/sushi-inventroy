import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bahtCell, toCsv } from '../src/lib/csv.js';

test('writes a header and one line per row', () => {
  const text = toCsv(
    [
      { name: 'Salmon', qty: 2.5 },
      { name: 'Rice', qty: null },
    ],
    [
      { label: 'Ingredient', value: (r) => r.name },
      { label: 'Quantity', value: (r) => r.qty },
    ],
  );
  assert.equal(text, 'Ingredient,Quantity\r\nSalmon,2.5\r\nRice,');
});

test('quotes cells with commas, quotes and line breaks', () => {
  const text = toCsv([{ v: 'Tuna, "akami"\nfresh' }, { v: 'ปลาแซลมอน' }], [{ label: 'Name', value: (r) => r.v }]);
  assert.equal(text, 'Name\r\n"Tuna, ""akami""\nfresh"\r\nปลาแซลมอน');
});

test('money becomes plain baht', () => {
  assert.equal(bahtCell(125050), 1250.5);
  assert.equal(bahtCell(null), '');
});
