import { lineCost, localDay, roundQuantity, weekOf } from '@sushi/shared';

// Adds `amount` to the entry for `key`, creating it with `base` first.
function bump(map, key, base, fields) {
  const entry = map.get(key) ?? { ...base };
  for (const [field, amount] of Object.entries(fields)) entry[field] = (entry[field] ?? 0) + amount;
  map.set(key, entry);
}

const byTotal = (field) => (a, b) => b[field] - a[field] || String(a.name).localeCompare(String(b.name));
const sortedWeeks = (map) => [...map.values()].sort((a, b) => a.week.localeCompare(b.week));

// Spending, waste and usage for a period. `range` comes from reportRange():
// deliveries and waste are filtered by UTC instant, sales by local day.
export function createSqliteReportStore(db, costs) {
  const deliveryLines = db.prepare(`
    SELECT d.delivered_at, d.supplier_id, s.name AS supplier, dl.ingredient_id, i.name, i.unit,
      dl.quantity, dl.unit_cost
    FROM delivery_lines dl
    JOIN deliveries d ON d.id = dl.delivery_id
    JOIN ingredients i ON i.id = dl.ingredient_id
    LEFT JOIN suppliers s ON s.id = d.supplier_id
    WHERE d.delivered_at >= ? AND d.delivered_at < ?
  `);
  const wasteRows = db.prepare(`
    SELECT w.wasted_at, w.reason, w.ingredient_id, i.name, i.unit, w.quantity, w.unit_cost
    FROM waste w JOIN ingredients i ON i.id = w.ingredient_id
    WHERE w.wasted_at >= ? AND w.wasted_at < ?
  `);
  const usageRows = db.prepare(`
    SELECT u.ingredient_id, i.name, i.unit, sum(u.quantity) AS quantity
    FROM sales_usage u JOIN ingredients i ON i.id = u.ingredient_id
    WHERE u.sold_on >= ? AND u.sold_on <= ?
    GROUP BY u.ingredient_id
  `);

  function spending(range) {
    const suppliers = new Map();
    const weeks = new Map();
    let total = 0;
    let unpriced = 0;
    for (const row of deliveryLines.all(range.start, range.end)) {
      if (row.unit_cost === null) {
        unpriced += 1;
        continue;
      }
      const cost = lineCost(row.quantity, row.unit_cost);
      total += cost;
      const id = row.supplier_id ?? 'none';
      bump(suppliers, id, { supplierId: row.supplier_id, name: row.supplier ?? 'No supplier' }, { total: cost });
      const week = weekOf(localDay(row.delivered_at, range.offset));
      bump(weeks, week, { week }, { total: cost });
    }
    return {
      total,
      unpriced,
      bySupplier: [...suppliers.values()].sort(byTotal('total')),
      byWeek: sortedWeeks(weeks),
    };
  }

  function waste(range) {
    const reasons = new Map();
    const ingredients = new Map();
    const weeks = new Map();
    let total = 0;
    let entries = 0;
    for (const row of wasteRows.all(range.start, range.end)) {
      const cost = row.unit_cost === null ? 0 : lineCost(row.quantity, row.unit_cost);
      total += cost;
      entries += 1;
      bump(reasons, row.reason, { reason: row.reason }, { entries: 1, cost });
      bump(
        ingredients,
        row.ingredient_id,
        { ingredientId: row.ingredient_id, name: row.name, unit: row.unit },
        { quantity: row.quantity, cost },
      );
      const week = weekOf(localDay(row.wasted_at, range.offset));
      bump(weeks, week, { week }, { cost });
    }
    return {
      total,
      entries,
      byReason: [...reasons.values()].sort((a, b) => b.cost - a.cost || b.entries - a.entries),
      byIngredient: [...ingredients.values()]
        .map((item) => ({ ...item, quantity: roundQuantity(item.quantity) }))
        .sort(byTotal('cost')),
      byWeek: sortedWeeks(weeks),
    };
  }

  // What went out: used by logged sales, plus what was thrown away.
  function usage(range, wasted) {
    const items = new Map();
    for (const row of usageRows.all(range.from, range.to)) {
      items.set(row.ingredient_id, {
        ingredientId: row.ingredient_id,
        name: row.name,
        unit: row.unit,
        sold: roundQuantity(row.quantity),
        wasted: 0,
      });
    }
    for (const item of wasted) {
      const entry = items.get(item.ingredientId) ?? { ...item, sold: 0, wasted: 0 };
      entry.wasted = item.quantity;
      delete entry.quantity;
      delete entry.cost;
      items.set(item.ingredientId, entry);
    }
    // Units differ (kg, pieces), so rank by what the stock that went out was
    // worth at average cost; ingredients without a price go last.
    const prices = new Map(costs.current().map((row) => [row.ingredientId, row.averageCost]));
    return [...items.values()]
      .map((item) => {
        const total = roundQuantity(item.sold + item.wasted);
        const price = prices.get(item.ingredientId);
        return { ...item, total, value: price === undefined || price === null ? null : lineCost(total, price) };
      })
      .sort((a, b) => (b.value ?? -1) - (a.value ?? -1) || a.name.localeCompare(b.name));
  }

  return {
    summary(range) {
      const wasteReport = waste(range);
      return {
        from: range.from,
        to: range.to,
        spending: spending(range),
        waste: wasteReport,
        usage: usage(range, wasteReport.byIngredient),
      };
    },
  };
}
