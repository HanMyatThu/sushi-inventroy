import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateIngredient } from '@sushi/shared';
import { seedIngredients } from '../src/db/seed.js';
import { SEED_INGREDIENTS } from '../src/db/seedData.js';
import { createStores } from '../src/store/index.js';

const freshStore = () => createStores().stores.ingredients;

test('every sample ingredient is valid', () => {
  for (const item of SEED_INGREDIENTS) {
    assert.deepEqual(validateIngredient(item).errors, {}, item.name);
  }
});

test('seeding twice does not add duplicates', () => {
  const store = freshStore();
  assert.equal(seedIngredients(store), SEED_INGREDIENTS.length);
  assert.equal(seedIngredients(store), 0);
  assert.equal(store.list().length, SEED_INGREDIENTS.length);
});

test('keeps ingredients the owner already added', () => {
  const store = freshStore();
  store.create({ name: 'wasabi', category: 'sauces', unit: 'g', area: 'dry', supplierId: null, minLevel: 100 });
  seedIngredients(store);
  const wasabi = store.list().filter((item) => item.name.toLowerCase() === 'wasabi');
  assert.equal(wasabi.length, 1);
  assert.equal(wasabi[0].minLevel, 100);
});
