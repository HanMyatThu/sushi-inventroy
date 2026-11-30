import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apiBase } from '../src/lib/apiBase.js';

test('uses the same origin in the browser', () => {
  assert.equal(apiBase({}), '');
  assert.equal(apiBase(undefined), '');
});

test('uses the server address given by the desktop app', () => {
  assert.equal(apiBase({ sushiDesktop: { apiUrl: 'https://stock.example.com/' } }), 'https://stock.example.com');
});
