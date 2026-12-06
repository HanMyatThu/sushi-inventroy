import { Router } from 'express';
import { validateWaste } from '@sushi/shared';

export function wasteRouter({ waste, ingredients }) {
  const router = Router();

  router.get('/', (req, res) => {
    const asked = Number.parseInt(req.query.limit, 10);
    const limit = Number.isNaN(asked) ? 50 : Math.min(Math.max(asked, 1), 200);
    res.json(waste.list({ limit }));
  });

  router.post('/', (req, res) => {
    const { value, errors } = validateWaste(req.body);
    if (!value) return res.status(400).json({ error: 'Invalid waste entry', fields: errors });
    if (!ingredients.get(value.ingredientId)) {
      return res
        .status(400)
        .json({ error: 'Invalid waste entry', fields: { ingredientId: 'This ingredient no longer exists.' } });
    }
    return res.status(201).json(waste.create(value));
  });

  router.delete('/:id', (req, res) => {
    if (!waste.remove(req.params.id)) return res.status(404).json({ error: 'Waste entry not found' });
    return res.status(204).end();
  });

  return router;
}
