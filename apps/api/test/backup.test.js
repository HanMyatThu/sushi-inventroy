import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import Database from 'better-sqlite3';
import { backupFileName, runBackup } from '../src/backup.js';
import { loadConfig } from '../src/config.js';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'sushi-backup-'));

test('copies the database once a day, as a readable SQLite file', async () => {
  const dir = tmp();
  const db = new Database(path.join(dir, 'live.db'));
  db.exec("CREATE TABLE t (v TEXT); INSERT INTO t VALUES ('salmon')");
  const now = new Date(2026, 11, 13, 1, 0);
  const first = await runBackup(db, path.join(dir, 'backups'), { now });
  assert.equal(first.created, true);
  assert.equal(path.basename(first.file), 'sushi-2026-12-13.db');
  const copy = new Database(first.file, { readonly: true });
  assert.equal(copy.prepare('SELECT v FROM t').get().v, 'salmon');
  copy.close();
  assert.equal((await runBackup(db, path.join(dir, 'backups'), { now })).created, false);
  db.close();
});

test('keeps only the newest copies', async () => {
  const dir = tmp();
  const db = new Database(':memory:');
  for (const day of ['2026-12-01', '2026-12-02', '2026-12-03']) fs.writeFileSync(path.join(dir, `sushi-${day}.db`), '');
  fs.writeFileSync(path.join(dir, 'notes.txt'), 'not a backup');
  const result = await runBackup(db, dir, { now: new Date(2026, 11, 4), keep: 2 });
  assert.deepEqual(fs.readdirSync(dir).sort(), ['notes.txt', 'sushi-2026-12-03.db', 'sushi-2026-12-04.db']);
  assert.deepEqual(result.removed, ['sushi-2026-12-02.db', 'sushi-2026-12-01.db']);
  assert.equal(backupFileName(new Date(2026, 0, 5)), 'sushi-2026-01-05.db');
});

test('backups sit next to the database unless configured', () => {
  const config = loadConfig({ DATABASE_PATH: '/data/sushi.db' });
  assert.equal(config.backupDir, path.resolve('/data/backups'));
  assert.equal(config.backupKeep, 14);
  assert.equal(loadConfig({ BACKUP_DIR: 'off' }).backupDir, null);
  assert.equal(loadConfig({ BACKUP_KEEP: '30' }).backupKeep, 30);
});
