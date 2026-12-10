import { createHash, randomBytes } from 'node:crypto';

export const SESSION_DAYS = 7;
const hash = (token) => createHash('sha256').update(String(token)).digest('hex');

// Sign-in sessions. The token goes to the device; only its hash is stored.
export function createSqliteSessionStore(db) {
  const insert = db.prepare('INSERT INTO sessions (token_hash, staff_id, created_at, expires_at) VALUES (?, ?, ?, ?)');
  const find = db.prepare(`
    SELECT s.staff_id FROM sessions s JOIN staff st ON st.id = s.staff_id
    WHERE s.token_hash = ? AND s.expires_at > ? AND st.active = 1
  `);
  const del = db.prepare('DELETE FROM sessions WHERE token_hash = ?');
  const delForStaff = db.prepare('DELETE FROM sessions WHERE staff_id = ?');
  const delExpired = db.prepare('DELETE FROM sessions WHERE expires_at <= ?');

  return {
    create(staffId, now = new Date()) {
      delExpired.run(now.toISOString());
      const token = randomBytes(32).toString('base64url');
      const expires = new Date(now.getTime() + SESSION_DAYS * 86400000);
      insert.run(hash(token), staffId, now.toISOString(), expires.toISOString());
      return { token, expiresAt: expires.toISOString() };
    },
    // The staff id for a live token, or null.
    staffIdFor: (token, now = new Date()) =>
      token ? (find.get(hash(token), now.toISOString())?.staff_id ?? null) : null,
    remove: (token) => del.run(hash(token)),
    // Signs someone out everywhere (PIN changed, account switched off).
    removeForStaff: (staffId) => delForStaff.run(staffId),
  };
}
