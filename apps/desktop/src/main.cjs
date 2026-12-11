const { app, BrowserWindow, Menu, ipcMain, screen, shell } = require('electron');
const path = require('node:path');
const { apiUrlArgument, resolveApiUrl, resolveWebEntry } = require('./config.cjs');
const { menuTemplate } = require('./menu.cjs');
const { fitBounds, normalizeApiUrl, readSettings, writeSettings } = require('./settings.cjs');

const HELP_URL = 'https://github.com/HanMyatThu/sushi-inventroy#readme';

const settingsFile = () => path.join(app.getPath('userData'), 'settings.json');
let mainWindow = null;
let settingsWindow = null;

function createWindow() {
  const settings = readSettings(settingsFile());
  const bounds = fitBounds(
    settings.bounds,
    screen.getAllDisplays().map((display) => display.workArea),
  );
  const win = new BrowserWindow({
    width: 1100,
    height: 760,
    ...bounds,
    minWidth: 380,
    minHeight: 520,
    title: 'Sushi Inventory',
    backgroundColor: '#f7f5f0',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      additionalArguments: [apiUrlArgument(resolveApiUrl(process.env, settings.apiUrl))],
    },
  });

  // Links to other sites open in the normal browser, not inside the app.
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  if (settings.bounds?.maximized) win.maximize();
  // Remember size and place for next time.
  win.on('close', () => {
    const current = readSettings(settingsFile());
    writeSettings(settingsFile(), { ...current, bounds: { ...win.getNormalBounds(), maximized: win.isMaximized() } });
  });

  const entry = resolveWebEntry(process.env, process.argv, app.isPackaged ? process.resourcesPath : null);
  if (entry.url) win.loadURL(entry.url);
  else win.loadFile(entry.file);
  mainWindow = win;
  win.on('closed', () => {
    if (mainWindow === win) mainWindow = null;
  });
  return win;
}

// A small window for the server address. Changing it reopens the main
// window, because the address is handed to the page when it starts.
function openSettings() {
  if (settingsWindow) {
    settingsWindow.focus();
    return;
  }
  settingsWindow = new BrowserWindow({
    width: 480,
    height: 360,
    resizable: false,
    minimizable: false,
    parent: mainWindow ?? undefined,
    title: 'Settings',
    backgroundColor: '#f7f5f0',
    webPreferences: {
      preload: path.join(__dirname, 'settings-preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  settingsWindow.setMenuBarVisibility(false);
  settingsWindow.loadFile(path.join(__dirname, 'settings-window', 'index.html'));
  settingsWindow.on('closed', () => {
    settingsWindow = null;
  });
}

async function checkServer(text) {
  const { value, error } = normalizeApiUrl(text);
  if (error) return { ok: false, error };
  try {
    const res = await fetch(`${value}/api/health`, { signal: AbortSignal.timeout(4000) });
    const body = await res.json().catch(() => null);
    if (res.ok && body?.status === 'ok') return { ok: true, url: value };
    return { ok: false, error: `The server answered, but not like Sushi Inventory (${res.status}).` };
  } catch {
    return { ok: false, error: `Cannot reach ${value}. Is the server running and on the same network?` };
  }
}

ipcMain.handle('settings:get', () => {
  const settings = readSettings(settingsFile());
  return { apiUrl: resolveApiUrl({}, settings.apiUrl), fromEnv: Boolean(process.env.SUSHI_API_URL) };
});
ipcMain.handle('settings:test', (_event, url) => checkServer(url));
ipcMain.handle('settings:save', (_event, url) => {
  const { value, error } = normalizeApiUrl(url);
  if (error) return { error };
  writeSettings(settingsFile(), { ...readSettings(settingsFile()), apiUrl: value });
  settingsWindow?.close();
  const old = mainWindow;
  createWindow();
  old?.close();
  return { ok: true };
});

app.whenReady().then(() => {
  Menu.setApplicationMenu(
    Menu.buildFromTemplate(
      menuTemplate({
        isMac: process.platform === 'darwin',
        openSettings,
        openHelp: () => shell.openExternal(HELP_URL),
      }),
    ),
  );
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
