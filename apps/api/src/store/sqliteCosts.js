import { averageUnitCost } from '@sushi/shared';

// How many recent priced deliveries the average looks at. Old prices fade out
// so the stock value follows what the restaurant pays now.
export const RECENT_PRICES = 5;

// Per ingredient: average cost over the last few priced deliveries, plus the
// latest and the one before it, so a price rise can be spotted.
export function createSqliteCostStore(db) {
  const priced = db.prepare(`
    SELECT dl.ingredient_id, dl.quantity, dl.unit_cost, d.delivered_at, s.name AS supplier_name
    FROM delivery_lines dl
    JOIN deliveries d ON d.id = dl.delivery_id
    LEFT JOIN suppliers s ON s.id = d.supplier_id
    WHERE dl.unit_cost IS NOT NULL
    ORDER BY dl.ingredient_id, d.delivered_at DESC, d.rowid DESC
  `);

  return {
    current() {
      const byIngredient = new Map();
      for (const row of priced.all()) {
        const list = byIngredient.get(row.ingredient_id) ?? [];
        if (list.length < RECENT_PRICES) list.push(row);
        byIngredient.set(row.ingredient_id, list);
      }
      return [...byIngredient.entries()].map(([ingredientId, rows]) => ({
        ingredientId,
        averageCost: averageUnitCost(rows.map((r) => ({ quantity: r.quantity, unitCost: r.unit_cost }))),
        lastCost: rows[0].unit_cost,
        lastSupplierName: rows[0].supplier_name,
        lastDeliveredAt: rows[0].delivered_at,
        previousCost: rows[1]?.unit_cost ?? null,
      }));
    },
  };
}
