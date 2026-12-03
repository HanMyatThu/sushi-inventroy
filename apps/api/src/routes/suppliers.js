import { Router } from 'express';
import { validateSupplier } from '@sushi/shared';

const invalid = (res, fields, status = 400) => res.status(status).json({ error: 'Invalid supplier', fields });
const duplicateName = { name: 'A supplier with this name already exists.' };

export function suppliersRouter(store) {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(store.list());
  });

  router.get('/:id', (req, res) => {
    const supplier = store.get(req.params.id);
    if (!supplier) return res.status(404).json({ error: 'Supplier not found' });
    return res.json(supplier);
  });

  router.post('/', (req, res) => {
    const { value, errors } = validateSupplier(req.body);
    if (!value) return invalid(res, errors);
    if (store.findIdByName(value.name)) return invalid(res, duplicateName, 409);
    return res.status(201).json(store.create(value));
  });

  router.put('/:id', (req, res) => {
    const { value, errors } = validateSupplier(req.body);
    if (!value) return invalid(res, errors);
    const sameName = store.findIdByName(value.name);
    if (sameName && sameName !== req.params.id) return invalid(res, duplicateName, 409);
    const supplier = store.update(req.params.id, value);
    if (!supplier) return res.status(404).json({ error: 'Supplier not found' });
    return res.json(supplier);
  });

  router.delete('/:id', (req, res) => {
    if (!store.remove(req.params.id)) return res.status(404).json({ error: 'Supplier not found' });
    return res.status(204).end();
  });

  return router;
}
