import { randomUUID } from 'node:crypto';

function toSummary(row) {
  return { id: row.id, countedAt: row.counted_at, area: row.area, note: row.note, lineCount: row.line_count };
}

// Stock counts: each count is a snapshot of how much of some ingredients was
// there at one moment. Counts are never edited; a new count replaces the old
// numbers, and the old ones stay as history.
export function createSqliteCountStore(db) {
  const insertCount = db.prepare('INSERT INTO counts (id, counted_at, area, note) VALUES (?, ?, ?, ?)');
  const insertLine = db.prepare('INSERT INTO count_lines (count_id, ingredient_id, quantity) VALUES (?, ?, ?)');
  const summaries = db.prepare(`
    SELECT c.*, (SELECT count(*) FROM count_lines l WHERE l.count_id = c.id) AS line_count
    FROM counts c ORDER BY c.counted_at DESC, c.rowid DESC LIMIT ?
  `);
  const one = db.prepare(`
    SELECT c.*, (SELECT count(*) FROM count_lines l WHERE l.count_id = c.id) AS line_count
    FROM counts c WHERE c.id = ?
  `);
  const linesOf = db.prepare(`
    SELECT l.ingredient_id, l.quantity, i.name, i.unit
    FROM count_lines l JOIN ingredients i ON i.id = l.ingredient_id
    WHERE l.count_id = ? ORDER BY i.name COLLATE NOCASE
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
      })),
    };
  }

  const create = db.transaction(({ area, note, lines }, countedAt) => {
    const id = randomUUID();
    insertCount.run(id, countedAt, area, note);
    for (const line of lines) insertLine.run(id, line.ingredientId, line.quantity);
    return id;
  });

  return {
    list({ limit = 50 } = {}) {
      return summaries.all(limit).map(toSummary);
    },
    get,
    create(data, { now = new Date() } = {}) {
      return get(create(data, now.toISOString()));
    },
  };
}
