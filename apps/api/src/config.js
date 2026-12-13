import path from 'node:path';
import { fileURLToPath } from 'node:url';

const apiRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function toPort(value, fallback) {
  const port = Number(value);
  return Number.isInteger(port) && port > 0 ? port : fallback;
}

// STORE=memory keeps everything in memory (handy for quick tries); the
// default is a SQLite file in apps/api/data.
export function loadConfig(env = process.env) {
  const databasePath = env.DATABASE_PATH ? path.resolve(env.DATABASE_PATH) : path.join(apiRoot, 'data', 'sushi.db');
  const keep = Number.parseInt(env.BACKUP_KEEP, 10);
  return {
    port: toPort(env.PORT, 4000),
    store: env.STORE === 'memory' ? 'memory' : 'sqlite',
    databasePath,
    // Daily copies of the database, next to it unless BACKUP_DIR says where.
    // BACKUP_DIR=off turns them off.
    backupDir:
      env.BACKUP_DIR === 'off'
        ? null
        : env.BACKUP_DIR
          ? path.resolve(env.BACKUP_DIR)
          : path.join(path.dirname(databasePath), 'backups'),
    backupKeep: Number.isInteger(keep) && keep > 0 ? keep : 14,
    // Serve the built web app too (the Docker image sets this).
    webDist: env.WEB_DIST ? path.resolve(env.WEB_DIST) : null,
    trustProxy: env.TRUST_PROXY === '1' || env.TRUST_PROXY === 'true',
  };
}

export const config = loadConfig();
