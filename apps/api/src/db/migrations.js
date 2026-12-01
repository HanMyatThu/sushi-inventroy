// Schema changes, applied in order. Never edit a migration that has shipped:
// add a new one instead.
export const migrations = [
  {
    name: '001-ingredients',
    up(db) {
      db.exec(`
        CREATE TABLE ingredients (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          category TEXT NOT NULL,
          unit TEXT NOT NULL,
          min_level REAL NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
        CREATE UNIQUE INDEX ingredients_name ON ingredients (name COLLATE NOCASE);
      `);
    },
  },
];
