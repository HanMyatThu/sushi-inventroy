import { setupDatabase } from '../db/index.js';
import { createSqliteActivityStore } from './sqliteActivity.js';
import { createSqliteCostStore } from './sqliteCosts.js';
import { createSqliteCountStore } from './sqliteCounts.js';
import { createSqliteDeliveryStore } from './sqliteDeliveries.js';
import { createSqliteExpiryStore } from './sqliteExpiry.js';
import { createSqliteIngredientStore } from './sqliteIngredients.js';
import { createSqliteMenuStore } from './sqliteMenu.js';
import { createSqliteReportStore } from './sqliteReports.js';
import { createSqliteSalesStore } from './sqliteSales.js';
import { createSqliteSessionStore } from './sqliteSessions.js';
import { createSqliteStaffStore } from './sqliteStaff.js';
import { createSqliteStockStore } from './sqliteStock.js';
import { createSqliteSupplierStore } from './sqliteSuppliers.js';
import { createSqliteVarianceStore } from './sqliteVariance.js';
import { createSqliteWasteStore } from './sqliteWaste.js';

// Every store lives in one SQLite database, so counts and deliveries can point
// at ingredients with foreign keys. STORE=memory uses a throwaway in-memory
// database with the same schema.
export function createStores(config = { store: 'memory' }) {
  const db = setupDatabase(config.store === 'memory' ? ':memory:' : config.databasePath);
  const stock = createSqliteStockStore(db);
  const costs = createSqliteCostStore(db);
  const menu = createSqliteMenuStore(db);
  return {
    stores: {
      ingredients: createSqliteIngredientStore(db),
      counts: createSqliteCountStore(db),
      stock,
      expiry: createSqliteExpiryStore(db, stock),
      costs,
      suppliers: createSqliteSupplierStore(db),
      deliveries: createSqliteDeliveryStore(db),
      waste: createSqliteWasteStore(db, costs),
      menu,
      sales: createSqliteSalesStore(db, menu),
      variance: createSqliteVarianceStore(db, costs),
      reports: createSqliteReportStore(db, costs),
      staff: createSqliteStaffStore(db),
      sessions: createSqliteSessionStore(db),
      activity: createSqliteActivityStore(db),
    },
    db,
  };
}
