import { roundQuantity, salesUsage } from '@sushi/shared';

// End-of-day sales. Each day keeps the dish name and price as they were, plus
// the ingredients the dishes used (from the recipes at the time).
export function createSqliteSalesStore(db, menu) {
  const days = db.prepare(`
    SELECT d.sold_on, d.recorded_at, coalesce(sum(l.quantity), 0) AS dishes,
      coalesce(sum(l.quantity * l.price), 0) AS revenue
    FROM sales_days d LEFT JOIN sales_lines l ON l.sold_on = d.sold_on
    GROUP BY d.sold_on ORDER BY d.sold_on DESC LIMIT ?
  `);
  const day = db.prepare('SELECT * FROM sales_days WHERE sold_on = ?');
  const linesOf = db.prepare('SELECT * FROM sales_lines WHERE sold_on = ? ORDER BY name COLLATE NOCASE');
  const usageOf = db.prepare(`
    SELECT u.ingredient_id, u.quantity, i.name, i.unit FROM sales_usage u
    JOIN ingredients i ON i.id = u.ingredient_id
    WHERE u.sold_on = ? ORDER BY i.name COLLATE NOCASE
  `);
  const clear = db.prepare('DELETE FROM sales_days WHERE sold_on = ?');
  const addDay = db.prepare('INSERT INTO sales_days (sold_on, recorded_at) VALUES (?, ?)');
  const addLine = db.prepare(
    'INSERT INTO sales_lines (sold_on, menu_item_id, name, quantity, price) VALUES (?, ?, ?, ?, ?)',
  );
  const addUsage = db.prepare('INSERT INTO sales_usage (sold_on, ingredient_id, quantity) VALUES (?, ?, ?)');

  function get(soldOn) {
    const row = day.get(soldOn);
    if (!row) return null;
    const lines = linesOf.all(soldOn).map((l) => ({
      menuItemId: l.menu_item_id,
      name: l.name,
      quantity: l.quantity,
      price: l.price,
    }));
    return {
      soldOn: row.sold_on,
      recordedAt: row.recorded_at,
      lines,
      revenue: lines.reduce((sum, l) => sum + l.quantity * l.price, 0),
      usage: usageOf.all(soldOn).map((u) => ({
        ingredientId: u.ingredient_id,
        name: u.name,
        unit: u.unit,
        quantity: u.quantity,
      })),
    };
  }

  const replace = db.transaction(({ soldOn, lines }) => {
    clear.run(soldOn);
    addDay.run(soldOn, new Date().toISOString());
    for (const line of lines) {
      const item = menu.get(line.menuItemId);
      addLine.run(soldOn, item.id, item.name, line.quantity, item.price);
    }
    for (const [ingredientId, quantity] of salesUsage(lines, menu.allRecipes())) {
      addUsage.run(soldOn, ingredientId, roundQuantity(quantity));
    }
  });

  return {
    list: ({ limit = 30 } = {}) =>
      days.all(limit).map((row) => ({
        soldOn: row.sold_on,
        recordedAt: row.recorded_at,
        dishes: row.dishes,
        revenue: row.revenue,
      })),
    get,
    // Replaces everything logged for that day and returns the new entry.
    record(sales) {
      replace(sales);
      return get(sales.soldOn);
    },
  };
}
