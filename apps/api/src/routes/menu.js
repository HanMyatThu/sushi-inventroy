import { Router } from 'express';
import { validateMenuItem, validateRecipe } from '@sushi/shared';
import { requireOwner } from '../auth.js';

const invalid = (res, fields, status = 400) => res.status(status).json({ error: 'Invalid menu item', fields });
const duplicateName = { name: 'A dish with this name already exists.' };

export function menuRouter({ menu, ingredients }) {
  const router = Router();

  // Each dish carries its recipe lines, so the list can show food cost.
  router.get('/', (_req, res) => {
    const recipes = menu.allRecipes();
    res.json(menu.list().map((item) => ({ ...item, recipe: recipes.get(item.id) ?? [] })));
  });

  router.get('/:id', (req, res) => {
    const item = menu.get(req.params.id);
    if (!item) return res.status(404).json({ error: 'Menu item not found' });
    return res.json({ ...item, recipe: menu.recipe(item.id) });
  });

  // Replaces the whole recipe of a dish.
  router.put('/:id/recipe', (req, res) => {
    if (!menu.get(req.params.id)) return res.status(404).json({ error: 'Menu item not found' });
    const { value, errors } = validateRecipe(req.body?.lines);
    if (!value) return res.status(400).json({ error: 'Invalid recipe', fields: errors });
    const unknown = value.filter((line) => !ingredients.get(line.ingredientId));
    if (unknown.length) {
      const fields = Object.fromEntries(unknown.map((l) => [l.ingredientId, 'This ingredient no longer exists.']));
      return res.status(400).json({ error: 'Invalid recipe', fields });
    }
    return res.json(menu.setRecipe(req.params.id, value));
  });

  // Prices are the owner's call; staff can still fix a recipe.
  router.post('/', requireOwner, (req, res) => {
    const { value, errors } = validateMenuItem(req.body);
    if (!value) return invalid(res, errors);
    if (menu.findIdByName(value.name)) return invalid(res, duplicateName, 409);
    return res.status(201).json(menu.create(value));
  });

  router.put('/:id', requireOwner, (req, res) => {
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
