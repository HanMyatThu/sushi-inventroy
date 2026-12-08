import { lineCost, roundQuantity } from '@sushi/shared';

// For each line of a count: what the app expected to find (the count before
// it, plus deliveries, minus waste and sales logged in between) against what
// was counted. A gap means usage nobody logged: portions too big, staff meals,
// spoilage or a miscount.
export function createSqliteVarianceStore(db, costs) {
  const count = db.prepare('SELECT id, counted_at, rowid FROM counts WHERE id = ?');
  const lines = db.prepare(`
    SELECT l.ingredient_id, l.quantity, i.name, i.unit FROM count_lines l
    JOIN ingredients i ON i.id = l.ingredient_id
    WHERE l.count_id = ? ORDER BY i.name COLLATE NOCASE
  `);
  const previous = db.prepare(`
    SELECT l.quantity, c.counted_at FROM count_lines l JOIN counts c ON c.id = l.count_id
    WHERE l.ingredient_id = @ingredientId
      AND (c.counted_at < @countedAt OR (c.counted_at = @countedAt AND c.rowid < @rowid))
    ORDER BY c.counted_at DESC, c.rowid DESC LIMIT 1
  `);
  const between = (sql) => db.prepare(sql);
  const delivered = between(`
    SELECT sum(dl.quantity) AS total FROM delivery_lines dl JOIN deliveries d ON d.id = dl.delivery_id
    WHERE dl.ingredient_id = @ingredientId AND (@from IS NULL OR d.delivered_at > @from) AND d.delivered_at <= @to
  `);
  const wasted = between(`
    SELECT sum(w.quantity) AS total FROM waste w
    WHERE w.ingredient_id = @ingredientId AND (@from IS NULL OR w.wasted_at > @from) AND w.wasted_at <= @to
  `);
  const sold = between(`
    SELECT sum(u.quantity) AS total FROM sales_usage u JOIN sales_days sd ON sd.sold_on = u.sold_on
    WHERE u.ingredient_id = @ingredientId AND (@from IS NULL OR sd.recorded_at > @from) AND sd.recorded_at <= @to
  `);

  return {
    forCount(id) {
      const c = count.get(id);
      if (!c) return null;
      const prices = new Map(costs.current().map((row) => [row.ingredientId, row.averageCost]));
      const result = lines.all(id).map((line) => {
        const ingredientId = line.ingredient_id;
        const prev = previous.get({ ingredientId, countedAt: c.counted_at, rowid: c.rowid });
        const range = { ingredientId, from: prev?.counted_at ?? null, to: c.counted_at };
        const inQty = delivered.get(range).total;
        const wasteQty = wasted.get(range).total;
        const soldQty = sold.get(range).total;
        const expected =
          !prev && inQty === null && wasteQty === null && soldQty === null
            ? null
            : Math.max(0, roundQuantity((prev?.quantity ?? 0) + (inQty ?? 0) - (wasteQty ?? 0) - (soldQty ?? 0)));
        const difference = expected === null ? null : roundQuantity(line.quantity - expected);
        const unitCost = prices.get(ingredientId) ?? null;
        return {
          ingredientId,
          name: line.name,
          unit: line.unit,
          previous: prev?.quantity ?? null,
          delivered: inQty ?? 0,
          wasted: wasteQty ?? 0,
          sold: roundQuantity(soldQty ?? 0),
          expected,
          counted: line.quantity,
          difference,
          cost: difference === null || unitCost === null ? null : lineCost(difference, unitCost),
        };
      });
      return { countId: c.id, countedAt: c.counted_at, lines: result };
    },
  };
}
