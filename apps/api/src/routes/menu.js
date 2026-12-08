import { Router } from 'express';
import { validateMenuItem } from '@sushi/shared';

const invalid = (res, fields, status = 400) => res.status(status).json({ error: 'Invalid menu item', fields });
const duplicateName = { name: 'A dish with this name already exists.' };

export function menuRouter({ menu }) {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(menu.list());
  });

  router.get('/:id', (req, res) => {
    const item = menu.get(req.params.id);
    if (!item) return res.status(404).json({ error: 'Menu item not found' });
    return res.json(item);
  });

  router.post('/', (req, res) => {
    const { value, errors } = validateMenuItem(req.body);
    if (!value) return invalid(res, errors);
    if (menu.findIdByName(value.name)) return invalid(res, duplicateName, 409);
    return res.status(201).json(menu.create(value));
  });

  router.put('/:id', (req, res) => {
    const { value, errors } = validateMenuItem(req.body);
    if (!value) return invalid(res, errors);
    const same = menu.findIdByName(value.name);
    if (same && same !== req.params.id) return invalid(res, duplicateName, 409);
    const item = menu.update(req.params.id, value);
    if (!item) return res.status(404).json({ error: 'Menu item not found' });
    return res.json(item);
  });

  router.delete('/:id', (req, res) => {
    if (!menu.remove(req.params.id)) return res.status(404).json({ error: 'Menu item not found' });
    return res.status(204).end();
  });

  return router;
}
