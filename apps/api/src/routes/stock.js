import { Router } from 'express';

export function stockRouter(stock) {
  const router = Router();

  // One entry per ingredient: { ingredientId, quantity, countedAt, low }.
  // quantity and countedAt are null for ingredients that were never counted.
  router.get('/', (_req, res) => {
    res.json(stock.current());
  });

  return router;
}
