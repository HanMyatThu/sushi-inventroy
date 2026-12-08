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
});
