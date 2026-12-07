import { Router } from 'express';

export function costsRouter(costs) {
  const router = Router();

  // Only ingredients with at least one priced delivery are listed. Money is in satang.
  router.get('/', (_req, res) => {
    res.json(costs.current());
  });

  return router;
}
