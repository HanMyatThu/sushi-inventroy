# Running the server

Sushi Inventory is one small server: it keeps the data (a SQLite file) and serves the app.
Phones and tablets open it in the browser; the desktop app connects to the same server.

There are two common setups:

- **In the restaurant**: an old laptop or mini PC on the restaurant Wi-Fi. Fast, and works without internet,
  but only inside the restaurant.
- **In the cloud**: a small VPS (1 CPU, 1 GB RAM is plenty). Works from anywhere, needs internet.

Either way, Docker is the easiest way to run it.

## With Docker

You need Docker with the Compose plugin (Docker Desktop on Windows or macOS).

```sh
git clone https://github.com/HanMyatThu/sushi-inventroy.git
cd sushi-inventroy
docker compose up -d --build
```

Open `http://<server address>:4000`. The first person to open it creates the owner account and PIN.
Then add staff under **More › Staff**.

To update later:

```sh
git pull
docker compose up -d --build
```

The data lives in the `sushi-data` Docker volume, so updates and restarts keep it.

### Settings

Set these under `environment:` in `docker-compose.yml`:

| Variable      | Default         | What it does                                                    |
| ------------- | --------------- | --------------------------------------------------------------- |
| `TZ`          | `Asia/Bangkok`  | Time zone, used for the daily backup                            |
| `PORT`        | `4000`          | Port inside the container                                       |
| `TRUST_PROXY` | `0`             | Set to `1` behind an https reverse proxy, so cookies are Secure |
| `BACKUP_DIR`  | `/data/backups` | Where daily backups go; `off` turns them off                    |
| `BACKUP_KEEP` | `14`            | How many daily backups to keep                                  |

## Backups

The server copies the database once a day to `backups/sushi-YYYY-MM-DD.db` and keeps the last 14.
Copy them off the server now and then (a USB stick, Google Drive), because a backup on the same disk
does not help if the disk dies:

```sh
docker compose cp sushi:/data/backups ./sushi-backups
```

To restore one, stop the server, put the backup in place of `sushi.db`, and start it again:

```sh
docker compose stop
docker compose cp ./sushi-backups/sushi-2026-12-13.db sushi:/data/sushi.db
docker compose start
```

## https in the cloud

Browsers only keep people signed in safely over https. On a VPS, put [Caddy](https://caddyserver.com) in front,
which gets a certificate on its own. With a domain pointing at the server, a `Caddyfile` like this is enough:

```
stock.example.com {
  reverse_proxy localhost:4000
}
```

Then set `TRUST_PROXY: '1'` in `docker-compose.yml` and run `docker compose up -d`.

## Without Docker

With Node.js 20 or newer:

```sh
npm ci
npm run build -w @sushi/web
WEB_DIST=apps/web/dist npm start -w @sushi/api
```

On Windows PowerShell, set the variable first: `$env:WEB_DIST="apps/web/dist"; npm start -w @sushi/api`.
The database is `apps/api/data/sushi.db` unless `DATABASE_PATH` says otherwise.
