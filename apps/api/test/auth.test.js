import { after, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';

describe('sign in', () => {
  let server;
  beforeEach(async () => {
    await server?.close();
    server = await startServer();
  });
  after(() => server.close());

  const cookieOf = (res) => res.headers.get('set-cookie').split(';')[0];
  const setup = () => server.request('/api/auth/setup', { method: 'POST', body: { name: 'Mali', pin: '2580' } });

  test('is open until the first owner is set up', async () => {
    assert.equal((await server.request('/api/ingredients')).status, 200);
    assert.equal((await server.request('/api/auth/staff')).body.setup, true);
    const res = await setup();
    assert.equal(res.status, 200);
    assert.equal(res.body.staff.role, 'owner');
    assert.match(res.headers.get('set-cookie'), /HttpOnly; SameSite=Lax/);
    assert.equal((await server.request('/api/ingredients')).status, 401);
    assert.equal((await setup()).status, 409);
    assert.equal((await server.request('/api/health')).status, 200);
  });

  test('a session cookie or bearer token opens the API', async () => {
    const res = await setup();
    const cookie = cookieOf(res);
    assert.equal((await server.request('/api/ingredients', { headers: { cookie } })).status, 200);
    const bearer = { authorization: `Bearer ${res.body.token}` };
    assert.equal((await server.request('/api/auth/me', { headers: bearer })).body.staff.name, 'Mali');
    await server.request('/api/auth/logout', { method: 'POST', headers: { cookie } });
    assert.equal((await server.request('/api/ingredients', { headers: { cookie } })).status, 401);
  });

  test('signs in with name and PIN, and locks after five wrong PINs', async () => {
    const owner = (await setup()).body;
    const login = (pin) =>
      server.request('/api/auth/login', { method: 'POST', body: { staffId: owner.staff.id, pin } });
    assert.equal((await login('0000')).status, 401);
    assert.equal((await login('2580')).status, 200);
    for (let i = 0; i < 5; i += 1) await login('1111');
    assert.equal((await login('2580')).status, 429);
  });

  test('a new PIN signs that person out', async () => {
    const owner = await setup();
    const cookie = cookieOf(owner);
    const noi = (
      await server.request('/api/staff', {
        method: 'POST',
        headers: { cookie },
        body: { name: 'Noi', pin: '1234' },
      })
    ).body;
    const noiLogin = await server.request('/api/auth/login', {
      method: 'POST',
      body: { staffId: noi.id, pin: '1234' },
    });
    const noiCookie = cookieOf(noiLogin);
    assert.equal((await server.request('/api/stock', { headers: { cookie: noiCookie } })).status, 200);
    await server.request(`/api/staff/${noi.id}`, {
      method: 'PUT',
      headers: { cookie },
      body: { name: 'Noi', role: 'staff', pin: '4321' },
    });
    assert.equal((await server.request('/api/stock', { headers: { cookie: noiCookie } })).status, 401);
  });
});
