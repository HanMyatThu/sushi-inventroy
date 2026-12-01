import { test } from 'node:test';
import assert from 'node:assert/strict';
import { searchIngredients } from '../src/lib/searchIngredients.js';

const items = [{ name: 'Salmon (fresh)' }, { name: 'Tuna (akami)' }, { name: 'Saké' }, { name: 'Smoked salmon' }];
const names = (list) => list.map((item) => item.name);

test('returns everything for an empty query', () => {
  assert.equal(searchIngredients(items, '  ').length, 4);
  assert.equal(searchIngredients(items, undefined).length, 4);
});

test('matches part of a name, ignoring case', () => {
  assert.deepEqual(names(searchIngredients(items, 'SALM')), ['Salmon (fresh)', 'Smoked salmon']);
});

test('ignores accents', () => {
  assert.deepEqual(names(searchIngredients(items, 'sake')), ['Saké']);
});

test('needs every word to match', () => {
  assert.deepEqual(names(searchIngredients(items, 'salmon smoked')), ['Smoked salmon']);
});
