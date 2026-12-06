import { Router } from 'express';
import { suggestedOrder } from '@sushi/shared';

// Everything counted below its minimum, with a suggested amount to order,
// grouped by usual supplier (null for ingredients without one).
export function shoppingRouter({ stock, ingredients, suppliers }) {
  const router = Router();

  router.get('/', (_req, res) => {
    const byId = new Map(ingredients.list().map((item) => [item.id, item]));
    const supplierById = new Map(suppliers.list().map((s) => [s.id, s]));
    const groups = new Map();

    for (const level of stock.current()) {
      if (!level.low) continue;
      const item = byId.get(level.ingredientId);
      const supplierId = item.supplierId ?? null;
      if (!groups.has(supplierId)) {
        const supplier = supplierById.get(supplierId);
        groups.set(supplierId, {
          supplierId,
          supplierName: supplier?.name ?? null,
          phone: supplier?.phone ?? '',
          items: [],
        });
      }
      groups.get(supplierId).items.push({
        ingredientId: item.id,
        name: item.name,
        unit: item.unit,
        quantity: level.quantity,
        minLevel: item.minLevel,
        suggested: suggestedOrder(item.minLevel, level.quantity, item.unit),
      });
    }

    const list = [...groups.values()];
    for (const group of list) group.items.sort((a, b) => a.name.localeCompare(b.name));
    // Named suppliers alphabetically, "no supplier" last.
    list.sort((a, b) => (a.supplierName ?? '￿').localeCompare(b.supplierName ?? '￿'));
    res.json(list);
  });

  return router;
}
