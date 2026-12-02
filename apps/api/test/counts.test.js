import { after, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';

describe('counts API', () => {
  let server;
  let salmon;
  let rice;

  beforeEach(async () => {
    await server?.close();
    server = await startServer();
    const add = (body) => server.request('/api/ingredients', { method: 'POST', body }).then((res) => res.body);
    salmon = await add({ name: 'Salmon', category: 'fish', unit: 'kg', minLevel: 3 });
    rice = await add({ name: 'Sushi rice', category: 'rice', unit: 'bag', minLevel: 2 });
  });
  after(() => server.close());

  test('saves a count and returns it with its lines', async () => {
    const res = await server.request('/api/counts', {
      method: 'POST',
      body: {
        note: 'Morning',
        lines: [
          { ingredientId: salmon.id, quantity: 2.5 },
          { ingredientId: rice.id, quantity: 4 },
        ],
      },
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.note, 'Morning');
    assert.equal(res.body.lineCount, 2);
    assert.deepEqual(
      res.body.lines.map((line) => [line.name, line.quantity, line.unit]),
      [
        ['Salmon', 2.5, 'kg'],
        ['Sushi rice', 4, 'bag'],
      ],
    );

    const read = await server.request(`/api/counts/${res.body.id}`);
    assert.deepEqual(read.body, res.body);
  });

  test('keeps the history, newest first', async () => {
    const post = (quantity) =>
      server.request('/api/counts', { method: 'POST', body: { lines: [{ ingredientId: salmon.id, quantity }] } });
    const first = await post(5);
    const second = await post(3);
    const list = await server.request('/api/counts');
    assert.deepEqual(
      list.body.map((count) => count.id),
      [second.body.id, first.body.id],
    );
    assert.equal(list.body[0].lineCount, 1);
    assert.equal(list.body[0].lines, undefined);
  });

  test('rejects an invalid count', async () => {
    const res = await server.request('/api/counts', { method: 'POST', body: { lines: [] } });
    assert.equal(res.status, 400);
    assert.ok(res.body.fields.lines);
  });

  test('rejects ingredients that do not exist', async () => {
    const res = await server.request('/api/counts', {
      method: 'POST',
      body: { lines: [{ ingredientId: 'gone', quantity: 1 }] },
    });
    assert.equal(res.status, 400);
    assert.ok(res.body.fields.lineErrors.gone);
  });

  test('answers 404 for an unknown count', async () => {
    assert.equal((await server.request('/api/counts/nope')).status, 404);
  });
});

describe('storage areas', () => {
  let server;
  beforeEach(async () => {
    await server?.close();
    server = await startServer();
  });
  after(() => server.close());

  test('ingredients keep their area, defaulting from the category', async () => {
    const add = (body) => server.request('/api/ingredients', { method: 'POST', body });
    const salmon = await add({ name: 'Salmon', category: 'fish', unit: 'kg' });
    const ebi = await add({ name: 'Ebi', category: 'fish', unit: 'pack', area: 'freezer' });
    assert.equal(salmon.body.area, 'fridge');
    assert.equal(ebi.body.area, 'freezer');
    assert.equal((await add({ name: 'X', category: 'fish', unit: 'kg', area: 'roof' })).status, 400);
  });

  test('a count remembers which area it covered', async () => {
    const { body: salmon } = await server.request('/api/ingredients', {
      method: 'POST',
      body: { name: 'Salmon', category: 'fish', unit: 'kg' },
    });
    const ok = await server.request('/api/counts', {
      method: 'POST',
      body: { area: 'fridge', lines: [{ ingredientId: salmon.id, quantity: 1 }] },
    });
    assert.equal(ok.body.area, 'fridge');
    const bad = await server.request('/api/counts', {
      method: 'POST',
      body: { area: 'roof', lines: [{ ingredientId: salmon.id, quantity: 1 }] },
    });
    assert.equal(bad.status, 400);
  });
});

describe('count history edge cases', () => {
  let server;
  let salmon;
  let rice;

  beforeEach(async () => {
    await server?.close();
    server = await startServer();
    const add = (body) => server.request('/api/ingredients', { method: 'POST', body }).then((res) => res.body);
    salmon = await add({ name: 'Salmon', category: 'fish', unit: 'kg', minLevel: 3 });
    rice = await add({ name: 'Sushi rice', category: 'rice', unit: 'bag', minLevel: 2 });
  });
  after(() => server.close());

  const post = (lines, extra = {}) => server.request('/api/counts', { method: 'POST', body: { ...extra, lines } });

  test('deleting an ingredient removes it from past counts but keeps the counts', async () => {
    const { body: count } = await post([
      { ingredientId: salmon.id, quantity: 2 },
      { ingredientId: rice.id, quantity: 3 },
    ]);
    await server.request(`/api/ingredients/${salmon.id}`, { method: 'DELETE' });

    const read = await server.request(`/api/counts/${count.id}`);
    assert.equal(read.body.lineCount, 1);
    assert.deepEqual(
      read.body.lines.map((line) => line.name),
      ['Sushi rice'],
    );
    const stock = (await server.request('/api/stock')).body;
    assert.deepEqual(
      stock.map((row) => row.ingredientId),
      [rice.id],
    );
  });

  test('limits the history list', async () => {
    for (let i = 0; i < 3; i += 1) await post([{ ingredientId: rice.id, quantity: i }]);
    assert.equal((await server.request('/api/counts?limit=2')).body.length, 2);
    assert.equal((await server.request('/api/counts?limit=0')).body.length, 1);
    assert.equal((await server.request('/api/counts?limit=abc')).body.length, 3);
  });

  test('stores rounded quantities', async () => {
    const { body } = await post([{ ingredientId: salmon.id, quantity: 0.1 + 0.2 }]);
    assert.equal(body.lines[0].quantity, 0.3);
  });

  test('a zero count is a real count, not missing', async () => {
    await post([{ ingredientId: salmon.id, quantity: 0 }]);
    const row = (await server.request('/api/stock')).body.find((r) => r.ingredientId === salmon.id);
    assert.equal(row.quantity, 0);
    assert.equal(row.low, true);
  });

  test('does not save anything when one line is bad', async () => {
    const res = await post([
      { ingredientId: salmon.id, quantity: 1 },
      { ingredientId: rice.id, quantity: -2 },
    ]);
    assert.equal(res.status, 400);
    assert.ok(res.body.fields.lineErrors[rice.id]);
    assert.deepEqual((await server.request('/api/counts')).body, []);
  });

  test('keeps the note', async () => {
    const { body } = await post([{ ingredientId: rice.id, quantity: 1 }], { note: 'Before dinner service' });
    assert.equal(body.note, 'Before dinner service');
    assert.equal((await server.request('/api/counts')).body[0].note, 'Before dinner service');
  });
});
