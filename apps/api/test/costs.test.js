import { after, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { RECENT_PRICES } from '../src/store/sqliteCosts.js';
import { startServer } from './helpers.js';

describe('costs API', () => {
  let server;
  let salmon;
  let rice;
  let ocean;

  beforeEach(async () => {
    await server?.close();
    server = await startServer();
    const post = (path, body) => server.request(path, { method: 'POST', body }).then((r) => r.body);
    salmon = await post('/api/ingredients', { name: 'Salmon', category: 'fish', unit: 'kg' });
    rice = await post('/api/ingredients', { name: 'Rice', category: 'rice', unit: 'bag' });
    ocean = await post('/api/suppliers', { name: 'Ocean Fresh' });
  });
  after(() => server.close());

  const deliver = (lines, supplierId = null) =>
    server.request('/api/deliveries', { method: 'POST', body: { supplierId, lines } });
  const costOf = async (id) => (await server.request('/api/costs')).body.find((r) => r.ingredientId === id);

  test('averages recent prices weighted by quantity', async () => {
    await deliver([{ ingredientId: salmon.id, quantity: 3, unitCost: 50000 }]);
    await deliver([{ ingredientId: salmon.id, quantity: 1, unitCost: 54000 }], ocean.id);
    const c = await costOf(salmon.id);
    assert.equal(c.averageCost, 51000);
    assert.equal(c.lastCost, 54000);
    assert.equal(c.previousCost, 50000);
    assert.equal(c.lastSupplierName, 'Ocean Fresh');
  });

  test('ignores deliveries without a price', async () => {
    await deliver([{ ingredientId: rice.id, quantity: 2 }]);
    assert.equal(await costOf(rice.id), undefined);
    await deliver([{ ingredientId: rice.id, quantity: 1, unitCost: 80000 }]);
    const c = await costOf(rice.id);
    assert.equal(c.averageCost, 80000);
    assert.equal(c.previousCost, null);
  });

  test(`only looks at the last ${RECENT_PRICES} priced deliveries`, async () => {
    await deliver([{ ingredientId: salmon.id, quantity: 100, unitCost: 10000 }]);
    for (let i = 0; i < RECENT_PRICES; i += 1)
      await deliver([{ ingredientId: salmon.id, quantity: 1, unitCost: 50000 }]);
    assert.equal((await costOf(salmon.id)).averageCost, 50000);
  });
});

describe('cost edge cases', () => {
  let server;
  let salmon;
  let tuna;

  beforeEach(async () => {
    await server?.close();
    server = await startServer();
    const add = (body) => server.request('/api/ingredients', { method: 'POST', body }).then((r) => r.body);
    salmon = await add({ name: 'Salmon', category: 'fish', unit: 'kg' });
    tuna = await add({ name: 'Tuna', category: 'fish', unit: 'kg' });
  });
  after(() => server.close());

  const deliver = (lines) => server.request('/api/deliveries', { method: 'POST', body: { lines } });
  const costs = async () => (await server.request('/api/costs')).body;

  test('keeps each ingredient separate in a mixed delivery', async () => {
    await deliver([
      { ingredientId: salmon.id, quantity: 2, unitCost: 50000 },
      { ingredientId: tuna.id, quantity: 1, unitCost: 90000 },
    ]);
    const list = await costs();
    assert.equal(list.find((c) => c.ingredientId === salmon.id).averageCost, 50000);
    assert.equal(list.find((c) => c.ingredientId === tuna.id).averageCost, 90000);
  });

  test('a free delivery (price 0) still counts towards the average', async () => {
    await deliver([{ ingredientId: salmon.id, quantity: 1, unitCost: 60000 }]);
    await deliver([{ ingredientId: salmon.id, quantity: 1, unitCost: 0 }]);
    const c = (await costs()).find((r) => r.ingredientId === salmon.id);
    assert.equal(c.averageCost, 30000);
    assert.equal(c.lastCost, 0);
  });

  test('rounds the average to whole satang', async () => {
    await deliver([{ ingredientId: salmon.id, quantity: 1, unitCost: 100 }]);
    await deliver([{ ingredientId: salmon.id, quantity: 2, unitCost: 101 }]);
    assert.equal((await costs()).find((r) => r.ingredientId === salmon.id).averageCost, 101);
  });

  test('forgets the prices of a deleted ingredient', async () => {
    await deliver([{ ingredientId: salmon.id, quantity: 1, unitCost: 50000 }]);
    await server.request(`/api/ingredients/${salmon.id}`, { method: 'DELETE' });
    assert.deepEqual(await costs(), []);
  });

  test('waste costs follow fractional quantities', async () => {
    await deliver([{ ingredientId: tuna.id, quantity: 3, unitCost: 33333 }]);
    const { body } = await server.request('/api/waste', {
      method: 'POST',
      body: { ingredientId: tuna.id, quantity: 0.25, reason: 'quality' },
    });
    assert.equal(body.cost, 8333);
  });

  test('rejects a price that is not whole satang', async () => {
    const res = await deliver([{ ingredientId: salmon.id, quantity: 1, unitCost: 499.5 }]);
    assert.equal(res.status, 400);
  });
});
