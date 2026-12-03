import { randomUUID } from 'node:crypto';

function toSupplier(row) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function createSqliteSupplierStore(db) {
  const all = db.prepare('SELECT * FROM suppliers ORDER BY name COLLATE NOCASE');
  const one = db.prepare('SELECT * FROM suppliers WHERE id = ?');
  const byName = db.prepare('SELECT id FROM suppliers WHERE name = ? COLLATE NOCASE');
  const insert = db.prepare(`
    INSERT INTO suppliers (id, name, phone, notes, created_at, updated_at)
    VALUES (@id, @name, @phone, @notes, @createdAt, @updatedAt)
  `);
  const change = db.prepare(`
    UPDATE suppliers SET name = @name, phone = @phone, notes = @notes, updated_at = @updatedAt WHERE id = @id
  `);
  const del = db.prepare('DELETE FROM suppliers WHERE id = ?');

  function get(id) {
    const row = one.get(id);
    return row ? toSupplier(row) : null;
  }

  return {
    list: () => all.all().map(toSupplier),
    get,
    // The id of the supplier with this name (any case), or null.
    findIdByName: (name) => byName.get(name)?.id ?? null,
    create(data) {
      const now = new Date().toISOString();
      const supplier = { id: randomUUID(), ...data, createdAt: now, updatedAt: now };
      insert.run(supplier);
      return supplier;
    },
    update(id, data) {
      const result = change.run({ ...data, id, updatedAt: new Date().toISOString() });
      return result.changes ? get(id) : null;
    },
    remove: (id) => del.run(id).changes > 0,
  };
}
