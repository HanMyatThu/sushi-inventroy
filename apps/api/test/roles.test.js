import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';

describe('owner and staff roles', () => {
  let server;
  let owner;
  let staff;
  let dish;
  let rice;
  before(async () => {
    server = await startServer();
    const setup = await server.request('/api/auth/setup', { method: 'POST', body: { name: 'Mali', pin: '2580' } });
    owner = { cookie: setup.headers.get('set-cookie').split(';')[0] };
    const as =
      (who) =>
      (path, method = 'GET', body) =>
        server.request(path, { method, body, headers: who });
    const noi = (await as(owner)('/api/staff', 'POST', { name: 'Noi', pin: '1234' })).body;
    const login = await server.request('/api/auth/login', { method: 'POST', body: { staffId: noi.id, pin: '1234' } });
    staff = { authorization: `Bearer ${login.body.token}` };
    dish = (await as(owner)('/api/menu', 'POST', { name: 'Nigiri', price: 9000 })).body;
    rice = (await as(owner)('/api/ingredients', 'POST', { name: 'Rice', category: 'rice', unit: 'kg' })).body;
  });
  after(() => server.close());

  const call = (who, path, method = 'GET', body) => server.request(path, { method, body, headers: who });

  test('staff do the daily work', async () => {
    assert.equal(
      (await call(staff, '/api/counts', 'POST', { lines: [{ ingredientId: rice.id, quantity: 4 }] })).status,
      201,
    );
    assert.equal(
      (await call(staff, '/api/waste', 'POST', { ingredientId: rice.id, quantity: 1, reason: 'dropped' })).status,
      201,
    );
    const recipe = await call(staff, `/api/menu/${dish.id}/recipe`, 'PUT', {
      lines: [{ ingredientId: rice.id, quantity: 0.04 }],
    });
    assert.equal(recipe.status, 200);
  });

  test('staff cannot change prices, delete, or manage staff', async () => {
    assert.equal((await call(staff, `/api/menu/${dish.id}`, 'PUT', { name: 'Nigiri', price: 1 })).status, 403);
    assert.equal((await call(staff, '/api/menu', 'POST', { name: 'Free roll', price: 0 })).status, 403);
    assert.equal((await call(staff, `/api/ingredients/${rice.id}`, 'DELETE')).status, 403);
    assert.equal((await call(staff, '/api/staff')).status, 403);
  });

  test('the owner can', async () => {
    assert.equal((await call(owner, `/api/menu/${dish.id}`, 'PUT', { name: 'Nigiri', price: 9500 })).status, 200);
    assert.equal((await call(owner, '/api/staff')).status, 200);
    assert.equal((await call(owner, `/api/menu/${dish.id}`, 'DELETE')).status, 204);
  });
});
