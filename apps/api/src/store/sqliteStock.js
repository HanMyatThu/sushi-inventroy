import { isLowStock, roundQuantity } from '@sushi/shared';

// Current stock per ingredient: the quantity from its most recent count, plus
// everything delivered after that count. An ingredient that was never counted
// starts from zero once something is delivered; with neither, it is unknown (null).
// Waste logged after the count, and ingredients used by sales logged after
// it (from the recipes), are taken off, never below zero.
export function createSqliteStockStore(db) {
  const rows = db.prepare(`
    WITH last AS (
      SELECT l.ingredient_id, l.quantity, c.counted_at,
        ROW_NUMBER() OVER (PARTITION BY l.ingredient_id ORDER BY c.counted_at DESC, c.rowid DESC) AS rn
      FROM count_lines l JOIN counts c ON c.id = l.count_id
    )
    SELECT i.id, i.min_level, last.quantity AS counted, last.counted_at,
      (SELECT sum(dl.quantity) FROM delivery_lines dl JOIN deliveries d ON d.id = dl.delivery_id
        WHERE dl.ingredient_id = i.id AND (last.counted_at IS NULL OR d.delivered_at > last.counted_at)) AS delivered,
      (SELECT sum(w.quantity) FROM waste w
        WHERE w.ingredient_id = i.id AND (last.counted_at IS NULL OR w.wasted_at > last.counted_at)) AS wasted,
      (SELECT sum(u.quantity) FROM sales_usage u JOIN sales_days sd ON sd.sold_on = u.sold_on
        WHERE u.ingredient_id = i.id AND (last.counted_at IS NULL OR sd.recorded_at > last.counted_at)) AS sold
    FROM ingredients i
    LEFT JOIN last ON last.ingredient_id = i.id AND last.rn = 1
  `);

  return {
    current() {
      return rows.all().map((row) => {
        const quantity =
          row.counted === null && row.delivered === null && row.wasted === null && row.sold === null
            ? null
            : Math.max(
                0,
                roundQuantity((row.counted ?? 0) + (row.delivered ?? 0) - (row.wasted ?? 0) - (row.sold ?? 0)),
              );
        return {
          ingredientId: row.id,
          quantity,
          countedAt: row.counted_at,
          deliveredSinceCount: row.delivered ?? 0,
          wastedSinceCount: row.wasted ?? 0,
          soldSinceCount: roundQuantity(row.sold ?? 0),
          low: isLowStock(row.min_level, quantity),
        };
      });
    },
  };
}
