# sacherd.sacal.dev

The website of [Sac Herd](https://github.com/sacalito/herdr-app), a native iOS, iPad and Android app for
[herdr-core](https://herdr.dev/core): your coding agents, in your pocket. Built to work together with
[herdr-web](https://github.com/sacalito/herdr-web), the web UI.

Live at **https://sacherd.sacal.dev**

| Page | What |
|---|---|
| [`/`](https://sacherd.sacal.dev/) | What the app does, how it connects, how to get started, downloads |
| [`/privacy`](https://sacherd.sacal.dev/privacy) | Privacy policy (the app collects only crash reports, not linked to you) |
| [`/support`](https://sacherd.sacal.dev/support) | FAQ and how to report a bug |
| [`/terms`](https://sacherd.sacal.dev/terms) | Terms of use |

> Unofficial. Not made by or affiliated with the Herdr team. Herdr, its name and logo belong to them.

## Develop

React Router on Cloudflare Workers, Vite, plain CSS. No database, no storage, no secrets.

```bash
bun install
bun run dev      # local dev server
bun run check    # types + production build
bun run deploy   # check, wrangler deploy, git push (needs a Cloudflare login)
```

Where things are: [`CLAUDE.md`](CLAUDE.md).

## License

Apache-2.0, like the app. Screenshots show demo data.
