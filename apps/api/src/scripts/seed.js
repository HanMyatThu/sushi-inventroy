import { config } from '../config.js';
import { seedIngredients } from '../db/seed.js';
import { createStores } from '../store/index.js';

const { stores, db } = createStores({ ...config, store: 'sqlite' });
const added = seedIngredients(stores.ingredients);
console.log(`Added ${added} sample ingredients to ${config.databasePath}`);
db.close();
