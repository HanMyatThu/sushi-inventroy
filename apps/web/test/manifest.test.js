import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');

test('the web app manifest is valid and its icons exist', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(publicDir, 'manifest.webmanifest'), 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './');
  assert.ok(manifest.icons.some((icon) => icon.sizes === '512x512' && icon.purpose === 'maskable'));
  for (const icon of manifest.icons) {
    const file = path.join(publicDir, icon.src);
    assert.ok(fs.existsSync(file), `${icon.src} is missing`);
    // PNG width is stored at bytes 16-19.
    const width = fs.readFileSync(file).readUInt32BE(16);
    assert.equal(`${width}x${width}`, icon.sizes);
  }
});
