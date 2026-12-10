import { randomUUID } from 'node:crypto';
import { checkPin, hashPin } from './pin.js';

function toStaff(row) {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    active: Boolean(row.active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// Staff accounts. The PIN hash never leaves this store.
export function createSqliteStaffStore(db) {
  const all = db.prepare('SELECT * FROM staff ORDER BY active DESC, name COLLATE NOCASE');
  const one = db.prepare('SELECT * FROM staff WHERE id = ?');
  const byName = db.prepare('SELECT id FROM staff WHERE name = ? COLLATE NOCASE');
  const activeCount = db.prepare('SELECT count(*) AS n FROM staff WHERE active = 1');
  const ownerCount = db.prepare("SELECT count(*) AS n FROM staff WHERE active = 1 AND role = 'owner' AND id != ?");
  const insert = db.prepare(`
    INSERT INTO staff (id, name, role, pin_hash, active, created_at, updated_at)
    VALUES (@id, @name, @role, @pinHash, 1, @now, @now)
  `);
  const change = db.prepare(`
    UPDATE staff SET name = @name, role = @role, pin_hash = coalesce(@pinHash, pin_hash),
      active = @active, updated_at = @now WHERE id = @id
  `);

  function get(id) {
    const row = one.get(id);
    return row ? toStaff(row) : null;
  }

  return {
    list: () => all.all().map(toStaff),
    get,
    findIdByName: (name) => byName.get(name)?.id ?? null,
    // True once anyone has an account; before that the app runs open (first setup).
    hasAny: () => activeCount.get().n > 0,
    // Other active owners besides this one, so the last owner cannot be removed.
    otherOwners: (id) => ownerCount.get(id ?? '').n,
    create({ name, role, pin }) {
      const id = randomUUID();
      insert.run({ id, name, role, pinHash: hashPin(pin), now: new Date().toISOString() });
      return get(id);
    },
    update(id, { name, role, pin, active = true }) {
      const result = change.run({
        id,
        name,
        role,
        pinHash: pin ? hashPin(pin) : null,
        active: active ? 1 : 0,
        now: new Date().toISOString(),
      });
      return result.changes ? get(id) : null;
    },
    verify(id, pin) {
      const row = one.get(id);
      return Boolean(row && row.active && checkPin(pin, row.pin_hash));
    },
  };
}
