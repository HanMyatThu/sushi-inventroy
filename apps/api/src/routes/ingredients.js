import { Router } from 'express';
import { validateIngredient } from '@sushi/shared';

// Two ingredients with the same name would make counts confusing.
function nameTaken(store, name, exceptId) {
  const lower = name.toLowerCase();
  return store.list().some((item) => item.id !== exceptId && item.name.toLowerCase() === lower);
}

const duplicate = (res) =>
  res
    .status(409)
    .json({ error: 'Invalid ingredient', fields: { name: 'An ingredient with this name already exists.' } });

const unknownSupplier = (res) =>
  res.status(400).json({ error: 'Invalid ingredient', fields: { supplierId: 'This supplier no longer exists.' } });

export function ingredientsRouter(store, suppliers) {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(store.list());
  });

  router.get('/:id', (req, res) => {
    const item = store.get(req.params.id);
    if (!item) return res.status(404).json({ error: 'Ingredient not found' });
    return res.json(item);
  });

  router.post('/', (req, res) => {
    const { value, errors } = validateIngredient(req.body);
    if (!value) return res.status(400).json({ error: 'Invalid ingredient', fields: errors });
    if (nameTaken(store, value.name)) return duplicate(res);
    if (value.supplierId && !suppliers.get(value.supplierId)) return unknownSupplier(res);
    return res.status(201).json(store.create(value));
  });

  router.put('/:id', (req, res) => {
    const { value, errors } = validateIngredient(req.body);
    if (!value) return res.status(400).json({ error: 'Invalid ingredient', fields: errors });
    if (nameTaken(store, value.name, req.params.id)) return duplicate(res);
    if (value.supplierId && !suppliers.get(value.supplierId)) return unknownSupplier(res);
    const item = store.update(req.params.id, value);
    if (!item) return res.status(404).json({ error: 'Ingredient not found' });
    return res.json(item);
  });

  router.delete('/:id', (req, res) => {
    if (!store.remove(req.params.id)) return res.status(404).json({ error: 'Ingredient not found' });
    return res.status(204).end();
  });

  return router;
}
