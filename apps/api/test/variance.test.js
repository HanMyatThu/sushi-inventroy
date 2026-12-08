import { after, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';

// Steps are timestamped, so give each one its own millisecond.
const tick = () => new Promise((resolve) => setTimeout(resolve, 5));

describe('expected stock and variance', () => {
  let server;
  let rice;
  let nigiri;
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

  const count = async (quantity) => {
    await tick();
    const res = await server.request('/api/counts', {
      method: 'POST',
      body: { lines: [{ ingredientId: rice.id, quantity }] },
    });
    return res.body;
  };
  const sell = async (quantity) => {
    await tick();
    await server.request('/api/sales/2026-12-08', {
      method: 'PUT',
      body: { lines: [{ menuItemId: nigiri.id, quantity }] },
    });
  };
  const deliver = async (quantity) => {
    await tick();
    await server.request('/api/deliveries', {
      method: 'POST',
      body: { lines: [{ ingredientId: rice.id, quantity, unitCost: 6000 }] },
    });
  };
  const stockOf = async () => (await server.request('/api/stock')).body.find((r) => r.ingredientId === rice.id);

  test('sales logged after a count take their ingredients off stock', async () => {
    await count(10);
    await sell(50); // 50 × 0.04 kg = 2 kg
    const s = await stockOf();
    assert.equal(s.quantity, 8);
    assert.equal(s.soldSinceCount, 2);
  });

  test('the next count is compared with what was expected', async () => {
    await count(10);
    await deliver(5);
    await sell(75); // 3 kg
    const second = await count(11); // expected 12, so 1 kg went unlogged
    const report = (await server.request(`/api/counts/${second.id}/variance`)).body;
    const [line] = report.lines;
    assert.deepEqual(
      [line.previous, line.delivered, line.sold, line.expected, line.counted, line.difference],
      [10, 5, 3, 12, 11, -1],
    );
    assert.equal(line.cost, -6000);
  });

  test('the first count has nothing to compare with', async () => {
    const first = await count(10);
    const report = (await server.request(`/api/counts/${first.id}/variance`)).body;
    assert.equal(report.lines[0].expected, null);
    assert.equal(report.lines[0].difference, null);
    assert.equal((await server.request('/api/counts/nope/variance')).status, 404);
  });
});
