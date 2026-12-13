import { createApp } from '../src/app.js';

// Starts the app on a free port and returns a small fetch helper.
export async function startServer(options, appOptions) {
  const app = createApp(options, appOptions);
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const base = `http://127.0.0.1:${server.address().port}`;

  async function request(path, { method = 'GET', body, headers = {} } = {}) {
    const res = await fetch(base + path, {
      method,
      headers: body === undefined ? headers : { 'content-type': 'application/json', ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    return { status: res.status, body: text ? JSON.parse(text) : null, headers: res.headers };
  }

  return { request, url: base, close: () => new Promise((resolve) => server.close(resolve)) };
}
