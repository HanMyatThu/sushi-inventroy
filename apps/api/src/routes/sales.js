import { Router } from 'express';
import { isIsoDate, validateSales } from '@sushi/shared';

export function salesRouter({ sales, menu }) {
  const router = Router();

  router.get('/', (req, res) => {
    const asked = Number.parseInt(req.query.limit, 10);
    const limit = Number.isNaN(asked) ? 30 : Math.min(Math.max(asked, 1), 366);
    res.json(sales.list({ limit }));
  });

  router.get('/:date', (req, res) => {
    if (!isIsoDate(req.params.date)) return res.status(400).json({ error: 'Use a date like 2026-12-08' });
    const day = sales.get(req.params.date);
    if (!day) return res.status(404).json({ error: 'No sales logged for this day' });
    return res.json(day);
  });

  // Logging a day again replaces it, so a mistake is fixed by sending the day again.
  router.put('/:date', (req, res) => {
    const { value, errors } = validateSales({ ...req.body, soldOn: req.params.date });
    if (!value) return res.status(400).json({ error: 'Invalid sales', fields: errors });
    const unknown = value.lines.filter((line) => !menu.get(line.menuItemId));
    if (unknown.length) {
      const fields = Object.fromEntries(unknown.map((l) => [l.menuItemId, 'This dish is no longer on the menu.']));
      return res.status(400).json({ error: 'Invalid sales', fields });
    }
    return res.json(sales.record(value));
  });

  return router;
}
