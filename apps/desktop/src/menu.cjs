// The app menu. Kept as a plain template so it can be tested without Electron.
function menuTemplate({ isMac, openSettings, openHelp }) {
  const settings = { label: 'Settings…', accelerator: 'CmdOrCtrl+,', click: openSettings };
  return [
    ...(isMac
      ? [
          {
            label: 'Sushi Inventory',
            submenu: [
              { role: 'about' },
              { type: 'separator' },
              settings,
              { type: 'separator' },
              { role: 'hide' },
              { role: 'hideOthers' },
              { role: 'unhide' },
              { type: 'separator' },
              { role: 'quit' },
            ],
          },
        ]
      : [{ label: 'File', submenu: [settings, { type: 'separator' }, { role: 'quit', label: 'Exit' }] }]),
    { role: 'editMenu' },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
        { role: 'toggleDevTools' },
      ],
    },
    { role: 'windowMenu' },
    { role: 'help', submenu: [{ label: 'How to use Sushi Inventory', click: openHelp }] },
  ];
}

module.exports = { menuTemplate };
