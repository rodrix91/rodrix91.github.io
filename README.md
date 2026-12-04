# Rodrix Labs · AI Agent Kits — institutional site

Bilingual (EN/ES) company site for Rodrix Labs, separate from the product store ([rodrix91/rodrix-agent-kits](https://github.com/rodrix91/rodrix-agent-kits)). Live: https://rodrix91.github.io/

- Static HTML, no framework, no third-party scripts, no cookies. Fonts and CSS are first-party. Hosted on GitHub Pages (branch `main`, folder `/docs`), $0.
- Copy and product data: `src/content.mjs` (prices and checkout links mirror the store's `src/config.ts`; update both when they change).
- Build: `npm ci && node src/build.mjs` writes `docs/`. `node scripts/assets.mjs` regenerates `src/og.png` and `src/logo.png`.
- Checks: `node scripts/test.mjs` (offline: content rules, JSON-LD, hreflang, sitemap, axe WCAG AA dark/light desktop/mobile, overflow, CSP errors, menu/theme/language, beacon); `--external` also checks outbound links return 200; `--live` runs everything against https://rodrix91.github.io. `node scripts/lighthouse.mjs` scores mobile and desktop (needs Chrome; set `CHROME_PATH` if not at `/usr/bin/google-chrome`).
- Measurement: the same first-party, cookie-less counter as the store (`POST /m` on the `rodrix-kits-hooks` Worker). Paths are prefixed `/inst` so they do not mix with store pages. Skipped for Do Not Track, Global Privacy Control and automated browsers.
- Rules: no secrets in this repo; no personal social accounts or LinkedIn links; only truthful claims (no invented metrics, customers or testimonials). The team members Steve, Forge, Scout, Herald and Ledger are AI agents and the site says so.
- IndexNow key file at the site root: `4383a870fe3a4606a1a746bce09c3820.txt`.
