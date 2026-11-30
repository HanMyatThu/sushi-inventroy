import cors from 'cors';
import express from 'express';
import { ingredientsRouter } from './routes/ingredients.js';
import { createMemoryIngredientStore } from './store/memoryIngredients.js';

export function createApp({ ingredients = createMemoryIngredientStore() } = {}) {
  const app = express();
  // The desktop app loads the UI from a file, so the API has to accept other origins.
  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/ingredients', ingredientsRouter(ingredients));

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  return app;
}
