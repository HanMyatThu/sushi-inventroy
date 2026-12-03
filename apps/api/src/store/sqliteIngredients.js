import { randomUUID } from 'node:crypto';
import { compareByCategory } from '@sushi/shared';

function toIngredient(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    unit: row.unit,
    area: row.area,
    supplierId: row.supplier_id,
    minLevel: row.min_level,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// Same methods as the in-memory store, backed by SQLite.
export function createSqliteIngredientStore(db) {
  const all = db.prepare('SELECT * FROM ingredients');
  const one = db.prepare('SELECT * FROM ingredients WHERE id = ?');
  const insert = db.prepare(`
    INSERT INTO ingredients (id, name, category, unit, area, supplier_id, min_level, created_at, updated_at)
    VALUES (@id, @name, @category, @unit, @area, @supplierId, @minLevel, @createdAt, @updatedAt)
  `);
  const change = db.prepare(`
    UPDATE ingredients SET name = @name, category = @category, unit = @unit, area = @area, supplier_id = @supplierId,
      min_level = @minLevel,
      updated_at = @updatedAt
    WHERE id = @id
  `);
  const del = db.prepare('DELETE FROM ingredients WHERE id = ?');

  function get(id) {
    const row = one.get(id);
    return row ? toIngredient(row) : null;
  }

  return {
    list() {
      return all.all().map(toIngredient).sort(compareByCategory);
    },
    get,
    create(data) {
      const now = new Date().toISOString();
      const item = { id: randomUUID(), ...data, createdAt: now, updatedAt: now };
      insert.run(item);
      return item;
    },
    update(id, data) {
      const result = change.run({ ...data, id, updatedAt: new Date().toISOString() });
      return result.changes ? get(id) : null;
    },
    remove(id) {
      return del.run(id).changes > 0;
    },
  };
}
