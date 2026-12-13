import { createApp } from './app.js';
import { scheduleBackups } from './backup.js';
import { config } from './config.js';
import { createStores } from './store/index.js';

const { stores, db } = createStores(config);
const app = createApp(stores, { webDist: config.webDist, trustProxy: config.trustProxy });

const server = app.listen(config.port, () => {
  const where = config.store === 'memory' ? 'memory' : config.databasePath;
  console.log(`Sushi Inventory API listening on http://localhost:${config.port} (data: ${where})`);
  if (config.webDist) console.log(`Serving the web app from ${config.webDist}`);
});

const stopBackups =
  config.store === 'sqlite' && config.backupDir
    ? scheduleBackups(db, { dir: config.backupDir, keep: config.backupKeep })
    : () => {};

function shutdown() {
  stopBackups();
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
