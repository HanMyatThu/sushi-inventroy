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
