# Arafat Somih — Sports Photography Portfolio

A bilingual (Arabic / English) portfolio for a professional football photographer, with a private dashboard for managing works, awards, site text and contact messages. One self-contained system that runs on a single VPS: no third-party backend.

**Stack:** Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · MongoDB · sharp · Docker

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
│   ├── media/[...path]/       # serves uploaded images and videos (Range requests)
│   ├── api/health/            # 200 when the app and MongoDB answer, 503 otherwise
│   ├── api/revalidate/        # refresh all cached pages (called by the app after it starts)
│   ├── sitemap.ts · robots.ts · icon.png · apple-icon.png
├── actions/                   # Server Actions: admin CRUD, login, contact form
├── components/                # Navbar, Footer, gallery pieces, RichText, JsonLd
├── dictionaries/              # fixed UI text (ar / en)
├── lib/
│   ├── content-schema.ts      # every editable text/image, with defaults → the dashboard is generated from it
│   ├── data.ts                # cached reads ('use cache' + tags)
│   ├── db.ts · auth.ts · media.ts · seo.ts · i18n.ts
├── instrumentation.ts         # checks the environment at startup, refreshes pages once MongoDB answers
└── proxy.ts                   # redirects / → /ar or /en by browser language
scripts/seed.mjs               # indexes + first owner account (--demo: sample content)
scripts/create-admin.mjs       # another admin, or a password reset
```

Editable text supports `{word}` to highlight a word and line breaks.

## Local development

Requirements: Node.js 24, Docker (for MongoDB).

```bash
docker compose up -d          # local MongoDB only (docker-compose.yml is for development)
cp .env.example .env          # MONGODB_URI=mongodb://127.0.0.1:27017/arafat, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run seed -- --demo        # indexes, the admin account and sample content
npm run dev                   # http://localhost:3000
```

## Deployment

See [DEPLOY.md](DEPLOY.md): Docker image, environment variables, data folder, first-run commands and the health check.

## Author

Designed and developed by **Abdellah Sheikh**: [abdellahsheikh.dev](https://abdellahsheikh.dev) · [LinkedIn](https://www.linkedin.com/in/abdellahsheikh)
