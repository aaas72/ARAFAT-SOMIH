# Arafat Somih — Sports Photography Portfolio

A bilingual (Arabic / English) portfolio for a professional football photographer, with a private dashboard for managing works, awards, site text and contact messages. One self-contained system that runs on a single VPS: no third-party backend.

**Stack:** Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · MongoDB · sharp · Docker + Caddy

## What's inside

| | |
|---|---|
| **Pages** | Home, Work (gallery), photo detail, Awards, About + contact form: `/ar/...` and `/en/...` |
| **Dashboard** | `/ar/admin`: works (with automatic EXIF camera data), awards, every site text and image, inbox |
| **SEO** | Server-rendered HTML, per-page titles/descriptions editable in the dashboard, canonical + `hreflang` alternates, Open Graph/Twitter cards, JSON-LD (Person, WebSite, Photograph, Breadcrumbs, ProfilePage), `sitemap.xml` with images, `robots.txt`, readable photo URLs (`/en/work/the-golden-touch`) |
| **Performance** | Public pages are prerendered and cached (served in milliseconds); admin edits refresh them instantly. Images are resized and stripped of EXIF/GPS on upload, then served as AVIF/WebP at the size each screen needs with blur placeholders. Self-hosted fonts, SVG icons, no animation library |
| **Security** | scrypt password hashes, signed httpOnly session cookie, rate-limited login and contact form, every admin action checks the session, uploads validated and re-encoded |

## Project structure

```text
src/
├── app/
│   ├── [locale]/              # root layout (html lang/dir), every page lives under /ar or /en
│   │   ├── (site)/            # pages with footer: home, work, awards, about
│   │   └── (full)/            # full-screen: work/[slug], admin
│   ├── media/[...path]/       # serves uploaded images
│   ├── api/revalidate/        # refresh all cached pages (used by deploy.sh)
│   ├── sitemap.ts · robots.ts · icon.svg
├── actions/                   # Server Actions: admin CRUD, login, contact form
├── components/                # Navbar, Footer, gallery pieces, RichText, JsonLd
├── dictionaries/              # fixed UI text (ar / en)
├── lib/
│   ├── content-schema.ts      # every editable text/image, with defaults → the dashboard is generated from it
│   ├── data.ts                # cached reads ('use cache' + tags)
│   ├── db.ts · auth.ts · media.ts · seo.ts · i18n.ts
└── proxy.ts                   # redirects / → /ar or /en by browser language
scripts/seed.ts                # first content + images, admin account
```

Editable text supports `{word}` to highlight a word and line breaks.

## Local development

Requirements: Node.js 24, Docker (for MongoDB).

```bash
docker run -d --name arafat-mongo -p 127.0.0.1:27017:27017 -v arafat-mongo-data:/data/db mongo:8
cp .env.example .env          # set AUTH_SECRET, REVALIDATE_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run seed                  # sample works/awards + downloads their images + creates the admin
npm run dev                   # http://localhost:3000
```

## Deploying to a VPS

Requirements: a Linux VPS with Docker, and the domain's DNS `A` record (plus `www`) pointing at it. Ports 80 and 443 must be open.

```bash
git clone <repo> arafat && cd arafat
cp .env.example .env          # fill in every value; DOMAIN and NEXT_PUBLIC_SITE_URL use your domain
./deploy.sh                   # builds, starts mongo + app + caddy (HTTPS is automatic)
docker compose run --rm tools npm run seed   # first install only
```

Then remove `ADMIN_PASSWORD` from `.env`. To update the site later: `git pull && ./deploy.sh`.

| Task | Command |
|---|---|
| Logs | `docker compose logs -f app` |
| New admin / reset password | `docker compose run --rm tools npm run create-admin -- you@example.com 'new-password'` |
| Back up the database | `docker compose exec mongo mongodump --archive --gzip > backup-$(date +%F).gz` |
| Back up the images | `docker run --rm -v arafat_uploads:/u -v "$PWD":/b alpine tar czf /b/uploads-$(date +%F).tgz -C /u .` |

Data lives in Docker volumes (`mongo-data`, `uploads`), so rebuilding or restarting never loses content.

## Author

Designed and developed by **Abdellah Sheikh**: [abdellahsheikh.dev](https://abdellahsheikh.dev) · [LinkedIn](https://www.linkedin.com/in/abdellahsheikh)
