const { app, BrowserWindow, shell } = require('electron');
const path = require('node:path');
const { apiUrlArgument, resolveApiUrl, resolveWebEntry } = require('./config.cjs');

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 760,
    minWidth: 380,
    minHeight: 520,
    title: 'Sushi Inventory',
    backgroundColor: '#f7f5f0',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      additionalArguments: [apiUrlArgument(resolveApiUrl())],
    },
  });

  // Links to other sites open in the normal browser, not inside the app.
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  const entry = resolveWebEntry();
  if (entry.url) win.loadURL(entry.url);
  else win.loadFile(entry.file);
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
