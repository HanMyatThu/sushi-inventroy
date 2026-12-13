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
    // Serve the built web app too (the Docker image sets this).
    webDist: env.WEB_DIST ? path.resolve(env.WEB_DIST) : null,
    trustProxy: env.TRUST_PROXY === '1' || env.TRUST_PROXY === 'true',
  };
}

export const config = loadConfig();
