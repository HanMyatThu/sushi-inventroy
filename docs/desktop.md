# The desktop app

The desktop app is the same Sushi Inventory in its own window, for the office PC or the counter.
It needs a running server (see [deploy.md](deploy.md)); it does not keep data on its own.

## Install

Installers are built by GitHub Actions whenever a version tag (like `v0.1.0`) is pushed, or by hand from
**Actions › Desktop installers › Run workflow**. Download them from the finished run:

- **Windows**: `Sushi Inventory Setup x.y.z.exe`. Windows SmartScreen may warn that the app is unknown,
  because it is not signed yet: choose **More info › Run anyway**.
- **macOS**: `Sushi Inventory-x.y.z.dmg`. Open it and drag the app to Applications. The first time,
  right-click the app and choose **Open**, because it is not signed yet.

To build an installer yourself on that system:

```sh
npm ci
npm run dist:win   # on Windows, writes apps/desktop/release/*.exe
npm run dist:mac   # on macOS, writes apps/desktop/release/*.dmg
```

## Connect to the server

The first time, open **File › Settings** (on macOS: **Sushi Inventory › Settings…**, or Ctrl/Cmd + ,),
type the server address, for example `http://192.168.1.20:4000` or `https://stock.example.com`,
press **Test connection**, then **Save and reload**.

If the server cannot be reached, an **Offline** bar appears at the top. Nothing typed is saved until it
is back, so wait for the bar to go away before counting.

The app remembers its window size and place, and stays signed in until someone presses **Sign out**.
Settings are kept in the app's user data folder (`%APPDATA%\Sushi Inventory` on Windows,
`~/Library/Application Support/Sushi Inventory` on macOS).
