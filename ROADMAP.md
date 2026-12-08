# Sushi Inventory roadmap

The working plan for a small stock tracker for a family sushi restaurant.
It is a medium-sized app: the everyday screens staff use (counts, deliveries, waste), plus costs, menu recipes,
reports and staff roles for the owner. Each screen stays simple enough to use on a phone.

## Who uses it and how

- Kitchen staff count stock on a phone, standing at the fridge or the dry store. Big buttons, few taps.
- The owner checks what to order and what is about to expire, on the office computer (desktop app) or a phone.
- Everyone sees the same data, which lives on one small cloud server.

## How it fits together

- `apps/web`: one React app with all the screens. It runs in the browser for phones and the cloud version.
- `apps/desktop`: an Electron shell that opens the same React app as a desktop window.
- `apps/api`: Node.js + Express API with SQLite. Both the browser and the desktop app talk to it.
- `packages/shared`: units, categories, validation and stock math shared by the API and the web app.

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
- [x] feat(shared): units, categories and ingredient validation with tests
- [x] feat(api): Express server with health endpoint
- [x] feat(api): ingredients CRUD with in-memory store and tests
- [x] feat(web): Vite React scaffold with API proxy
- [x] feat(web): ingredient list grouped by category
- [x] feat(desktop): Electron shell that opens the web app
- [x] ci: lint, test and build on every push

## Day 1: ingredients

Goal: the owner can set up the list of everything the restaurant keeps in stock.

- [x] feat(api): SQLite store for ingredients
- [x] feat(api): seed script with a typical sushi kitchen (salmon, tuna, rice, nori, wasabi, ginger...)
- [x] feat(web): app layout with header and bottom tab bar for phones
- [x] feat(web): add ingredient form (name, category, unit, minimum level)
- [x] feat(web): edit and delete an ingredient
- [x] feat(web): search ingredients by name
- [x] test(web): component tests for the ingredient form

## Day 2: stock counts

Goal: a fast, phone-friendly way to count what is there.

- [x] feat(shared): stock count validation with tests
- [x] feat(api): save a stock count and keep its history
- [x] feat(api): current stock for each ingredient
- [x] feat(web): mark ingredients below their minimum level
- [x] feat(web): count screen with large plus and minus buttons
- [x] feat(web): count one area at a time (fridge, freezer, dry store)
- [x] feat(web): review changes before saving a count
- [x] feat(web): show when each ingredient was last counted
- [x] test(api): stock count tests

## Day 3: suppliers and deliveries

Goal: stock goes up when a delivery arrives, and fresh fish gets an expiry date.

- [x] feat(api): suppliers CRUD
- [x] feat(web): suppliers screen with phone number and notes
- [x] feat(api): log a delivery that adds to stock
- [x] feat(api): optional expiry date for each delivered item
- [x] feat(web): delivery form with quick quantity entry
- [x] feat(web): link each ingredient to its usual supplier
- [x] feat(web): recent deliveries list

## Day 4: waste, expiry and the shopping list

Goal: the owner sees what is going off and what to order.

- [x] feat(api): log waste with a reason (expired, dropped, quality)
- [x] feat(web): waste log screen
- [x] feat(web): expiring soon list (today, tomorrow, this week)
- [x] feat(api): shopping list of everything below its minimum level
- [x] feat(web): shopping list grouped by supplier
- [x] feat(web): copy a supplier's order as text to send by message
- [x] feat(web): home screen with low stock, expiring soon and last count

## Day 5: costs and stock value

Goal: the owner knows what the stock and the waste are worth.

- [x] feat(shared): money helpers in Thai baht with tests
- [x] feat(api): unit cost on each delivery line
- [x] feat(api): average cost per ingredient from recent deliveries
- [x] feat(web): stock value on the ingredient list and in total
- [x] feat(web): cost of each waste entry
- [x] feat(web): price change warning when a supplier charges more than last time
- [x] test(api): cost calculation tests

## Day 6: menu recipes and daily usage

Goal: link dishes to ingredients, so the app can estimate what should be left.

- [x] feat(api): menu items CRUD (salmon nigiri, california roll...)
- [ ] feat(api): recipe lines: how much of each ingredient a dish uses
- [ ] feat(web): menu screen with recipe editor
- [ ] feat(web): food cost and margin for each dish
- [ ] feat(api): log dishes sold at the end of the day
- [ ] feat(api): expected stock after sales, compared with the next count
- [ ] feat(web): end of day sales entry
- [ ] feat(web): variance report: expected against counted

## Day 7: reports

Goal: a few clear charts the owner can read in a minute.

- [ ] feat(api): report endpoints for usage, waste and spending by week
- [ ] feat(web): reports screen with a period picker
- [ ] feat(web): spending by supplier chart
- [ ] feat(web): waste by reason and by ingredient chart
- [ ] feat(web): most used ingredients table
- [ ] feat(web): export any list or report as CSV
- [ ] feat(web): printable stock count sheet

## Day 8: staff, roles and history

Goal: several people can use it, and the owner can see who did what.

- [ ] feat(api): staff accounts with a name and a 4-digit PIN
- [ ] feat(api): owner and staff roles (staff cannot change prices or delete)
- [ ] feat(api): login with a session cookie
- [ ] feat(web): pick your name and enter your PIN screen
- [ ] feat(web): staff management screen for the owner
- [ ] feat(api): activity log of counts, deliveries, waste and edits
- [ ] feat(web): activity screen with filters
- [ ] feat(web): English and Thai language switch

## Day 9: desktop and cloud

Goal: it runs as a desktop app and on a small server.

- [ ] feat(desktop): settings window for the server address
- [ ] feat(desktop): app menu, window size memory and an offline notice
- [ ] build(desktop): package Windows and macOS installers with electron-builder
- [ ] build: Dockerfile and docker-compose for the cloud version
- [ ] feat(api): daily database backup
- [ ] docs: how to deploy and how to install the desktop app

## Day 10: polish and 0.1.0

- [ ] feat(web): dark mode
- [ ] feat(web): friendly empty states and loading states
- [ ] feat(web): installable on phones (web app manifest)
- [ ] feat(web): low stock and expiry reminders on the home screen
- [ ] test(web): end-to-end check of count, delivery and waste with Playwright
- [ ] docs: README with screenshots
- [ ] chore: release version 0.1.0
