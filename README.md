# Sebastián Soraire · Portfolio

[![CI](https://github.com/music1991/My-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/music1991/My-portfolio/actions/workflows/ci.yml)

Personal portfolio and journal: **[ing-soraire.24studio.net](https://ing-soraire.24studio.net)**.
Bilingual (es/en), statically pre-rendered for SEO, with a contact form backed by a small Node API
and a journal ("Diario de un ingeniero en tiempos de IA") with interactive companion pages.

## Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, React Three Fiber
- **Backend:** Express (self-hosted) or Vercel serverless, Resend for email
- **Quality:** Vitest, Testing Library, ESLint, GitHub Actions

## Architecture

```
src/
  pages/, sections/, components/   UI
  components/blog/                 journal reader: index, active section, reading progress
  context/                         language (from the URL) and theme
  seo/                             per-route meta, <head> tags, sitemap: shared by the app and the build
  entities/lib/                    content and pure helpers (projects, stack, journal posts and parser)
  locales/                         es.json / en.json
public/labs/                       interactive companion pages (TDD simulator, security lab) and their models
server/
  lib/contact.cjs                  contact module: validation, HTML-safe email, error handling
  server.cjs                       Express: static site + /api (production)
api/                               Vercel adapters over the same contact module
vite.config.ts                     build plugin that pre-renders one HTML per route + sitemap.xml
```

Key decisions:

- **Static SEO without SSR.** At build time every route and language gets its own HTML with title,
  canonical, hreflang and Open Graph tags plus its content as plain HTML. React mounts on top as usual.
- **Language lives in the URL** (`/journal` is Spanish, `/en/journal` English), so both versions are indexable.
  Switching language keeps the rest of the URL, including the open post (`?nota=<id>`).
- **One contact module, two adapters.** `createContactHandler` takes the email sender as a dependency,
  so it is tested without network calls and shared by Express and Vercel.
- **Interactive pages keep their logic in plain modules.** `public/labs/tdd-simulator.js` is imported
  by the page and by the tests, so the numbers the page shows are the ones the tests check.

## Testing

Tests are written test-first against public interfaces. Only system boundaries are replaced:
the email provider (an in-memory outbox) and browser APIs jsdom lacks (`matchMedia`, `scrollIntoView`, `IntersectionObserver`).

| Area | What is covered |
| --- | --- |
| Redirects | `/blog` and `/en/blog` answer 301 to `/journal`, keeping the query string |
| Contact API | method, required fields and email validation, HTML escaping, single-line subject, provider failures |
| SEO | language resolution from the URL, canonical/hreflang/robots tags, per-page titles, sitemap |
| Journal reader | opening a post from `?nota=`, old `/blog` links landing on `/journal`, English version, unknown ids, index, closing the tab, switching language |
| Journal content | every post complete in es/en, same sections in both, interactive page exists; body parser |
| TDD simulator | running totals per team and the story the page tells over the ten changes |
| Security lab | which attacks each set of checks stops, the suggested next check, and that the ten checks cover the ten attacks |
| i18n | Spanish and English have the same keys |

```bash
pnpm test          # run once
pnpm test:watch    # watch mode
pnpm coverage      # coverage report
```

## Workflow

One branch per change, merged into `test` through a pull request; `test` is merged into `main`.
CI runs lint, tests and build on every pull request and on pushes to `test` and `main`.

## Getting started

Requires Node 22 and pnpm.

```bash
pnpm install
pnpm dev           # http://localhost:5173 (proxies /api to localhost:8787)
```

To run the API locally, create `server/.env` (never commit it):

```
RESEND_API_KEY=...
EMAIL_FROM=...
TO_EMAIL=...
PORT=8787
```

and start it with `pnpm start`.

## Production

`pnpm build` writes the site to `dist/`. `server/server.cjs` serves `dist/` (pre-rendered pages,
security headers, long-lived cache for hashed assets, SPA fallback) and the `/api` routes. It listens
on `PORT` (default `3847`) on `127.0.0.1`, behind Nginx.
