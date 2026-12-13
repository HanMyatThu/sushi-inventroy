# Sushi Inventory

A small, simple stock tracker for a family sushi restaurant.

Staff count what is on the shelves and in the fridge, log deliveries and waste, and see what needs ordering.
It runs in the browser (so it works on phones in the kitchen) and as a desktop app built with Electron.

<p>
  <img src="docs/screenshots/home.png" alt="Ingredients list with stock levels, low-stock reminder and summary cards" width="200">
  <img src="docs/screenshots/count.png" alt="Stock count screen with plus and minus steppers" width="200">
  <img src="docs/screenshots/shopping.png" alt="Shopping list of items below their minimum" width="200">
  <img src="docs/screenshots/reports.png" alt="Weekly report of delivery spending and waste" width="200">
  <img src="docs/screenshots/home-dark.png" alt="Ingredients list in dark mode" width="200">
</p>

## What it does

- **Ingredients** with units, a minimum level, where they are kept and the usual supplier.
- **Stock counts** on the phone, area by area, with a printable count sheet.
- **Deliveries** add to stock, with price and expiry per line (fresh fish first).
- **Waste log** with reasons, and a list of what expires today or tomorrow.
- **Shopping list** of everything below its minimum, copied as order text per supplier.
- **Costs in baht**: stock value, waste cost, menu food cost and margin.
- **End-of-day sales** subtract recipe ingredients, and a stock check shows the gap after a count.
- **Reports** for the week or month, with CSV export.
- **Staff PINs**: the owner manages staff and prices, and sees the activity log.
- **English and Thai**, light and dark mode, and it can be added to a phone's home screen.

## Layout

| Folder            | What it is                                         |
| ----------------- | -------------------------------------------------- |
| `apps/api`        | Node.js + Express API that stores the data         |
| `apps/web`        | React app, used in the browser and inside Electron |
| `apps/desktop`    | Electron shell that wraps the React app            |
| `packages/shared` | Units, categories and validation used everywhere   |

## Getting started

You need Node.js 20 or newer.

```sh
npm install
```

`npm run seed` fills the database with a typical sushi kitchen (salmon, tuna, rice, nori, wasabi...) to try things out.

Run the API and the web app in two terminals:

```sh
npm run dev:api   # http://localhost:4000
npm run dev:web   # http://localhost:5173
```

To open the desktop app against the dev server, run `npm run dev:desktop` in a third terminal.
`npm run start:desktop` builds the web app and opens it in Electron without the dev server.
The API keeps its data in `apps/api/data/sushi.db` (SQLite). Set `STORE=memory` to try things without a file,
or `DATABASE_PATH` to put the database somewhere else.

The desktop app talks to `http://localhost:4000` unless its Settings (or `SUSHI_API_URL`) point somewhere else.

## Running it for real

- [Running the server](docs/deploy.md): Docker, backups and https.
- [The desktop app](docs/desktop.md): installing it on Windows or macOS and connecting it to the server.

## Tests

`npm test` runs the API, shared and web tests. `npm run e2e` builds the web app and walks through a
count, a delivery and a waste entry in a real browser with Playwright (run `npx playwright install chromium` once first).

The plan for building the app lives in [ROADMAP.md](ROADMAP.md), and what changed in each version in [CHANGELOG.md](CHANGELOG.md).
