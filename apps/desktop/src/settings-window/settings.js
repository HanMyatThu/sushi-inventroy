// Runs in the sandboxed settings window; talks to the main process only
// through window.sushiSettings (see settings-preload.cjs).
const form = document.getElementById('form');
const input = document.getElementById('url');
const statusLine = document.getElementById('status');
const env = document.getElementById('env');

function show(text, kind) {
  statusLine.textContent = text;
  statusLine.className = kind || '';
}

window.sushiSettings.get().then((current) => {
  input.value = current.apiUrl;
  if (current.fromEnv) env.textContent = 'SUSHI_API_URL is set, so it is used instead of this address.';
});

document.getElementById('test').addEventListener('click', async () => {
  show('Checking…');
  const result = await window.sushiSettings.test(input.value);
  show(result.ok ? 'Connected. The server is running.' : result.error, result.ok ? 'ok' : 'error');
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const result = await window.sushiSettings.save(input.value);
  if (result.error) show(result.error, 'error');
});
