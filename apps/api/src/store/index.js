import { setupDatabase } from '../db/index.js';
import { createSqliteIngredientStore } from './sqliteIngredients.js';

// Every store lives in one SQLite database, so counts and deliveries can point
// at ingredients with foreign keys. STORE=memory uses a throwaway in-memory
// database with the same schema.
export function createStores(config = { store: 'memory' }) {
  const db = setupDatabase(config.store === 'memory' ? ':memory:' : config.databasePath);
  return {
    stores: {
      ingredients: createSqliteIngredientStore(db),
    },
    db,
  };
}
