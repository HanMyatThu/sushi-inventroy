import { Router } from 'express';
import { validateDelivery } from '@sushi/shared';

export function deliveriesRouter({ deliveries, ingredients, suppliers }) {
  const router = Router();

  router.get('/', (req, res) => {
    const asked = Number.parseInt(req.query.limit, 10);
    const limit = Number.isNaN(asked) ? 50 : Math.min(Math.max(asked, 1), 200);
    res.json(deliveries.list({ limit }));
  });

  router.get('/:id', (req, res) => {
    const delivery = deliveries.get(req.params.id);
    if (!delivery) return res.status(404).json({ error: 'Delivery not found' });
    return res.json(delivery);
  });

  router.post('/', (req, res) => {
    const { value, errors } = validateDelivery(req.body);
    if (!value) return res.status(400).json({ error: 'Invalid delivery', fields: errors });

    if (value.supplierId && !suppliers.get(value.supplierId)) {
      return res
        .status(400)
        .json({ error: 'Invalid delivery', fields: { supplierId: 'This supplier no longer exists.' } });
    }
    const known = new Set(ingredients.list().map((item) => item.id));
    const unknown = value.lines.filter((line) => !known.has(line.ingredientId));
    if (unknown.length) {
      const lineErrors = Object.fromEntries(
        unknown.map((line) => [line.ingredientId, 'This ingredient no longer exists.']),
      );
      return res.status(400).json({ error: 'Invalid delivery', fields: { lineErrors } });
    }
    return res.status(201).json(deliveries.create(value));
  });

  return router;
}
