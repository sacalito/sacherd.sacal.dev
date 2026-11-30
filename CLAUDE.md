# sacherd.sacal.dev

The public website of **Sac Herd** (the app: `~/github/sacalito/herdr-app`), live at https://sacherd.sacal.dev.
A static marketing site: landing page, privacy policy, support, terms, 404. No data, no bindings, no secrets.

## Rules
- 🚨 **Public repo: nothing private.** No emails, IPs, private hostnames, tokens or personal notes. Contact is
  GitHub issues only. The Cloudflare account ID lives in `wrangler.jsonc` and nowhere else.
- Never "Herdr" or its logo as the site's own name or brand. Keep the unofficial note (`UNOFFICIAL` in `app/site.ts`).
- The privacy policy must stay true to the app. If the app starts to collect or send anything, change
  `app/routes/privacy.tsx` and its date (`POLICY_DATE` in `app/site.ts`) before that version ships.
- No analytics, no cookies, no third-party requests (fonts are self-hosted through `@fontsource-variable`).

## Stack
React Router (framework mode, SSR) on a Cloudflare Worker, Vite, plain CSS. Worker `sacherd-sacal-dev` on the
custom domain `sacherd.sacal.dev`.

| Path | What |
|---|---|
| `app/site.ts` | Every shared URL and fact: `APP_STORE_URL` (empty = App Store button hidden), APK, source, issues, dates, `pageMeta()` |
| `app/routes.ts` | The list of pages |
| `app/routes/` | `home.tsx`, `privacy.tsx`, `support.tsx`, `terms.tsx`, `not-found.tsx` (catch-all, status 404) |
| `app/components/` | `chrome.tsx` (header, footer, download buttons, phone frame, text page layout), `icons.tsx`, `not-found.tsx` |
| `app/app.css` | All styles. Colors are tokens on `:root`: the app's atom-one-dark, and its paper theme under `prefers-color-scheme: light` |
| `public/` | `shots/*.webp` (app screenshots, 780 px wide, demo data), `cat.webp` + icons (from herdr-app `assets/icon.png`), `og.png` (1200x630), `robots.txt`, `sitemap.xml`, `site.webmanifest` |
| `workers/app.ts` | The Worker: React Router handler + security headers |
| `scripts/deploy.sh` | Deploy (below) |

## Run, check, deploy
```bash
npm install
npm run dev        # http://localhost:5173
npm run check      # wrangler types + react-router typegen + tsc + build
npm run preview    # serve the build (restart it after every build)
npm run deploy     # scripts/deploy.sh
```
`npm run deploy` refuses uncommitted changes, runs `npm run check`, then `wrangler deploy`, then `git push`:
what is live is always a commit that is in GitHub. Nothing deploys on push. Login: `CLOUDFLARE_API_TOKEN`, or a
token file named in `CF_TOKEN_FILE`, or wrangler's saved login (`npx wrangler login`).

## Common changes
- **The App Store link exists:** set `APP_STORE_URL` in `app/site.ts`. The button appears and the "on its way" line goes.
- **New page:** add the route file, list it in `app/routes.ts` and in `public/sitemap.xml`, use `pageMeta()`.
- **New screenshot:** 780 px wide WebP in `public/shots/`, shown with `<Phone shot="name" h={height} />`.
- **New app icon:** regenerate `public/cat.webp` (360), `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` (180), `favicon.ico` and `og.png`.
