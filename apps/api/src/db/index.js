import { openDatabase } from './connection.js';
import { migrations as allMigrations } from './migrations.js';

// Applies each migration not yet recorded, each in its own transaction.
export function runMigrations(db, migrations = allMigrations) {
  db.exec('CREATE TABLE IF NOT EXISTS migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)');
  const done = new Set(db.prepare('SELECT name FROM migrations').pluck().all());
  const record = db.prepare('INSERT INTO migrations (name, applied_at) VALUES (?, ?)');
  const applied = [];
  for (const migration of migrations) {
    if (done.has(migration.name)) continue;
    db.transaction(() => {
      migration.up(db);
      record.run(migration.name, new Date().toISOString());
    })();
    applied.push(migration.name);
  }
  return applied;
}

// Opens the database and brings its schema up to date.
export function setupDatabase(filename) {
  const db = openDatabase(filename);
  runMigrations(db);
  return db;
}
