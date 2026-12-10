import cors from 'cors';
import express from 'express';
import { activityLogger } from './activity.js';
import { authenticate, ownerDeletesOnly, requireOwner } from './auth.js';
import { activityRouter } from './routes/activity.js';
import { authRouter } from './routes/auth.js';
import { costsRouter } from './routes/costs.js';
import { countsRouter } from './routes/counts.js';
import { deliveriesRouter } from './routes/deliveries.js';
import { expiryRouter } from './routes/expiry.js';
import { ingredientsRouter } from './routes/ingredients.js';
import { menuRouter } from './routes/menu.js';
import { reportsRouter } from './routes/reports.js';
import { salesRouter } from './routes/sales.js';
import { shoppingRouter } from './routes/shopping.js';
import { staffRouter } from './routes/staff.js';
import { stockRouter } from './routes/stock.js';
import { suppliersRouter } from './routes/suppliers.js';
import { wasteRouter } from './routes/waste.js';
import { createStores } from './store/index.js';

// Pass the stores from createStores(); without them the app uses a fresh in-memory database.
export function createApp(stores = createStores().stores) {
  const {
    ingredients,
    counts,
    stock,
    expiry,
    costs,
    suppliers,
    deliveries,
    waste,
    menu,
    sales,
    variance,
    reports,
    staff,
    sessions,
    activity,
  } = stores;
  const app = express();
  // The desktop app loads the UI from a file, so the API has to accept other origins.
  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.use('/api/auth', authRouter({ staff, sessions, activity }));
  app.use('/api', authenticate({ staff, sessions }), ownerDeletesOnly);
  app.use(
    '/api',
    activityLogger({
      activity,
      lookup: {
        ingredient: ingredients.get,
        supplier: suppliers.get,
        menu: menu.get,
        waste: waste.get,
        staff: staff.get,
      },
    }),
  );

  app.use('/api/ingredients', ingredientsRouter(ingredients, suppliers));
  app.use('/api/counts', countsRouter({ counts, ingredients, variance }));
  app.use('/api/stock', stockRouter(stock));
  app.use('/api/costs', costsRouter(costs));
  app.use('/api/expiring', expiryRouter(expiry));
  app.use('/api/shopping-list', shoppingRouter({ stock, ingredients, suppliers }));
  app.use('/api/suppliers', suppliersRouter(suppliers));
  app.use('/api/deliveries', deliveriesRouter({ deliveries, ingredients, suppliers }));
  app.use('/api/waste', wasteRouter({ waste, ingredients }));
  app.use('/api/menu', menuRouter({ menu, ingredients }));
  app.use('/api/sales', salesRouter({ sales, menu }));
  app.use('/api/reports', reportsRouter(reports));
  app.use('/api/staff', requireOwner, staffRouter(staff, sessions));
  app.use('/api/activity', requireOwner, activityRouter(activity));

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  return app;
}
