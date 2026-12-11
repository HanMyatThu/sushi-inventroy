const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { normalizeApiUrl, readSettings, writeSettings } = require('../src/settings.cjs');
const { resolveApiUrl } = require('../src/config.cjs');

test('tidies the server address someone typed', () => {
  assert.deepEqual(normalizeApiUrl(' 192.168.1.20:4000/ '), { value: 'http://192.168.1.20:4000' });
  assert.deepEqual(normalizeApiUrl('https://stock.example.com'), { value: 'https://stock.example.com' });
  assert.ok(normalizeApiUrl('').error);
  assert.ok(normalizeApiUrl('ftp://files.example.com').error);
  assert.ok(normalizeApiUrl('http://bad host').error);
});

test('reads defaults from a missing or broken file, and saves settings', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sushi-settings-'));
  const file = path.join(dir, 'nested', 'settings.json');
  assert.deepEqual(readSettings(file), { apiUrl: null, bounds: null });
  writeSettings(file, { apiUrl: 'http://192.168.1.20:4000' });
  assert.equal(readSettings(file).apiUrl, 'http://192.168.1.20:4000');
  fs.writeFileSync(file, '{ not json');
  assert.equal(readSettings(file).apiUrl, null);
});

test('the environment wins over the saved address', () => {
  assert.equal(resolveApiUrl({}, 'http://192.168.1.20:4000'), 'http://192.168.1.20:4000');
  assert.equal(
    resolveApiUrl({ SUSHI_API_URL: 'http://localhost:9000' }, 'http://192.168.1.20:4000'),
    'http://localhost:9000',
  );
});
