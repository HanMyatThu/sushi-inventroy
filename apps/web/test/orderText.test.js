import { test } from 'node:test';
import assert from 'node:assert/strict';
import { orderText } from '../src/lib/orderText.js';

const group = {
  supplierName: 'Ocean Fresh',
  items: [
    { name: 'Salmon', unit: 'kg', suggested: 5.5 },
    { name: 'Ebi', unit: 'pack', suggested: 3 },
  ],
};

test('writes a message a supplier can read', () => {
  const text = orderText(group, { restaurant: 'Sakura Sushi', date: new Date(2026, 11, 6) });
  assert.equal(
    text,
    [
      'Hello Ocean Fresh,',
      '',
      'Order for Sakura Sushi (Sunday 6 December):',
      '- Salmon: 5.5 kg',
      '- Ebi: 3 packs',
      '',
      'Thank you!',
    ].join('\n'),
  );
});

test('works without a supplier name', () => {
  assert.ok(orderText({ ...group, supplierName: null }).startsWith('Order list:'));
});
