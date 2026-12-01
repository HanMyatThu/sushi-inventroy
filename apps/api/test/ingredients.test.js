import { after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { describe } from 'node:test';
import { setupDatabase } from '../src/db/index.js';
import { createMemoryIngredientStore } from '../src/store/memoryIngredients.js';
import { createSqliteIngredientStore } from '../src/store/sqliteIngredients.js';
import { startServer } from './helpers.js';

// The same API tests run against both stores, so they cannot drift apart.
const stores = {
  memory: () => createMemoryIngredientStore(),
  sqlite: () => createSqliteIngredientStore(setupDatabase(':memory:')),
};

for (const [kind, makeStore] of Object.entries(stores)) {
  describe(`ingredients API (${kind} store)`, () => {
    let server;
    beforeEach(async () => {
      await server?.close();
      server = await startServer({ ingredients: makeStore() });
    });
    after(() => server.close());

    const salmon = { name: 'Salmon fillet', category: 'fish', unit: 'kg', minLevel: 3 };

    test('starts with an empty list', async () => {
      const res = await server.request('/api/ingredients');
      assert.equal(res.status, 200);
      assert.deepEqual(res.body, []);
    });

    test('creates an ingredient and reads it back', async () => {
      const created = await server.request('/api/ingredients', { method: 'POST', body: salmon });
      assert.equal(created.status, 201);
      assert.ok(created.body.id);
      assert.equal(created.body.name, 'Salmon fillet');

      const read = await server.request(`/api/ingredients/${created.body.id}`);
      assert.equal(read.status, 200);
      assert.deepEqual(read.body, created.body);
    });

    test('rejects an invalid ingredient with field errors', async () => {
      const res = await server.request('/api/ingredients', { method: 'POST', body: { name: '', unit: 'kg' } });
      assert.equal(res.status, 400);
      assert.ok(res.body.fields.name);
      assert.ok(res.body.fields.category);
    });

    test('lists ingredients in shelf order', async () => {
      await server.request('/api/ingredients', {
        method: 'POST',
        body: { name: 'Wasabi', category: 'sauces', unit: 'g' },
      });
      await server.request('/api/ingredients', { method: 'POST', body: salmon });
      const res = await server.request('/api/ingredients');
      assert.deepEqual(
        res.body.map((item) => item.name),
        ['Salmon fillet', 'Wasabi'],
      );
    });

    test('updates an ingredient', async () => {
      const { body } = await server.request('/api/ingredients', { method: 'POST', body: salmon });
      const res = await server.request(`/api/ingredients/${body.id}`, {
        method: 'PUT',
        body: { ...salmon, minLevel: 5 },
      });
      assert.equal(res.status, 200);
      assert.equal(res.body.minLevel, 5);
      assert.equal(res.body.createdAt, body.createdAt);
    });

    test('deletes an ingredient', async () => {
      const { body } = await server.request('/api/ingredients', { method: 'POST', body: salmon });
      assert.equal((await server.request(`/api/ingredients/${body.id}`, { method: 'DELETE' })).status, 204);
      assert.equal((await server.request(`/api/ingredients/${body.id}`)).status, 404);
    });

    test('answers 404 for unknown ids', async () => {
      assert.equal((await server.request('/api/ingredients/missing', { method: 'PUT', body: salmon })).status, 404);
      assert.equal((await server.request('/api/ingredients/missing', { method: 'DELETE' })).status, 404);
    });

    test('refuses a second ingredient with the same name', async () => {
      const first = await server.request('/api/ingredients', { method: 'POST', body: salmon });
      const again = await server.request('/api/ingredients', {
        method: 'POST',
        body: { ...salmon, name: 'salmon FILLET' },
      });
      assert.equal(again.status, 409);
      assert.ok(again.body.fields.name);

      // Saving an ingredient under its own name is fine.
      const same = await server.request(`/api/ingredients/${first.body.id}`, { method: 'PUT', body: salmon });
      assert.equal(same.status, 200);
    });
  });
}
