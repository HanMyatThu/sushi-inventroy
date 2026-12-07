import { after, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';

describe('deliveries API', () => {
  let server;
  let salmon;
  let rice;
  let ocean;

  beforeEach(async () => {
    await server?.close();
    server = await startServer();
    const post = (path, body) => server.request(path, { method: 'POST', body }).then((res) => res.body);
    salmon = await post('/api/ingredients', { name: 'Salmon', category: 'fish', unit: 'kg', minLevel: 3 });
    rice = await post('/api/ingredients', { name: 'Sushi rice', category: 'rice', unit: 'bag', minLevel: 2 });
    ocean = await post('/api/suppliers', { name: 'Ocean Fresh' });
  });
  after(() => server.close());

  const deliver = (body) => server.request('/api/deliveries', { method: 'POST', body });
  const count = (lines) => server.request('/api/counts', { method: 'POST', body: { lines } });
  const stockOf = async (id) => (await server.request('/api/stock')).body.find((row) => row.ingredientId === id);

  test('logs a delivery with its supplier and lines', async () => {
    const res = await deliver({
      supplierId: ocean.id,
      note: 'INV-204',
      lines: [{ ingredientId: salmon.id, quantity: 5 }],
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.supplierName, 'Ocean Fresh');
    assert.equal(res.body.note, 'INV-204');
    assert.deepEqual(
      res.body.lines.map((l) => [l.name, l.quantity, l.expiresOn]),
      [['Salmon', 5, null]],
    );
    const list = await server.request('/api/deliveries');
    assert.equal(list.body[0].id, res.body.id);
    assert.equal(list.body[0].lineCount, 1);
  });

  test('adds to the last count', async () => {
    await count([{ ingredientId: salmon.id, quantity: 2 }]);
    await deliver({ lines: [{ ingredientId: salmon.id, quantity: 5 }] });
    const s = await stockOf(salmon.id);
    assert.equal(s.quantity, 7);
    assert.equal(s.deliveredSinceCount, 5);
    assert.equal(s.low, false);
  });

  test('a new count replaces what was delivered before it', async () => {
    await deliver({ lines: [{ ingredientId: salmon.id, quantity: 5 }] });
    await count([{ ingredientId: salmon.id, quantity: 4 }]);
    assert.equal((await stockOf(salmon.id)).quantity, 4);
  });

  test('starts from zero for an ingredient never counted', async () => {
    await deliver({ lines: [{ ingredientId: rice.id, quantity: 3 }] });
    const r = await stockOf(rice.id);
    assert.equal(r.quantity, 3);
    assert.equal(r.countedAt, null);
  });

  test('keeps an expiry date per line', async () => {
    const res = await deliver({
      lines: [
        { ingredientId: salmon.id, quantity: 4, expiresOn: '2026-12-06' },
        { ingredientId: rice.id, quantity: 2 },
      ],
    });
    assert.deepEqual(
      res.body.lines.map((l) => [l.name, l.expiresOn]),
      [
        ['Salmon', '2026-12-06'],
        ['Sushi rice', null],
      ],
    );
    const bad = await deliver({ lines: [{ ingredientId: salmon.id, quantity: 1, expiresOn: 'soon' }] });
    assert.equal(bad.status, 400);
  });

  test('keeps the price per unit', async () => {
    const res = await deliver({ lines: [{ ingredientId: salmon.id, quantity: 2, unitCost: 52000 }] });
    assert.equal(res.body.lines[0].unitCost, 52000);
    const plain = await deliver({ lines: [{ ingredientId: rice.id, quantity: 1 }] });
    assert.equal(plain.body.lines[0].unitCost, null);
  });

  test('rejects unknown suppliers and ingredients', async () => {
    const badSupplier = await deliver({ supplierId: 'nope', lines: [{ ingredientId: salmon.id, quantity: 1 }] });
    assert.equal(badSupplier.status, 400);
    assert.ok(badSupplier.body.fields.supplierId);
    const badIngredient = await deliver({ lines: [{ ingredientId: 'gone', quantity: 1 }] });
    assert.ok(badIngredient.body.fields.lineErrors.gone);
  });

  test('keeps a delivery when its supplier is deleted', async () => {
    const { body } = await deliver({ supplierId: ocean.id, lines: [{ ingredientId: salmon.id, quantity: 1 }] });
    await server.request(`/api/suppliers/${ocean.id}`, { method: 'DELETE' });
    const read = await server.request(`/api/deliveries/${body.id}`);
    assert.equal(read.status, 200);
    assert.equal(read.body.supplierId, null);
  });
});
