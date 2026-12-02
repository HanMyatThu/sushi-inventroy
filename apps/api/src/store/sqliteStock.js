import { isLowStock } from '@sushi/shared';

// Current stock per ingredient: the quantity from its most recent count.
// Deliveries and waste after that count will adjust it once they exist.
export function createSqliteStockStore(db) {
  const latest = db.prepare(`
    SELECT i.id, i.min_level,
      (SELECT l.quantity FROM count_lines l JOIN counts c ON c.id = l.count_id
        WHERE l.ingredient_id = i.id ORDER BY c.counted_at DESC, c.rowid DESC LIMIT 1) AS quantity,
      (SELECT c.counted_at FROM count_lines l JOIN counts c ON c.id = l.count_id
        WHERE l.ingredient_id = i.id ORDER BY c.counted_at DESC, c.rowid DESC LIMIT 1) AS counted_at
    FROM ingredients i
  `);

  return {
    current() {
      return latest.all().map((row) => ({
        ingredientId: row.id,
        quantity: row.quantity,
        countedAt: row.counted_at,
        low: isLowStock(row.min_level, row.quantity),
      }));
    },
  };
}
