import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateDelivery, validateSupplier } from '../src/index.js';

test('accepts a supplier with optional phone and notes', () => {
  assert.deepEqual(
    validateSupplier({ name: ' Ocean Fresh ', phone: '+66 81 234 5678', notes: 'Delivers Tue/Fri' }).value,
    {
      name: 'Ocean Fresh',
      phone: '+66 81 234 5678',
      notes: 'Delivers Tue/Fri',
    },
  );
  assert.deepEqual(validateSupplier({ name: 'Makro' }).value, { name: 'Makro', phone: '', notes: '' });
});

test('rejects a supplier without a name or with a strange phone', () => {
  const { value, errors } = validateSupplier({ name: '', phone: 'call me' });
  assert.equal(value, null);
  assert.deepEqual(Object.keys(errors).sort(), ['name', 'phone']);
  assert.ok(validateSupplier({ name: 'A', notes: 'x'.repeat(301) }).errors.notes);
});

test('accepts a delivery', () => {
  const { value, errors } = validateDelivery({
    supplierId: 's1',
    note: ' invoice 123 ',
    lines: [{ ingredientId: 'salmon', quantity: 5.0004 }],
  });
  assert.deepEqual(errors, {});
  assert.deepEqual(value, {
    supplierId: 's1',
    note: 'invoice 123',
    lines: [{ ingredientId: 'salmon', quantity: 5, expiresOn: null, unitCost: null }],
  });
});

test('a delivery can come without a supplier', () => {
  assert.equal(validateDelivery({ lines: [{ ingredientId: 'a', quantity: 1 }] }).value.supplierId, null);
});

test('delivered quantities must be more than zero', () => {
  const { errors } = validateDelivery({
    lines: [
      { ingredientId: 'a', quantity: 0 },
      { ingredientId: 'b', quantity: -1 },
      { ingredientId: 'c', quantity: 2 },
      { ingredientId: 'c', quantity: 3 },
    ],
  });
  assert.deepEqual(Object.keys(errors.lineErrors).sort(), ['a', 'b', 'c']);
});

test('a delivery needs items', () => {
  assert.ok(validateDelivery({ lines: [] }).errors.lines);
  assert.ok(validateDelivery({ supplierId: 5, lines: [{ ingredientId: 'a', quantity: 1 }] }).errors.supplierId);
});

test('takes an optional expiry date per line', () => {
  const ok = validateDelivery({ lines: [{ ingredientId: 'a', quantity: 1, expiresOn: '2026-12-05' }] });
  assert.equal(ok.value.lines[0].expiresOn, '2026-12-05');
  const empty = validateDelivery({ lines: [{ ingredientId: 'a', quantity: 1, expiresOn: '' }] });
  assert.equal(empty.value.lines[0].expiresOn, null);
  const bad = validateDelivery({ lines: [{ ingredientId: 'a', quantity: 1, expiresOn: '2026-02-30' }] });
  assert.ok(bad.errors.lineErrors.a);
});

test('takes an optional unit cost in satang', () => {
  const ok = validateDelivery({ lines: [{ ingredientId: 'a', quantity: 1, unitCost: 45000 }] });
  assert.equal(ok.value.lines[0].unitCost, 45000);
  assert.ok(validateDelivery({ lines: [{ ingredientId: 'a', quantity: 1, unitCost: 12.5 }] }).errors.lineErrors.a);
  assert.ok(validateDelivery({ lines: [{ ingredientId: 'a', quantity: 1, unitCost: -1 }] }).errors.lineErrors.a);
});
