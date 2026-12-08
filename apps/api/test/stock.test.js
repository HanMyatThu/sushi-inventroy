import { after, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';

describe('stock API', () => {
  let server;
  let salmon;
  let rice;

  beforeEach(async () => {
    await server?.close();
    server = await startServer();
    const add = (body) => server.request('/api/ingredients', { method: 'POST', body }).then((res) => res.body);
    salmon = await add({ name: 'Salmon', category: 'fish', unit: 'kg', minLevel: 3 });
    rice = await add({ name: 'Sushi rice', category: 'rice', unit: 'bag', minLevel: 2 });
  });
  after(() => server.close());

  const count = (lines) => server.request('/api/counts', { method: 'POST', body: { lines } });
  const stockOf = async (id) => (await server.request('/api/stock')).body.find((row) => row.ingredientId === id);

  test('is unknown before the first count', async () => {
    assert.deepEqual(await stockOf(salmon.id), {
      ingredientId: salmon.id,
      quantity: null,
      countedAt: null,
      deliveredSinceCount: 0,
      wastedSinceCount: 0,
      soldSinceCount: 0,
      low: false,
    });
  });

  test('uses the latest count of each ingredient', async () => {
    await count([
      { ingredientId: salmon.id, quantity: 5 },
      { ingredientId: rice.id, quantity: 1 },
    ]);
    const later = await count([{ ingredientId: salmon.id, quantity: 2 }]);

    const s = await stockOf(salmon.id);
    assert.equal(s.quantity, 2);
    assert.equal(s.countedAt, later.body.countedAt);
    assert.equal(s.low, true);

    // Rice was not in the second count, so its first count still stands.
    const r = await stockOf(rice.id);
    assert.equal(r.quantity, 1);
    assert.equal(r.low, true);
  });

  test('is not low at the minimum', async () => {
    await count([{ ingredientId: salmon.id, quantity: 3 }]);
    assert.equal((await stockOf(salmon.id)).low, false);
  });
});
