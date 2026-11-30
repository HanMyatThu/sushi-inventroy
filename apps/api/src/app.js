import cors from 'cors';
import express from 'express';

export function createApp() {
  const app = express();
  // The desktop app loads the UI from a file, so the API has to accept other origins.
  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  return app;
}
