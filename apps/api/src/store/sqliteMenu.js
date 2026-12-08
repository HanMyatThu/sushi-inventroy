import { randomUUID } from 'node:crypto';

function toItem(row) {
  return { id: row.id, name: row.name, price: row.price, createdAt: row.created_at, updatedAt: row.updated_at };
}

// Dishes on the menu. Prices are in satang.
export function createSqliteMenuStore(db) {
  const all = db.prepare('SELECT * FROM menu_items ORDER BY name COLLATE NOCASE');
  const one = db.prepare('SELECT * FROM menu_items WHERE id = ?');
  const byName = db.prepare('SELECT id FROM menu_items WHERE name = ? COLLATE NOCASE');
  const insert = db.prepare(`
    INSERT INTO menu_items (id, name, price, created_at, updated_at)
    VALUES (@id, @name, @price, @createdAt, @updatedAt)
  `);
  const change = db.prepare(
    'UPDATE menu_items SET name = @name, price = @price, updated_at = @updatedAt WHERE id = @id',
  );
  const del = db.prepare('DELETE FROM menu_items WHERE id = ?');

  function get(id) {
    const row = one.get(id);
    return row ? toItem(row) : null;
  }

  return {
    list: () => all.all().map(toItem),
    get,
    findIdByName: (name) => byName.get(name)?.id ?? null,
    create(data) {
      const now = new Date().toISOString();
      const item = { id: randomUUID(), ...data, createdAt: now, updatedAt: now };
      insert.run(item);
      return item;
    },
    update(id, data) {
      return change.run({ ...data, id, updatedAt: new Date().toISOString() }).changes ? get(id) : null;
    },
    remove: (id) => del.run(id).changes > 0,
  };
}
