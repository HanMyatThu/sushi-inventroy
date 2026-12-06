import { randomUUID } from 'node:crypto';

function toEntry(row) {
  return {
    id: row.id,
    wastedAt: row.wasted_at,
    ingredientId: row.ingredient_id,
    name: row.name,
    unit: row.unit,
    quantity: row.quantity,
    reason: row.reason,
    note: row.note,
  };
}

// Waste entries take stock away after the last count (see sqliteStock.js).
export function createSqliteWasteStore(db) {
  const SELECT = `
    SELECT w.*, i.name, i.unit FROM waste w JOIN ingredients i ON i.id = w.ingredient_id
  `;
  const recent = db.prepare(`${SELECT} ORDER BY w.wasted_at DESC, w.rowid DESC LIMIT ?`);
  const one = db.prepare(`${SELECT} WHERE w.id = ?`);
  const insert = db.prepare(`
    INSERT INTO waste (id, wasted_at, ingredient_id, quantity, reason, note)
    VALUES (@id, @wastedAt, @ingredientId, @quantity, @reason, @note)
  `);
  const del = db.prepare('DELETE FROM waste WHERE id = ?');

  function get(id) {
    const row = one.get(id);
    return row ? toEntry(row) : null;
  }

  return {
    list: ({ limit = 50 } = {}) => recent.all(limit).map(toEntry),
    get,
    create(data, { now = new Date() } = {}) {
      const id = randomUUID();
      insert.run({ id, wastedAt: now.toISOString(), ...data });
      return get(id);
    },
    // For a mistake logged a moment ago.
    remove: (id) => del.run(id).changes > 0,
  };
}
