import { after, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';

describe('waste API', () => {
  let server;
  let salmon;

  beforeEach(async () => {
    await server?.close();
    server = await startServer();
    salmon = (
      await server.request('/api/ingredients', {
        method: 'POST',
        body: { name: 'Salmon', category: 'fish', unit: 'kg', minLevel: 3 },
      })
    ).body;
  });
  after(() => server.close());

  const waste = (body) => server.request('/api/waste', { method: 'POST', body });
  const stockOf = async () => (await server.request('/api/stock')).body.find((r) => r.ingredientId === salmon.id);

  test('logs waste and lists it newest first', async () => {
    const res = await waste({ ingredientId: salmon.id, quantity: 0.5, reason: 'expired' });
    assert.equal(res.status, 201);
    assert.equal(res.body.name, 'Salmon');
    assert.equal(res.body.reason, 'expired');
    const list = await server.request('/api/waste');
    assert.equal(list.body[0].id, res.body.id);
  });

  test('takes waste off the stock, never below zero', async () => {
    await server.request('/api/counts', {
      method: 'POST',
      body: { lines: [{ ingredientId: salmon.id, quantity: 4 }] },
    });
    await waste({ ingredientId: salmon.id, quantity: 1.5, reason: 'quality' });
    let s = await stockOf();
    assert.equal(s.quantity, 2.5);
    assert.equal(s.wastedSinceCount, 1.5);
    assert.equal(s.low, true);

    await waste({ ingredientId: salmon.id, quantity: 10, reason: 'dropped' });
    s = await stockOf();
    assert.equal(s.quantity, 0);
  });

  test('a new count replaces earlier waste', async () => {
    await waste({ ingredientId: salmon.id, quantity: 1, reason: 'prep' });
    await server.request('/api/counts', {
      method: 'POST',
      body: { lines: [{ ingredientId: salmon.id, quantity: 3 }] },
    });
    assert.equal((await stockOf()).quantity, 3);
  });

  test('rejects bad entries and unknown ingredients', async () => {
    assert.equal((await waste({ ingredientId: salmon.id, quantity: 1, reason: 'cat' })).status, 400);
    const res = await waste({ ingredientId: 'gone', quantity: 1, reason: 'other' });
    assert.ok(res.body.fields.ingredientId);
  });

  test('records what the waste cost at the current average price', async () => {
    const unpriced = await waste({ ingredientId: salmon.id, quantity: 1, reason: 'prep' });
    assert.equal(unpriced.body.cost, null);

    await server.request('/api/deliveries', {
      method: 'POST',
      body: { lines: [{ ingredientId: salmon.id, quantity: 2, unitCost: 50000 }] },
    });
    const priced = await waste({ ingredientId: salmon.id, quantity: 0.5, reason: 'expired' });
    assert.equal(priced.body.unitCost, 50000);
    assert.equal(priced.body.cost, 25000);

    // A later, dearer delivery does not change what that waste cost.
    await server.request('/api/deliveries', {
      method: 'POST',
      body: { lines: [{ ingredientId: salmon.id, quantity: 10, unitCost: 90000 }] },
    });
    const list = (await server.request('/api/waste')).body;
    assert.equal(list.find((w) => w.id === priced.body.id).cost, 25000);
  });

  test('can undo an entry', async () => {
    const { body } = await waste({ ingredientId: salmon.id, quantity: 1, reason: 'other' });
    assert.equal((await server.request(`/api/waste/${body.id}`, { method: 'DELETE' })).status, 204);
    assert.equal((await server.request(`/api/waste/${body.id}`, { method: 'DELETE' })).status, 404);
  });
});
