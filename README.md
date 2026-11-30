# Sushi Inventory

A small, simple stock tracker for a family sushi restaurant.

Staff count what is on the shelves and in the fridge, log deliveries and waste, and see what needs ordering.
It runs in the browser (so it works on phones in the kitchen) and as a desktop app built with Electron.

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

The plan for building the app lives in [ROADMAP.md](ROADMAP.md).
