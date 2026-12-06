import { after, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';

describe('shopping list API', () => {
  let server;
  beforeEach(async () => {
    await server?.close();
    server = await startServer();
  });
  after(() => server.close());

  const post = (path, body) => server.request(path, { method: 'POST', body }).then((r) => r.body);

  test('lists low items by supplier with a suggested amount', async () => {
    const ocean = await post('/api/suppliers', { name: 'Ocean Fresh', phone: '081 234 5678' });
    const salmon = await post('/api/ingredients', {
      name: 'Salmon',
      category: 'fish',
      unit: 'kg',
      minLevel: 4,
      supplierId: ocean.id,
    });
    const rice = await post('/api/ingredients', { name: 'Rice', category: 'rice', unit: 'bag', minLevel: 2 });
    const nori = await post('/api/ingredients', { name: 'Nori', category: 'dry', unit: 'pack', minLevel: 1 });
    await post('/api/ingredients', { name: 'Never counted', category: 'dry', unit: 'pack', minLevel: 5 });
    await post('/api/counts', {
      lines: [
        { ingredientId: salmon.id, quantity: 2.5 },
        { ingredientId: rice.id, quantity: 1 },
        { ingredientId: nori.id, quantity: 3 },
      ],
    });

    const list = (await server.request('/api/shopping-list')).body;
    assert.deepEqual(
      list.map((g) => [g.supplierName, g.items.map((i) => [i.name, i.suggested])]),
      [
        ['Ocean Fresh', [['Salmon', 5.5]]],
        [null, [['Rice', 3]]],
      ],
    );
    assert.equal(list[0].phone, '081 234 5678');
  });

  test('is empty when nothing is low', async () => {
    assert.deepEqual((await server.request('/api/shopping-list')).body, []);
  });
});
