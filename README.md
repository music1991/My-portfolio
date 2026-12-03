# Sebastián Soraire · Portfolio

[![CI](https://github.com/music1991/My-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/music1991/My-portfolio/actions/workflows/ci.yml)

Personal portfolio and blog: **[ing-soraire.24studio.net](https://ing-soraire.24studio.net)**.
Bilingual (es/en), statically pre-rendered for SEO, with a contact form backed by a small Node API.

## Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, React Three Fiber
- **Backend:** Express (self-hosted) or Vercel serverless, Resend for email
- **Quality:** Vitest, Testing Library, ESLint, GitHub Actions

## Architecture

```
src/
  pages/, sections/, components/   UI
  context/                         language (from the URL) and theme
  seo/                             per-route meta, <head> tags, sitemap: shared by the app and the build
  entities/lib/                    content and pure helpers (projects, stack, blog parser)
  locales/                         es.json / en.json
server/
  lib/contact.cjs                  contact module: validation, HTML-safe email, error handling
  server.cjs                       Express: static site + /api (production)
api/                               Vercel adapters over the same contact module
vite.config.ts                     build plugin that pre-renders one HTML per route + sitemap.xml
```

Key decisions:

- **Static SEO without SSR.** At build time every route and language gets its own HTML with title,
  canonical, hreflang and Open Graph tags plus its content as plain HTML. React mounts on top as usual.
- **Language lives in the URL** (`/about` is Spanish, `/en/about` English), so both versions are indexable.
- **One contact module, two adapters.** `createContactHandler` takes the email sender as a dependency,
  so it is tested without network calls and shared by Express and Vercel.

## Testing

Tests are written test-first against public interfaces (no mocks of internal modules; only the email
provider is replaced by an in-memory fake).

| Area | What is covered |
| --- | --- |
| Contact API | method/required fields/email validation, HTML escaping, provider failures |
| SEO | language resolution from the URL, canonical/hreflang/robots tags, sitemap |
| Blog | article body parser and stable heading ids |
| i18n | Spanish and English have the same keys |

```bash
pnpm test          # run once
pnpm test:watch    # watch mode
pnpm coverage      # coverage report
```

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
