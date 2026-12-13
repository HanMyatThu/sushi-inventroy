import { defineConfig, devices } from '@playwright/test';

// End-to-end checks run the real API (in-memory database) serving the built web app,
// so `npm run e2e` builds first. Phone-sized, because staff use it in the kitchen.
const PORT = 4321;

export default defineConfig({
  testDir: 'e2e',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    ...devices['Pixel 7'],
    baseURL: `http://localhost:${PORT}`,
    trace: 'off',
  },
  webServer: {
    command: 'node ../api/src/index.js',
    url: `http://localhost:${PORT}/api/health`,
    reuseExistingServer: false,
    env: { STORE: 'memory', PORT: String(PORT), WEB_DIST: 'dist', BACKUP_DIR: 'off' },
  },
});
