const path = require('node:path');

const DEFAULT_API_URL = 'http://localhost:4000';
const API_ARG = '--sushi-api-url=';

const DEV_ARG = '--dev-server=';

// Where the window loads the UI from: the Vite dev server while developing
// (`--dev-server=<url>` or SUSHI_WEB_URL), otherwise the web app's production
// build. An installed app carries that build in its resources folder (see
// extraResources in package.json); from the repo it is apps/web/dist.
function resolveWebEntry(env = process.env, argv = process.argv, resourcesPath = null) {
  const devArg = argv.find((value) => value.startsWith(DEV_ARG));
  if (devArg) return { url: devArg.slice(DEV_ARG.length) };
  if (env.SUSHI_WEB_URL) return { url: env.SUSHI_WEB_URL };
  if (resourcesPath) return { file: path.join(resourcesPath, 'web', 'index.html') };
  return { file: path.join(__dirname, '..', '..', 'web', 'dist', 'index.html') };
}

// SUSHI_API_URL wins (handy while developing), then the address saved in
// Settings, then a server on this computer.
function resolveApiUrl(env = process.env, saved = null) {
  return (env.SUSHI_API_URL || saved || DEFAULT_API_URL).replace(/\/+$/, '');
}

// The preload script runs sandboxed, so the API address reaches it as a
// command-line argument.
function apiUrlArgument(apiUrl) {
  return `${API_ARG}${apiUrl}`;
}

function readApiUrlArgument(argv) {
  const arg = argv.find((value) => value.startsWith(API_ARG));
  return arg ? arg.slice(API_ARG.length) : DEFAULT_API_URL;
}

module.exports = { DEFAULT_API_URL, apiUrlArgument, readApiUrlArgument, resolveApiUrl, resolveWebEntry };
