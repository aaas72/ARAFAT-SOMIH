# DEPLOY — Arafat Somih portfolio

A single Next.js 16 application: the public pages, the dashboard (`/ar/admin`) and the APIs in one container.
The image is built on the server with `docker compose up -d --build`. The build needs neither a database nor `.env`.

## 1. Requirements

| | |
|---|---|
| Node | 24 (the image is `node:24-alpine`) |
| Port | `3000` inside the container (HTTP only, behind Traefik) |
| Container user | `node`, **uid 1000 / gid 1000** |
| Memory | 768 MB minimum at runtime (1 GB recommended). The build alone needs about 1.5 GB: if it is killed (OOM), add swap |
| CPU | Any x86-64-v2 processor (SSE4.2, the requirement of `sharp`'s prebuilt image libraries) |

The app trusts `CF-Connecting-IP`, then the first value of `X-Forwarded-For`, as the visitor's address (rate limits). The session cookie is `Secure` + `HttpOnly` + `SameSite=Lax` in production.

## 2. Environment variables

All are read **at runtime**. No variable is needed at build time (there is no `NEXT_PUBLIC_*`).
If a required one is missing, the container stops at startup with a message listing it.

| Name | When | Required | Description | Example |
|---|---|---|---|---|
| `SITE_URL` | runtime | yes | Public address, no trailing slash (canonical links, sitemap, robots, share images) | `https://example.com` |
| `MONGODB_URI` | runtime | yes | MongoDB connection; the database name in the path is used | `mongodb://user:pass@db:27017/arafat?authSource=admin` |
| `MONGODB_DB` | runtime | no | Overrides the database name in the URI (default `arafat`) | `arafat` |
| `AUTH_SECRET` | runtime | yes | Signs the session cookie, ≥ 32 random characters | `openssl rand -base64 48` |
| `UPLOAD_DIR` | runtime | no | Upload folder; the image already sets it | `/data/uploads` |
| `REVALIDATE_SECRET` | runtime | no | Lets you call `POST /api/revalidate` from outside; random internal value otherwise | `openssl rand -hex 32` |
| `ADMIN_EMAIL` | seed only | first run | Owner account email, used by `scripts/seed.mjs` | `owner@example.com` |
| `ADMIN_PASSWORD` | seed only | first run | Owner account password (≥ 10 characters). Remove after the account exists | `a-long-password` |
| `COOKIE_SECURE` | runtime | no | `false` only for testing over plain http; leave empty in production | — |

## 3. Required services and data

| | |
|---|---|
| Database | **MongoDB 8**, on the internal network. Indexes are created automatically on the first connection |
| `/data/uploads` | **Persistent, back it up.** Uploaded photos and videos (`works/`, `awards/`, `site/`). Owned by uid 1000 |
| `/app/.next/cache/images` | Optional volume. Resized-image cache; it rebuilds itself, but keeping it spares the CPU after each deploy |

Uploaded files are served by the app at `/media/...` with `Cache-Control: public, max-age=31536000, immutable`. Nothing is stored or served from an outside service.

## 4. After the first start

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the app's environment, then:

```bash
docker compose exec app node scripts/seed.mjs
```

It creates the indexes and the owner account **only if there is no user yet**. Running it again changes nothing. It adds no content: works, awards and texts are added from the dashboard at `/ar/admin`.

| Task | Command |
|---|---|
| Create another admin, or reset a password | `docker compose exec app node scripts/create-admin.mjs owner@example.com 'new-password'` |
| Sample content for a **test** instance (never in production) | `docker compose exec app node scripts/seed.mjs --demo` |
| Refresh every page after editing the database by hand | restart the container, or `curl -X POST -H "Authorization: Bearer $REVALIDATE_SECRET" http://app:3000/api/revalidate` |

No scheduled jobs. No automatic migration.

## 5. Health check

`GET /api/health`, no authentication, never cached:

- `200 {"status":"ok"}`: the app and MongoDB are answering.
- `503 {"status":"error","database":"unreachable"}`: MongoDB is not answering (ping times out after 3 s).

The image already has a Docker `HEALTHCHECK` on this path (every 30 s).

## 6. Changes in this version

First deployment on this server (replaces the old Vite site from the `main` branch).

- Services: the app + MongoDB 8. No Redis, no outside storage, no email service.
- Data folder: `/data/uploads` (uid 1000).
- At startup the app waits for MongoDB, then refreshes on its own the pages that were prerendered without data during the build (log: `[startup] Pages refreshed from the database.`).
- Uploads go through Server Actions: up to 32 MB per request (25 MB video, the rest images).
- The repository's `docker-compose.yml` is for **local development only** (a MongoDB on 127.0.0.1); it is not the production compose.
