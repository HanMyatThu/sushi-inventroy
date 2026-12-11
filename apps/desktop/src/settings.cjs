const fs = require('node:fs');
const path = require('node:path');

const DEFAULTS = { apiUrl: null, bounds: null };

// The server address someone typed: adds http:// when it is missing, drops a
// trailing slash, and refuses anything that is not a web address.
function normalizeApiUrl(text) {
  let value = String(text ?? '').trim();
  if (!value) return { error: 'Enter the server address.' };
  if (!/^[a-z]+:\/\//i.test(value)) value = `http://${value}`;
  let url;
  try {
    url = new URL(value);
  } catch {
    return { error: 'That does not look like a web address.' };
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return { error: 'Use an http:// or https:// address.' };
  return { value: `${url.origin}${url.pathname}`.replace(/\/+$/, '') };
}

// Settings live in a small JSON file in the app's user data folder. A broken
// or missing file falls back to the defaults instead of stopping the app.
function readSettings(file) {
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    return { ...DEFAULTS, ...(data && typeof data === 'object' ? data : {}) };
  } catch {
    return { ...DEFAULTS };
  }
}

function writeSettings(file, settings) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify({ ...DEFAULTS, ...settings }, null, 2));
  fs.renameSync(tmp, file);
}

module.exports = { DEFAULTS, normalizeApiUrl, readSettings, writeSettings };
