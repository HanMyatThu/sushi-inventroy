import { after, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';

const day = (shift) => new Date(Date.now() + shift * 86400000).toISOString().slice(0, 10);

describe('reports API', () => {
  let server;
  let salmon;
  let rice;
  beforeEach(async () => {
    await server?.close();
    server = await startServer();
    const post = (path, body) => server.request(path, { method: 'POST', body }).then((r) => r.body);
    salmon = await post('/api/ingredients', { name: 'Salmon', category: 'fish', unit: 'kg' });
    rice = await post('/api/ingredients', { name: 'Sushi rice', category: 'rice', unit: 'kg' });
    const market = await post('/api/suppliers', { name: 'Fish market' });
    await post('/api/deliveries', {
      supplierId: market.id,
      lines: [{ ingredientId: salmon.id, quantity: 2, unitCost: 65000 }],
    });
    await post('/api/deliveries', {
      lines: [
        { ingredientId: rice.id, quantity: 10, unitCost: 6000 },
        { ingredientId: salmon.id, quantity: 1 },
      ],
    });
    await post('/api/waste', { ingredientId: salmon.id, quantity: 0.5, reason: 'expired' });
    const nigiri = await post('/api/menu', { name: 'Nigiri', price: 9000 });
    await server.request(`/api/menu/${nigiri.id}/recipe`, {
      method: 'PUT',
      body: { lines: [{ ingredientId: rice.id, quantity: 0.04 }] },
    });
    await server.request(`/api/sales/${day(0)}`, {
      method: 'PUT',
      body: { lines: [{ menuItemId: nigiri.id, quantity: 50 }] },
    });
  });
  after(() => server.close());

  const report = (from, to) => server.request(`/api/reports?from=${from}&to=${to}&offset=0`);

  test('adds up spending by supplier and week', async () => {
    const { body } = await report(day(-1), day(1));
    assert.equal(body.spending.total, 130000 + 60000);
    assert.equal(body.spending.unpriced, 1);
    assert.deepEqual(
      body.spending.bySupplier.map((s) => [s.name, s.total]),
      [
        ['Fish market', 130000],
        ['No supplier', 60000],
      ],
    );
    assert.equal(
      body.spending.byWeek.reduce((sum, w) => sum + w.total, 0),
      190000,
    );
  });

  test('breaks waste down by reason and ingredient, at the price when logged', async () => {
    const { body } = await report(day(-1), day(1));
    assert.deepEqual(body.waste.byReason, [{ reason: 'expired', entries: 1, cost: 32500 }]);
    assert.deepEqual(
      body.waste.byIngredient.map((i) => [i.name, i.quantity, i.cost]),
      [['Salmon', 0.5, 32500]],
    );
  });

  test('ranks ingredients by the value of what went out', async () => {
    const { body } = await report(day(-1), day(1));
    // Salmon: 0.5 kg at ฿650 = ฿325; rice: 2 kg at ฿60 = ฿120.
    assert.deepEqual(
      body.usage.map((u) => [u.name, u.sold, u.wasted, u.value]),
      [
        ['Salmon', 0, 0.5, 32500],
        ['Sushi rice', 2, 0, 12000],
      ],
    );
  });

  test('is empty for a period with nothing in it, and checks the dates', async () => {
    const { body } = await report('2020-01-01', '2020-01-31');
    assert.equal(body.spending.total, 0);
    assert.deepEqual(body.usage, []);
    assert.equal((await report('2026-12-07', '2026-12-01')).status, 400);
  });
});
