import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { startServer } from './helpers.js';
import { createStores } from '../src/store/index.js';

describe('serving the web app', () => {
  let server;
  before(async () => {
    const dist = fs.mkdtempSync(path.join(os.tmpdir(), 'sushi-web-'));
    fs.mkdirSync(path.join(dist, 'assets'));
    fs.writeFileSync(path.join(dist, 'index.html'), '<!doctype html><title>Sushi Inventory</title>');
    fs.writeFileSync(path.join(dist, 'assets', 'app-1a2b.js'), 'console.log(1)');
    server = await startServer(createStores().stores, { webDist: dist });
  });
  after(() => server.close());

  const get = (p) => fetch(server.url + p);

  test('serves index.html at the root, never cached', async () => {
    const res = await get('/');
    assert.equal(res.status, 200);
    assert.match(await res.text(), /Sushi Inventory/);
    assert.equal(res.headers.get('cache-control'), 'no-cache');
  });

  test('serves hashed assets with a long cache, and 404s missing ones', async () => {
    const res = await get('/assets/app-1a2b.js');
    assert.equal(res.status, 200);
    assert.match(res.headers.get('cache-control'), /immutable/);
    assert.equal((await get('/assets/missing.js')).status, 404);
  });

  test('keeps the API working beside it', async () => {
    assert.equal((await get('/api/health')).status, 200);
    assert.equal((await get('/api/nope')).status, 404);
  });
});
