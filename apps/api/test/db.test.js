import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openDatabase } from '../src/db/connection.js';
import { runMigrations } from '../src/db/index.js';
import { migrations } from '../src/db/migrations.js';
import { loadConfig } from '../src/config.js';

test('applies migrations once', () => {
  const db = openDatabase(':memory:');
  assert.deepEqual(
    runMigrations(db),
    migrations.map((m) => m.name),
  );
  assert.ok(migrations.length >= 6);
  assert.deepEqual(runMigrations(db), []);
  const columns = db
    .prepare('PRAGMA table_info(ingredients)')
    .all()
    .map((c) => c.name);
  assert.ok(columns.includes('min_level'));
  db.close();
});

test('rolls back a migration that fails', () => {
  const db = openDatabase(':memory:');
  const broken = [{ name: 'bad', up: (d) => d.exec('CREATE TABLE t (id INTEGER); SELECT * FROM nope;') }];
  assert.throws(() => runMigrations(db, broken));
  assert.equal(db.prepare("SELECT count(*) FROM sqlite_master WHERE name = 't'").pluck().get(), 0);
  db.close();
});

test('reads settings from the environment', () => {
  assert.equal(loadConfig({}).store, 'sqlite');
  assert.equal(loadConfig({}).port, 4000);
  assert.equal(loadConfig({ STORE: 'memory', PORT: '5000' }).store, 'memory');
  assert.equal(loadConfig({ PORT: 'abc' }).port, 4000);
  assert.ok(loadConfig({}).databasePath.endsWith('sushi.db'));
});
