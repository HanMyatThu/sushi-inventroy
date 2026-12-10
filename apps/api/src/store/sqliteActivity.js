function toEntry(row) {
  return {
    id: row.id,
    at: row.at,
    staffId: row.staff_id,
    staffName: row.staff_name,
    type: row.type,
    action: row.action,
    summary: row.summary,
    subjectId: row.subject_id,
  };
}

// The activity log: newest first, filtered by type and person, paged with
// `before` (the id of the last entry already shown).
export function createSqliteActivityStore(db) {
  const insert = db.prepare(`
    INSERT INTO activity (at, staff_id, staff_name, type, action, summary, subject_id)
    VALUES (@at, @staffId, @staffName, @type, @action, @summary, @subjectId)
  `);
  const select = db.prepare(`
    SELECT * FROM activity
    WHERE (@type IS NULL OR type = @type)
      AND (@staffId IS NULL OR staff_id = @staffId)
      AND (@before IS NULL OR id < @before)
    ORDER BY id DESC LIMIT @limit
  `);

  return {
    log({ staff, type, action, summary, subjectId = null, at = new Date() }) {
      insert.run({
        at: at.toISOString(),
        staffId: staff?.id ?? null,
        staffName: staff?.name ?? null,
        type,
        action,
        summary,
        subjectId,
      });
    },
    list: ({ type = null, staffId = null, before = null, limit = 50 } = {}) =>
      select.all({ type, staffId, before, limit }).map(toEntry),
  };
}
