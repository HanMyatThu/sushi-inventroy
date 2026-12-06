import { after, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';

describe('expiring API', () => {
  let server;
  let salmon;
  let tuna;
  let rice;

  beforeEach(async () => {
    await server?.close();
    server = await startServer();
    const add = (body) => server.request('/api/ingredients', { method: 'POST', body }).then((r) => r.body);
    salmon = await add({ name: 'Salmon', category: 'fish', unit: 'kg' });
    tuna = await add({ name: 'Tuna', category: 'fish', unit: 'kg' });
    rice = await add({ name: 'Rice', category: 'rice', unit: 'bag' });
  });
  after(() => server.close());

  const deliver = (lines) => server.request('/api/deliveries', { method: 'POST', body: { lines } });
  const expiring = (today) => server.request(`/api/expiring?today=${today}`).then((r) => r.body);

  test('lists items by use-by date with their bucket', async () => {
    await deliver([
      { ingredientId: salmon.id, quantity: 4, expiresOn: '2026-12-07' },
      { ingredientId: tuna.id, quantity: 2, expiresOn: '2026-12-06' },
      { ingredientId: rice.id, quantity: 2, expiresOn: '2027-06-01' },
    ]);
    const list = await expiring('2026-12-06');
    assert.deepEqual(
      list.map((i) => [i.name, i.bucket]),
      [
        ['Tuna', 'today'],
        ['Salmon', 'tomorrow'],
      ],
    );
  });

  test('shows items just past their use-by, but not long gone', async () => {
    await deliver([
      { ingredientId: salmon.id, quantity: 1, expiresOn: '2026-12-04' },
      { ingredientId: tuna.id, quantity: 1, expiresOn: '2026-11-20' },
    ]);
    const list = await expiring('2026-12-06');
    assert.deepEqual(
      list.map((i) => [i.name, i.bucket]),
      [['Salmon', 'expired']],
    );
  });

  test('leaves out ingredients with no stock left', async () => {
    await deliver([{ ingredientId: salmon.id, quantity: 2, expiresOn: '2026-12-07' }]);
    await server.request('/api/waste', {
      method: 'POST',
      body: { ingredientId: salmon.id, quantity: 2, reason: 'expired' },
    });
    assert.deepEqual(await expiring('2026-12-06'), []);
  });
});
