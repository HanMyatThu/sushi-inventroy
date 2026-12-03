import { after, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';

describe('suppliers API', () => {
  let server;
  beforeEach(async () => {
    await server?.close();
    server = await startServer();
  });
  after(() => server.close());

  const ocean = { name: 'Ocean Fresh', phone: '081 234 5678', notes: 'Fish on Tue and Fri' };
  const post = (body) => server.request('/api/suppliers', { method: 'POST', body });

  test('creates, lists, reads, updates and deletes a supplier', async () => {
    const created = await post(ocean);
    assert.equal(created.status, 201);
    await post({ name: 'Asia Market' });

    const list = await server.request('/api/suppliers');
    assert.deepEqual(
      list.body.map((s) => s.name),
      ['Asia Market', 'Ocean Fresh'],
    );

    const read = await server.request(`/api/suppliers/${created.body.id}`);
    assert.equal(read.body.phone, '081 234 5678');

    const updated = await server.request(`/api/suppliers/${created.body.id}`, {
      method: 'PUT',
      body: { ...ocean, notes: 'Fish on Mon, Wed and Fri' },
    });
    assert.equal(updated.body.notes, 'Fish on Mon, Wed and Fri');

    assert.equal((await server.request(`/api/suppliers/${created.body.id}`, { method: 'DELETE' })).status, 204);
    assert.equal((await server.request(`/api/suppliers/${created.body.id}`)).status, 404);
  });

  test('rejects invalid suppliers', async () => {
    const res = await post({ name: '', phone: 'abc' });
    assert.equal(res.status, 400);
    assert.ok(res.body.fields.name);
    assert.ok(res.body.fields.phone);
  });

  test('refuses a duplicate name, but a supplier can keep its own', async () => {
    const { body } = await post(ocean);
    assert.equal((await post({ name: 'ocean fresh' })).status, 409);
    const same = await server.request(`/api/suppliers/${body.id}`, { method: 'PUT', body: { name: 'OCEAN FRESH' } });
    assert.equal(same.status, 200);
  });

  test('an ingredient can name its usual supplier', async () => {
    const { body: supplier } = await post(ocean);
    const add = (supplierId) =>
      server.request('/api/ingredients', {
        method: 'POST',
        body: { name: `Salmon ${supplierId}`, category: 'fish', unit: 'kg', supplierId },
      });
    const salmon = await add(supplier.id);
    assert.equal(salmon.body.supplierId, supplier.id);
    assert.equal((await add('nope')).status, 400);

    // Deleting the supplier keeps the ingredient, without a supplier.
    await server.request(`/api/suppliers/${supplier.id}`, { method: 'DELETE' });
    const read = await server.request(`/api/ingredients/${salmon.body.id}`);
    assert.equal(read.body.supplierId, null);
  });

  test('answers 404 for unknown suppliers', async () => {
    assert.equal((await server.request('/api/suppliers/x', { method: 'PUT', body: ocean })).status, 404);
    assert.equal((await server.request('/api/suppliers/x', { method: 'DELETE' })).status, 404);
  });
});
