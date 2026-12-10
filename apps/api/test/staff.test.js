import { after, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';
import { createStores } from '../src/store/index.js';

describe('staff API', () => {
  let server;
  beforeEach(async () => {
    await server?.close();
    server = await startServer();
  });
  after(() => server.close());

  const post = (body) => server.request('/api/staff', { method: 'POST', body });
  const put = (id, body) => server.request(`/api/staff/${id}`, { method: 'PUT', body });

  test('creates accounts without ever returning the PIN', async () => {
    const res = await post({ name: 'Khun Mali', role: 'owner', pin: '2580' });
    assert.equal(res.status, 201);
    assert.equal(res.body.role, 'owner');
    assert.equal(res.body.pin, undefined);
    assert.equal(JSON.stringify((await server.request('/api/staff')).body).includes('2580'), false);
    assert.equal((await post({ name: 'khun mali', pin: '1111' })).status, 409);
    assert.equal((await post({ name: 'Noi', pin: '12' })).status, 400);
  });

  test('keeps the PIN when an edit leaves it empty, and changes it when given', async () => {
    const stores = createStores().stores;
    const noi = stores.staff.create({ name: 'Noi', role: 'staff', pin: '1234' });
    stores.staff.update(noi.id, { name: 'Noi', role: 'staff' });
    assert.equal(stores.staff.verify(noi.id, '1234'), true);
    stores.staff.update(noi.id, { name: 'Noi', role: 'staff', pin: '9999' });
    assert.equal(stores.staff.verify(noi.id, '1234'), false);
    assert.equal(stores.staff.verify(noi.id, '9999'), true);
    stores.staff.update(noi.id, { name: 'Noi', role: 'staff', active: false });
    assert.equal(stores.staff.verify(noi.id, '9999'), false);
  });

  test('never removes the last owner', async () => {
    const owner = (await post({ name: 'Mali', role: 'owner', pin: '2580' })).body;
    assert.equal((await put(owner.id, { name: 'Mali', role: 'staff' })).status, 400);
    assert.equal((await put(owner.id, { name: 'Mali', role: 'owner', active: false })).status, 400);
    await post({ name: 'Somchai', role: 'owner', pin: '1357' });
    assert.equal((await put(owner.id, { name: 'Mali', role: 'staff' })).status, 200);
  });
});
