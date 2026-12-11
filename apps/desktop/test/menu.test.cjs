const { test } = require('node:test');
const assert = require('node:assert/strict');
const { menuTemplate } = require('../src/menu.cjs');
const { fitBounds } = require('../src/settings.cjs');

const find = (items, label) => items.flatMap((item) => [item, ...(item.submenu ?? [])]).find((i) => i.label === label);

test('Settings is in the File menu on Windows and the app menu on macOS', () => {
  const openSettings = () => {};
  const win = menuTemplate({ isMac: false, openSettings, openHelp: () => {} });
  assert.equal(win[0].label, 'File');
  assert.equal(find(win, 'Settings…').click, openSettings);
  assert.equal(find(win, 'Settings…').accelerator, 'CmdOrCtrl+,');
  const mac = menuTemplate({ isMac: true, openSettings, openHelp: () => {} });
  assert.equal(mac[0].label, 'Sushi Inventory');
  assert.ok(find(mac, 'Settings…'));
});

test('restores the window only where a screen still is', () => {
  const screens = [{ x: 0, y: 0, width: 1920, height: 1040 }];
  assert.deepEqual(fitBounds({ x: 100, y: 80, width: 900, height: 700 }, screens), {
    x: 100,
    y: 80,
    width: 900,
    height: 700,
  });
  // Saved on a second monitor that is gone now.
  assert.equal(fitBounds({ x: 2500, y: 80, width: 900, height: 700 }, screens), null);
  assert.equal(fitBounds(null, screens), null);
  assert.equal(fitBounds({ x: 10, y: 10, width: 100, height: 100 }, screens).width, 380);
});
