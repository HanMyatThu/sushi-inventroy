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
  return {
    port: toPort(env.PORT, 4000),
    store: env.STORE === 'memory' ? 'memory' : 'sqlite',
    databasePath: env.DATABASE_PATH ? path.resolve(env.DATABASE_PATH) : path.join(apiRoot, 'data', 'sushi.db'),
  };
}

export const config = loadConfig();
