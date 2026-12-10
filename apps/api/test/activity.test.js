import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';

describe('activity log', () => {
  let server;
  let owner;
  let noi;
  before(async () => {
    server = await startServer();
    const setup = await server.request('/api/auth/setup', { method: 'POST', body: { name: 'Mali', pin: '2580' } });
    owner = { cookie: setup.headers.get('set-cookie').split(';')[0] };
    const person = await call(owner, '/api/staff', 'POST', { name: 'Noi', pin: '1234' });
    const login = await server.request('/api/auth/login', {
      method: 'POST',
      body: { staffId: person.body.id, pin: '1234' },
    });
    noi = { authorization: `Bearer ${login.body.token}`, id: person.body.id };

    const salmon = (await call(owner, '/api/ingredients', 'POST', { name: 'Salmon', category: 'fish', unit: 'kg' }))
      .body;
    await call(noi, '/api/counts', 'POST', { lines: [{ ingredientId: salmon.id, quantity: 3 }] });
    const waste = await call(noi, '/api/waste', 'POST', { ingredientId: salmon.id, quantity: 0.4, reason: 'expired' });
    await call(noi, `/api/waste/${waste.body.id}`, 'DELETE'); // refused: staff cannot delete
    await call(owner, `/api/waste/${waste.body.id}`, 'DELETE');
  });
  after(() => server.close());

  function call(who, path, method = 'GET', body) {
    const { id, ...headers } = who;
    return server.request(path, { method, body, headers });
  }

  test('records who did what, newest first', async () => {
    const { body } = await call(owner, '/api/activity');
    assert.deepEqual(body.map((e) => [e.staffName, e.summary]).slice(0, 4), [
      ['Mali', 'Removed waste entry: Salmon'],
      ['Noi', 'Threw away 0.4 kg Salmon (Expired)'],
      ['Noi', 'Counted 1 item'],
      ['Mali', 'Added ingredient Salmon'],
    ]);
    assert.ok(body.some((e) => e.summary === 'Noi signed in'));
    assert.equal(
      body.some((e) => e.summary.includes('1234')),
      false,
    );
  });

  test('filters by type and person, and pages with before', async () => {
    const waste = (await call(owner, '/api/activity?type=waste')).body;
    assert.equal(waste.length, 2);
    const byNoi = (await call(owner, `/api/activity?staffId=${noi.id}`)).body;
    assert.ok(byNoi.every((e) => e.staffName === 'Noi'));
    const first = (await call(owner, '/api/activity?limit=1')).body;
    const next = (await call(owner, `/api/activity?limit=1&before=${first[0].id}`)).body;
    assert.ok(next[0].id < first[0].id);
    assert.equal((await call(owner, '/api/activity?type=nope')).status, 400);
  });

  test('only the owner can read it', async () => {
    assert.equal((await call(noi, '/api/activity')).status, 403);
  });
});
