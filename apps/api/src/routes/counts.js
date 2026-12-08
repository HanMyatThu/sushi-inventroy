import { Router } from 'express';
import { STORAGE_AREAS, validateCount } from '@sushi/shared';

const areaIds = STORAGE_AREAS.map((area) => area.id);

export function countsRouter({ counts, ingredients, variance }) {
  const router = Router();

  // Newest first. ?limit= caps the list (1 to 200, default 50).
  router.get('/', (req, res) => {
    const asked = Number.parseInt(req.query.limit, 10);
    const limit = Number.isNaN(asked) ? 50 : Math.min(Math.max(asked, 1), 200);
    res.json(counts.list({ limit }));
  });

  router.get('/:id', (req, res) => {
    const count = counts.get(req.params.id);
    if (!count) return res.status(404).json({ error: 'Count not found' });
    return res.json(count);
  });

  // Expected against counted for every line of this count.
  router.get('/:id/variance', (req, res) => {
    const report = variance.forCount(req.params.id);
    if (!report) return res.status(404).json({ error: 'Count not found' });
    return res.json(report);
  });

  router.post('/', (req, res) => {
    const { value, errors } = validateCount(req.body, { areaIds });
    if (!value) return res.status(400).json({ error: 'Invalid count', fields: errors });

    const known = new Set(ingredients.list().map((item) => item.id));
    const unknown = value.lines.filter((line) => !known.has(line.ingredientId));
    if (unknown.length) {
      const lineErrors = Object.fromEntries(
        unknown.map((line) => [line.ingredientId, 'This ingredient no longer exists.']),
      );
      return res.status(400).json({ error: 'Invalid count', fields: { lineErrors } });
    }
    return res.status(201).json(counts.create(value));
  });

  return router;
}
