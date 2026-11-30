# Sushi Inventory roadmap

The working plan for a small stock tracker for a family sushi restaurant.
It is meant to stay light: a few screens that staff actually use, not a big system.

## Who uses it and how

- Kitchen staff count stock on a phone, standing at the fridge or the dry store. Big buttons, few taps.
- The owner checks what to order and what is about to expire, on the office computer (desktop app) or a phone.
- Everyone sees the same data, which lives on one small cloud server.

## How it fits together

- `apps/web`: one React app with all the screens. It runs in the browser for phones and the cloud version.
- `apps/desktop`: an Electron shell that opens the same React app as a desktop window.
- `apps/api`: Node.js + Express API with SQLite. Both the browser and the desktop app talk to it.
- `packages/shared`: units, categories and validation shared by the API and the web app.

Working offline on the desktop and syncing later is left out on purpose. It can come after 0.1.0 if the restaurant needs it.

## How to pick up the work

1. Open the first day below that still has unchecked items.
2. Do the items in order, one small commit per item, and tick the item in the same commit.
3. Run `npm run lint`, `npm test` and `npm run build` before each commit.
4. Push at the end of the day.

Commit messages follow Conventional Commits, for example `feat(api): ...`, `feat(web): ...`, `fix: ...`, `docs: ...`.

## Day 0 (2026-11-30): foundation

- [x] chore: initialize monorepo with npm workspaces
- [x] docs: add roadmap
- [ ] feat(shared): units, categories and ingredient validation with tests
- [ ] feat(api): Express server with health endpoint
- [ ] feat(api): ingredients CRUD with in-memory store and tests
- [ ] feat(web): Vite React scaffold with API proxy
- [ ] feat(web): ingredient list grouped by category
- [ ] feat(desktop): Electron shell that opens the web app
- [ ] ci: lint, test and build on every push

## Day 1: ingredients

Goal: the owner can set up the list of everything the restaurant keeps in stock.

- [ ] feat(api): SQLite store for ingredients
- [ ] feat(api): seed script with a typical sushi kitchen (salmon, tuna, rice, nori, wasabi, ginger...)
- [ ] feat(web): app layout with header and bottom tab bar for phones
- [ ] feat(web): add ingredient form (name, category, unit, minimum level)
- [ ] feat(web): edit and delete an ingredient
- [ ] feat(web): search ingredients by name
- [ ] feat(web): mark ingredients below their minimum level
- [ ] test(web): component tests for the ingredient form

## Day 2: stock counts

Goal: a fast, phone-friendly way to count what is there.

- [ ] feat(shared): stock count validation with tests
- [ ] feat(api): save a stock count and keep its history
- [ ] feat(api): current stock for each ingredient
- [ ] feat(web): count screen with large plus and minus buttons
- [ ] feat(web): count one area at a time (fridge, freezer, dry store)
- [ ] feat(web): review changes before saving a count
- [ ] feat(web): show when each ingredient was last counted
- [ ] test(api): stock count tests

## Day 3: suppliers and deliveries

Goal: stock goes up when a delivery arrives, and fresh fish gets an expiry date.

- [ ] feat(api): suppliers CRUD
- [ ] feat(web): suppliers screen with phone number and notes
- [ ] feat(api): log a delivery that adds to stock
- [ ] feat(api): optional expiry date for each delivered item
- [ ] feat(web): delivery form with quick quantity entry
- [ ] feat(web): link each ingredient to its usual supplier
- [ ] feat(web): recent deliveries list

## Day 4: waste, expiry and the shopping list

Goal: the owner sees what is going off and what to order.

- [ ] feat(api): log waste with a reason (expired, dropped, quality)
- [ ] feat(web): waste log screen
- [ ] feat(web): expiring soon list (today, tomorrow, this week)
- [ ] feat(api): shopping list of everything below its minimum level
- [ ] feat(web): shopping list grouped by supplier
- [ ] feat(web): copy a supplier's order as text to send by message
- [ ] feat(web): home screen with low stock, expiring soon and last count

## Day 5: desktop and cloud

Goal: it runs as a desktop app and on a small server, behind a simple login.

- [ ] feat(api): staff PIN login with a session cookie
- [ ] feat(web): PIN login screen
- [ ] feat(desktop): settings for the server address
- [ ] build(desktop): package installers with electron-builder
- [ ] build: Dockerfile and docker-compose for the cloud version
- [ ] docs: how to deploy and how to install the desktop app

## Day 6: polish and 0.1.0

- [ ] feat(web): dark mode
- [ ] feat(web): friendly empty states and loading states
- [ ] feat(web): installable on phones (web app manifest)
- [ ] docs: README with screenshots
- [ ] chore: release version 0.1.0
