import { setupDatabase } from '../db/index.js';
import { createMemoryIngredientStore } from './memoryIngredients.js';
import { createSqliteIngredientStore } from './sqliteIngredients.js';

// Builds the stores named by config.store. Returns the database too (null in
// memory mode) so the caller can close it on shutdown.
export function createStores(config) {
  if (config.store === 'memory') {
    return { stores: { ingredients: createMemoryIngredientStore() }, db: null };
  }
  const db = setupDatabase(config.databasePath);
  return { stores: { ingredients: createSqliteIngredientStore(db) }, db };
}
