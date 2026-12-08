import { after, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';

describe('menu API', () => {
  let server;
  beforeEach(async () => {
    await server?.close();
    server = await startServer();
  });
  after(() => server.close());

  const post = (body) => server.request('/api/menu', { method: 'POST', body });

  test('creates, lists, updates and deletes dishes', async () => {
    const nigiri = await post({ name: 'Salmon nigiri', price: 9000 });
    assert.equal(nigiri.status, 201);
    await post({ name: 'California roll', price: 15000 });
    assert.deepEqual(
      (await server.request('/api/menu')).body.map((d) => d.name),
      ['California roll', 'Salmon nigiri'],
    );
    const updated = await server.request(`/api/menu/${nigiri.body.id}`, {
      method: 'PUT',
      body: { name: 'Salmon nigiri', price: 9500 },
    });
    assert.equal(updated.body.price, 9500);
    assert.equal((await server.request(`/api/menu/${nigiri.body.id}`, { method: 'DELETE' })).status, 204);
    assert.equal((await server.request(`/api/menu/${nigiri.body.id}`)).status, 404);
  });

  test('rejects bad and duplicate dishes', async () => {
    assert.equal((await post({ name: '', price: -1 })).status, 400);
    await post({ name: 'Miso soup', price: 4000 });
    assert.equal((await post({ name: 'miso SOUP', price: 4000 })).status, 409);
  });

  test('stores and replaces a recipe', async () => {
    const add = (body) => server.request('/api/ingredients', { method: 'POST', body }).then((r) => r.body);
    const salmon = await add({ name: 'Salmon', category: 'fish', unit: 'kg' });
    const rice = await add({ name: 'Rice', category: 'rice', unit: 'kg' });
    const { body: dish } = await post({ name: 'Salmon nigiri', price: 9000 });
    const put = (lines) => server.request(`/api/menu/${dish.id}/recipe`, { method: 'PUT', body: { lines } });

    const first = await put([
      { ingredientId: salmon.id, quantity: 0.02 },
      { ingredientId: rice.id, quantity: 0.04 },
    ]);
    assert.deepEqual(
      first.body.map((l) => [l.name, l.quantity]),
      [
        ['Rice', 0.04],
        ['Salmon', 0.02],
      ],
    );
    await put([{ ingredientId: salmon.id, quantity: 0.025 }]);
    const read = await server.request(`/api/menu/${dish.id}`);
    assert.deepEqual(
      read.body.recipe.map((l) => [l.name, l.quantity]),
      [['Salmon', 0.025]],
    );
    const list = await server.request('/api/menu');
    assert.deepEqual(list.body[0].recipe, [{ ingredientId: salmon.id, quantity: 0.025 }]);

    assert.equal((await put([{ ingredientId: 'gone', quantity: 1 }])).status, 400);
    assert.equal((await put([{ ingredientId: salmon.id, quantity: 0 }])).status, 400);
    assert.equal((await server.request('/api/menu/nope/recipe', { method: 'PUT', body: { lines: [] } })).status, 404);
  });
});
