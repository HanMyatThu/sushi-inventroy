const { contextBridge } = require('electron');

const API_ARG = '--sushi-api-url=';
const arg = process.argv.find((value) => value.startsWith(API_ARG));

// The web app reads this to know where the server is (see apps/web/src/lib/apiBase.js).
contextBridge.exposeInMainWorld('sushiDesktop', {
  apiUrl: arg ? arg.slice(API_ARG.length) : 'http://localhost:4000',
  platform: process.platform,
});
