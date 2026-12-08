import { after, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';

describe('sales API', () => {
  let server;
  let nigiri;
  let rice;
  beforeEach(async () => {
    await server?.close();
    server = await startServer();
    const post = (path, body) => server.request(path, { method: 'POST', body }).then((r) => r.body);
    rice = await post('/api/ingredients', { name: 'Sushi rice', category: 'rice', unit: 'kg' });
    nigiri = await post('/api/menu', { name: 'Salmon nigiri', price: 9000 });
    await server.request(`/api/menu/${nigiri.id}/recipe`, {
      method: 'PUT',
      body: { lines: [{ ingredientId: rice.id, quantity: 0.04 }] },
    });
  });
  after(() => server.close());

  const put = (date, lines) => server.request(`/api/sales/${date}`, { method: 'PUT', body: { lines } });

  test('logs a day with revenue and the ingredients used', async () => {
    const res = await put('2026-12-08', [{ menuItemId: nigiri.id, quantity: 25 }]);
    assert.equal(res.status, 200);
    assert.equal(res.body.revenue, 225000);
    assert.deepEqual(
      res.body.usage.map((u) => [u.name, u.quantity]),
      [['Sushi rice', 1]],
    );
    const list = await server.request('/api/sales');
    assert.deepEqual(
      list.body.map((d) => [d.soldOn, d.dishes, d.revenue]),
      [['2026-12-08', 25, 225000]],
    );
  });

  test('sending a day again replaces it', async () => {
    await put('2026-12-08', [{ menuItemId: nigiri.id, quantity: 25 }]);
    await put('2026-12-08', [{ menuItemId: nigiri.id, quantity: 20 }]);
    const day = await server.request('/api/sales/2026-12-08');
    assert.equal(day.body.lines[0].quantity, 20);
    assert.equal(day.body.usage[0].quantity, 0.8);
  });

  test('keeps the price a dish had on the day', async () => {
    await put('2026-12-08', [{ menuItemId: nigiri.id, quantity: 2 }]);
    await server.request(`/api/menu/${nigiri.id}`, { method: 'PUT', body: { name: 'Salmon nigiri', price: 9900 } });
    assert.equal((await server.request('/api/sales/2026-12-08')).body.lines[0].price, 9000);
  });

  test('rejects unknown dishes and bad dates', async () => {
    assert.equal((await put('2026-12-08', [{ menuItemId: 'nope', quantity: 1 }])).status, 400);
    assert.equal((await put('2026-13-01', [])).status, 400);
    assert.equal((await server.request('/api/sales/2026-12-01')).status, 404);
  });
});
