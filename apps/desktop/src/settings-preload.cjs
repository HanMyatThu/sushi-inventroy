const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('sushiSettings', {
  get: () => ipcRenderer.invoke('settings:get'),
  test: (url) => ipcRenderer.invoke('settings:test', url),
  save: (url) => ipcRenderer.invoke('settings:save', url),
});
