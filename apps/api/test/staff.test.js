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

  // Once an account exists the API needs a session, so tests sign in as the owner.
  let cookie;
  const signInOwner = async () => {
    const res = await server.request('/api/auth/setup', { method: 'POST', body: { name: 'Mali', pin: '2580' } });
    cookie = res.headers.get('set-cookie').split(';')[0];
    return res.body.staff;
  };
  const post = (body) => server.request('/api/staff', { method: 'POST', body, headers: { cookie } });
  const put = (id, body) => server.request(`/api/staff/${id}`, { method: 'PUT', body, headers: { cookie } });

  test('creates accounts without ever returning the PIN', async () => {
    await signInOwner();
    const res = await post({ name: 'Khun Noi', role: 'staff', pin: '1470' });
    assert.equal(res.status, 201);
    assert.equal(res.body.role, 'staff');
    assert.equal(res.body.pin, undefined);
    const list = await server.request('/api/staff', { headers: { cookie } });
    assert.equal(JSON.stringify(list.body).includes('1470'), false);
    assert.equal((await post({ name: 'khun noi', pin: '1111' })).status, 409);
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
    const owner = await signInOwner();
    assert.equal((await put(owner.id, { name: 'Mali', role: 'staff' })).status, 400);
    assert.equal((await put(owner.id, { name: 'Mali', role: 'owner', active: false })).status, 400);
    await post({ name: 'Somchai', role: 'owner', pin: '1357' });
    assert.equal((await put(owner.id, { name: 'Mali', role: 'staff' })).status, 200);
  });
});
