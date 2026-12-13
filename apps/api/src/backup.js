import fs from 'node:fs';
import path from 'node:path';

const PATTERN = /^sushi-(\d{4}-\d{2}-\d{2})\.db$/;

const localDate = (now) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

export const backupFileName = (now = new Date()) => `sushi-${localDate(now)}.db`;

// Copies the live database into `dir` once per day (sushi-2026-12-13.db),
// using SQLite's online backup so it is consistent even while people are
// counting. Keeps the newest `keep` copies and removes older ones.
export async function runBackup(db, dir, { now = new Date(), keep = 14 } = {}) {
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, backupFileName(now));
  let created = false;
  if (!fs.existsSync(file)) {
    const partial = `${file}.partial`;
    await db.backup(partial);
    fs.renameSync(partial, file);
    created = true;
  }
  const backups = fs
    .readdirSync(dir)
    .filter((name) => PATTERN.test(name))
    .sort()
    .reverse();
  const removed = backups.slice(Math.max(1, keep));
  for (const name of removed) fs.unlinkSync(path.join(dir, name));
  return { file, created, kept: backups.length - removed.length, removed };
}

// Checks every hour, so a server that runs for weeks makes one copy a day,
// and one that is switched on each morning makes it on start.
export function scheduleBackups(db, { dir, keep, everyMs = 60 * 60 * 1000, log = console } = {}) {
  const tick = () =>
    runBackup(db, dir, { keep })
      .then((result) => result.created && log.log(`Backup saved: ${result.file}`))
      .catch((err) => log.error(`Backup failed: ${err.message}`));
  tick();
  const timer = setInterval(tick, everyMs);
  timer.unref();
  return () => clearInterval(timer);
}
