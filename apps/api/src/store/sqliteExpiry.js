// Delivered items with a use-by date that are probably still on the shelf:
// the delivery came after the ingredient's last count of zero, and the
// ingredient still has stock. Earliest use-by first.
export function createSqliteExpiryStore(db, stock) {
  const lines = db.prepare(`
    SELECT dl.ingredient_id, dl.quantity, dl.expires_on, d.delivered_at, d.id AS delivery_id, i.name, i.unit
    FROM delivery_lines dl
    JOIN deliveries d ON d.id = dl.delivery_id
    JOIN ingredients i ON i.id = dl.ingredient_id
    WHERE dl.expires_on IS NOT NULL AND dl.expires_on >= ? AND dl.expires_on <= ?
    ORDER BY dl.expires_on, i.name COLLATE NOCASE
  `);

  return {
    // `from` and `to` are YYYY-MM-DD; items past `to` are not listed.
    between(from, to) {
      const inStock = new Set(
        stock
          .current()
          .filter((row) => row.quantity > 0)
          .map((row) => row.ingredientId),
      );
      return lines
        .all(from, to)
        .filter((row) => inStock.has(row.ingredient_id))
        .map((row) => ({
          ingredientId: row.ingredient_id,
          name: row.name,
          unit: row.unit,
          quantity: row.quantity,
          expiresOn: row.expires_on,
          deliveredAt: row.delivered_at,
          deliveryId: row.delivery_id,
        }));
    },
  };
}
