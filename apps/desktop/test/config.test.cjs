const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {
  DEFAULT_API_URL,
  apiUrlArgument,
  readApiUrlArgument,
  resolveApiUrl,
  resolveWebEntry,
} = require('../src/config.cjs');

test('loads the Vite dev server when SUSHI_WEB_URL is set', () => {
  assert.deepEqual(resolveWebEntry({ SUSHI_WEB_URL: 'http://localhost:5173' }, []), { url: 'http://localhost:5173' });
});

test('loads the dev server given on the command line', () => {
  assert.deepEqual(resolveWebEntry({}, ['electron', '.', '--dev-server=http://localhost:5173']), {
    url: 'http://localhost:5173',
  });
});

test('loads the web build from disk by default', () => {
  const { file } = resolveWebEntry({}, []);
  assert.equal(path.basename(file), 'index.html');
  assert.ok(file.includes(path.join('web', 'dist')));
});

test('uses the local API unless SUSHI_API_URL is set', () => {
  assert.equal(resolveApiUrl({}), DEFAULT_API_URL);
  assert.equal(resolveApiUrl({ SUSHI_API_URL: 'https://stock.example.com/' }), 'https://stock.example.com');
});

test('passes the API address through a command-line argument', () => {
  const argv = ['electron', apiUrlArgument('https://stock.example.com')];
  assert.equal(readApiUrlArgument(argv), 'https://stock.example.com');
  assert.equal(readApiUrlArgument(['electron']), DEFAULT_API_URL);
});

test('an installed app loads the web build from its resources folder', () => {
  const { file } = resolveWebEntry({}, [], path.join('C:', 'Program Files', 'Sushi Inventory', 'resources'));
  assert.equal(file, path.join('C:', 'Program Files', 'Sushi Inventory', 'resources', 'web', 'index.html'));
});
