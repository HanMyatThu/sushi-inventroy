// In the browser the API is on the same origin. The desktop app loads the UI
// from a file, so its preload script tells us where the server is.
export function apiBase(win = globalThis.window) {
  const url = win?.sushiDesktop?.apiUrl;
  return typeof url === 'string' && url ? url.replace(/\/+$/, '') : '';
}
