# sacherd.sacal.dev

The public website of **Sac Herd** (the app: `~/github/sacalito/herdr-app`), live at https://sacherd.sacal.dev.
The app and herdr-web (`~/github/sacalito/herdr-web`) are built to work together: the home page says so (section
`#herdr-web`, link `HERDR_WEB_URL` in `app/site.ts`).
A static marketing site: landing page, privacy policy, support, terms, 404. Plus `/updates`: the app's over-the-air
update server and its "update ready" pushes (below), and `/crashes`: the app's crash reports (below). Those are the only parts with bindings and secrets.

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
| `app/site.ts` | Every shared URL and fact: `APP_STORE_URL` (empty = App Store button hidden), `MAC_DMG_URL` (Sac Herd for Mac), `INSTALL_CMD` (the one-line install, Mac + Linux), `LINUX_*` (Sac Herd for Linux: apt repository, setup lines), APK, source, issues, dates, `pageMeta()` |
| `app/routes.ts` | The list of pages |
| `app/routes/` | `home.tsx`, `privacy.tsx`, `support.tsx`, `terms.tsx`, `not-found.tsx` (catch-all, status 404) |
| `app/components/` | `chrome.tsx` (header, footer, `Downloads` = hero buttons, `DownloadCards` = platform cards of home `#download`, `CopyCode` = command block with Copy, phone frame, text page layout), `icons.tsx`, `not-found.tsx` |
| `app/app.css` | All styles. Colors are tokens on `:root`: the app's atom-one-dark, and its paper theme under `prefers-color-scheme: light` |
| `public/` | `shots/*.webp` (app screenshots, 780 px wide, demo data), `cat.webp` + icons (from herdr-app `assets/icon.png`), `og.png` (1200x630), `robots.txt`, `sitemap.xml`, `site.webmanifest` |
| `workers/app.ts` | The Worker: `/updates/*` -> `workers/ota.ts`, `/crashes*` -> `workers/crashes.ts`, the rest -> React Router; security headers on all |
| `workers/crashes.ts` | Crash reports from the app, R2 `crashes/` |
| `workers/auth.ts` | Bearer token check (constant time), shared by both |
| `workers/ota.ts` | OTA update server (expo-updates protocol v1) on R2 bucket `sacherd-updates` |
| `workers/mac.ts` | Update feed of the native Mac app (herdr-app `mac/`): `/mac/app/latest.json` + `/mac/app/<version>/<file>.tar.gz` (the app's updates) and `<file>.dmg` (first installs) on R2 `mac/`, PUT with Bearer OTA_PUBLISH_TOKEN, latest.json last (refused while its targets or its optional `"dmg"` are missing). `GET /mac/download` = 302 to latest.json's `dmg` (404 while there is none). Publisher: herdr-app `mac/scripts/sacherd-publish.sh [--dmg <file.dmg>] <tarball>` |
| `workers/apt.ts` | apt repository of Sac Herd for Linux (2026-12-07): `/apt/sacherd.gpg`, `/apt/dists/stable/...` (InRelease written last, Acquire-By-Hash), `/apt/pool/main/s/sacherd/*.deb` on R2 `apt/`, PUT with Bearer OTA_PUBLISH_TOKEN, strict path list. Publisher: herdr-app `mac/scripts/sacherd-apt-publish.sh` (CI job `linux` in `mac-release.yml`) |
| `workers/push.ts` | "Sac Herd update ready" pushes (APNs + FCM) after a publish, `/updates/devices` |
| `scripts/deploy.sh` | Deploy (below) |

## Run, check, deploy
Package manager = **Bun** (`bun.lock`, pinned in `package.json` `packageManager`) since 2026-12-01. No npm, no `package-lock.json`.
```bash
bun install
bun run dev        # http://localhost:5173
bun run check      # wrangler types + react-router typegen + tsc + build
bun run preview    # serve the build (restart it after every build)
bun run deploy     # scripts/deploy.sh
```
`bun run deploy` refuses uncommitted changes, runs `bun run check`, then `wrangler deploy`, then `git push`:
what is live is always a commit that is in GitHub. Nothing deploys on push. Login: `CLOUDFLARE_API_TOKEN`, or a
token file named in `CF_TOKEN_FILE`, or wrangler's saved login (`bunx wrangler login`).

## Common changes
- **The App Store link exists:** set `APP_STORE_URL` in `app/site.ts`. The button appears and the "on its way" line goes.
- **Mac download:** the "Download for Mac" buttons (`Downloads` in `chrome.tsx`, home `#mac`, support `#mac`) link to
  `MAC_DMG_URL` = `/mac/download`, which follows the newest release: nothing to change here for a new version, but
  the release must be published with `--dmg` (a release without one makes the link 404). Mac facts live in home
  `#mac` + `#mac-install`, support `#mac` and privacy `#mac` (no analytics or telemetry; crash reports only, since 2026-12-06).
- **Linux (since 2026-12-07):** the same desktop app from the apt repository (`workers/apt.ts`); nothing to change for a new
  version. Linux facts live in `LINUX_*` + `INSTALL_CMD` (`app/site.ts`), home `#mac` (`#linux`) + `#download`
  (`#install`, `#linux-install`), support `#linux` and privacy `#linux` (sends us nothing: no crash reports, no telemetry).
- **New page:** add the route file, list it in `app/routes.ts` and in `public/sitemap.xml`, use `pageMeta()`.
- **New screenshot:** 780 px wide WebP in `public/shots/`, shown with `<Phone shot="name" h={height} />`.
- **New app icon:** regenerate `public/cat.webp` (360), `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` (180), `favicon.ico` and `og.png`.

## OTA updates (`/updates`, `workers/ota.ts`)
The Sac Herd app's JS updates, self-hosted (no EAS). App side, runtimes, publishing and rollback: herdr-app `CLAUDE.md` -> OTA updates.
- Endpoints: `GET /updates/manifest` (expo-updates protocol v1, multipart, signed RSA-SHA256 keyid `main`:
  the newest update, `noUpdateAvailable` or `rollBackToEmbedded`), `GET|HEAD /updates/assets/<sha256>`
  (immutable). Bearer `OTA_PUBLISH_TOKEN`: `PUT /updates/assets/<sha256>?ext=`, `POST /updates/publish`,
  `POST /updates/rollback`, `POST|GET /updates/runtime`, `GET /updates/history`. Details at the top of `workers/ota.ts`.
- R2 `sacherd-updates`: `assets/<sha256>` (content-addressed, never changed), `updates/<channel>/<platform>/<runtime>/<time>_<id>.json`
  (history), `pointers/<channel>/<platform>/<runtime>.json` (what is served; written last = atomic), `runtimes/<platform>/<runtime>.json`
  (a native build exists). Nothing is ever deleted.
- Secrets (`bunx wrangler secret put`): `OTA_SIGNING_KEY` (PEM, PKCS#1 or PKCS#8; matches the app's `certs/certificate.pem`)
  and `OTA_PUBLISH_TOKEN`. Neither set = manifests fail with 500 when the app asks for a signature / publishing answers 503.
- Privacy: nothing about the phones is logged or stored by `/updates`, except the push tokens of `/updates/devices`
  (below); observability stays off. Keep `app/routes/privacy.tsx` true to this.
- Local test: `bun run build && bunx wrangler dev --local --env-file <file with both secrets>` (local R2 simulation).

## "Update ready" pushes (`workers/push.ts`, since 2026-12-03)
- The app (herdr-app `src/ui/update-push.ts`) registers its APNs / FCM token while its notifications are on:
  `POST /updates/devices` JSON `{token, platform, runtimeVersion, channel}`, `DELETE` `{token, platform}` when turned
  off. Bearer `CRASH_INGEST_TOKEN` (the crash token, built into the app), 10/min per IP (rate limit `PUSH_RATE`).
- R2 `devices/<platform>/<sha256(token)>.json` (also in customMetadata). Deleted on APNs 410 / BadDeviceToken, FCM
  UNREGISTERED, or no refresh in 60 days (the app re-sends weekly).
- `POST /updates/publish` stores the update, answers, then (`ctx.waitUntil`) pushes to every device of that channel +
  platform + runtime: title "Sac Herd update ready", body = the message (first line, if <= 80 chars) + "Open the app
  to update.", data `{kind: "ota", updateId}`. `notify: false` in the body skips it. Rollbacks never push.
- APNs: production host (TestFlight = production), ES256 JWT (WebCrypto), topic = var `APNS_TOPIC`. FCM HTTP v1, data
  only, Android channel `updates`. Secrets (`bunx wrangler secret put`): `APNS_KEY` (.p8 text), `APNS_KEY_ID`,
  `APNS_TEAM_ID`, `FCM_SERVICE_ACCOUNT` (service account JSON). A platform without its secrets is skipped.
- Results go to the Worker log (`push <platform>/<channel>/<runtime>: N/M sent, K removed`); observability is off,
  so only `wrangler tail` shows them.

## Crash reports (`/crashes`, `workers/crashes.ts`, since 2026-12-02)
The app sends its saved crash report at the next launch (herdr-app `src/ui/crash-report.ts`).
- `POST /crashes` (Bearer `CRASH_INGEST_TOKEN`, built into the app: it only stops random traffic): JSON with `report`,
  at most 256 KB (413), at most 10 per minute per IP (rate limit binding `CRASH_RATE`, 429). Stored as
  `crashes/<newest-first key>_<uuid>.json` in R2 `sacherd-updates`. Bots or junk show up here: tighten the cap / limit.
- Read (Bearer `OTA_PUBLISH_TOKEN`): `GET /crashes?limit=` (newest first) and `GET /crashes/<id>`; herdr-app
  `node tools/crash.mjs list|show <id>`.
- Secret `CRASH_INGEST_TOKEN` (`bunx wrangler secret put`); not set = 503. Privacy: no device id, IP not stored;
  `app/routes/privacy.tsx` says what a report holds: keep it true.
