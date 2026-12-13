# Cloud version: one container that runs the API and serves the web app.
# Build:  docker compose up -d --build     Data lives in the "sushi-data" volume.

# better-sqlite3 downloads a prebuilt binary for linux x64/arm64 on Node 20.
FROM node:20-bookworm-slim AS deps
WORKDIR /app
ENV ELECTRON_SKIP_BINARY_DOWNLOAD=1
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY apps/desktop/package.json apps/desktop/
COPY packages/shared/package.json packages/shared/
RUN npm ci --workspace @sushi/web --workspace @sushi/api --workspace @sushi/shared --include-workspace-root

FROM deps AS web
COPY packages/shared packages/shared
COPY apps/web apps/web
RUN npm run build -w @sushi/web

FROM node:20-bookworm-slim AS prod-deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY apps/desktop/package.json apps/desktop/
COPY packages/shared/package.json packages/shared/
RUN npm ci --omit=dev --workspace @sushi/api --workspace @sushi/shared

FROM node:20-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production \
    PORT=4000 \
    DATABASE_PATH=/data/sushi.db \
    BACKUP_DIR=/data/backups \
    WEB_DIST=/app/web
COPY --from=prod-deps /app/node_modules node_modules
COPY package.json ./
COPY packages/shared packages/shared
COPY apps/api/package.json apps/api/package.json
COPY apps/api/src apps/api/src
COPY --from=web /app/apps/web/dist web
RUN mkdir -p /data && chown node:node /data
USER node
VOLUME /data
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||4000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "apps/api/src/index.js"]
