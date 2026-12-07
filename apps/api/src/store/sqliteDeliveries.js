import { randomUUID } from 'node:crypto';

function toSummary(row) {
  return {
    id: row.id,
    deliveredAt: row.delivered_at,
    supplierId: row.supplier_id,
    supplierName: row.supplier_name,
    note: row.note,
    lineCount: row.line_count,
  };
}

const SUMMARY = `
  SELECT d.*, s.name AS supplier_name,
    (SELECT count(*) FROM delivery_lines l WHERE l.delivery_id = d.id) AS line_count
  FROM deliveries d LEFT JOIN suppliers s ON s.id = d.supplier_id
`;

// Deliveries add stock on top of the last count (see sqliteStock.js).
export function createSqliteDeliveryStore(db) {
  const insertDelivery = db.prepare('INSERT INTO deliveries (id, delivered_at, supplier_id, note) VALUES (?, ?, ?, ?)');
  const insertLine = db.prepare(
    'INSERT INTO delivery_lines (delivery_id, ingredient_id, quantity, expires_on, unit_cost) VALUES (?, ?, ?, ?, ?)',
  );
  const summaries = db.prepare(`${SUMMARY} ORDER BY d.delivered_at DESC, d.rowid DESC LIMIT ?`);
  const one = db.prepare(`${SUMMARY} WHERE d.id = ?`);
  const linesOf = db.prepare(`
    SELECT l.ingredient_id, l.quantity, l.expires_on, l.unit_cost, i.name, i.unit
    FROM delivery_lines l JOIN ingredients i ON i.id = l.ingredient_id
    WHERE l.delivery_id = ? ORDER BY i.name COLLATE NOCASE
  `);

  function get(id) {
    const row = one.get(id);
    if (!row) return null;
    return {
      ...toSummary(row),
      lines: linesOf.all(id).map((line) => ({
        ingredientId: line.ingredient_id,
        name: line.name,
        unit: line.unit,
        quantity: line.quantity,
        expiresOn: line.expires_on,
        unitCost: line.unit_cost,
      })),
    };
  }

  const create = db.transaction(({ supplierId, note, lines }, deliveredAt) => {
    const id = randomUUID();
    insertDelivery.run(id, deliveredAt, supplierId, note);
    for (const line of lines)
      insertLine.run(id, line.ingredientId, line.quantity, line.expiresOn ?? null, line.unitCost ?? null);
    return id;
  });

  return {
    list: ({ limit = 50 } = {}) => summaries.all(limit).map(toSummary),
    get,
    create: (data, { now = new Date() } = {}) => get(create(data, now.toISOString())),
  };
}
