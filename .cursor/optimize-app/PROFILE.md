# Optimization profile: EdgeSync website

Last audit: 2026-12-10 · commit c9cf4a8 · report: audits/2026-12-10.md

## Sources of truth

- `package.json` and `package-lock.json` — scripts and dependency versions
- `.nvmrc` — Node 24 for CI
- `astro.config.mjs` — static output, `SITE_URL`, Cloudflare adapter
- `wrangler.jsonc` — assets, `run_worker_first` for `/api/*`
- `.github/workflows/ci.yml` — lint, typecheck, Vitest, build, Playwright
- `test-lists/website.md` — R24 / T126 security headers (still a todo)
- `src/content/claims.yml` — claim register
- `README.md` — form webhook, in-memory rate limit, `SITE_URL`

## Running it here

Windows, Node v26.13.1 (newer than `.nvmrc` 24). Checks ran in `%TEMP%\edgesync-audit-20261210` from `git archive` of HEAD, not in the worktree. `git archive` piped through PowerShell corrupts the tar; write the archive to a file first.

Lint, `astro check`, Vitest (98 tests), and `astro build` passed there. `npm audit` was not run. `jscpd --gitignore` failed (that flag is gone in the installed CLI) and was not retried. A 12-line exact-window search over `src/` found no 3-file cluster.

`.cursor/` is not gitignored. This folder is untracked. Do not commit it unless the team wants it in git.

## Accepted trade-offs

- In-memory form rate limit when `FORM_RATE_LIMIT` KV is unset. `README.md` and `src/lib/rate-limit.ts`. Do not report again unless the product is past a single instance.
- GitHub link and the top banner stay off until `src/config/site.ts` switches them on.
- `oxc-transform-react` is a direct dependency because the Astro React integration peers it. Not unused.

## Known false positives

- `public/_headers` is absent in source. The Cloudflare adapter writes a cache-control rule for `/_astro/*` at build time. That generated file is not the security header set from T126.
- Redirect routes (`/defense`, `/industrial`, `/design-partners`) log “file not created, response body was empty”. That is how Astro records a redirect.

## Where to look first

- `src/components/Header.astro` islands (`SolutionsMenu` `client:load`, `HeaderScroll` `client:idle`) — they pull the React client chunk onto every page.
- `public/videos/*.mp4` and `public/images/photos/team-*.png`.
- `src/styles/global.css` font imports (Inter 600 is unused).
- `package.json` dependencies `@fontsource/hedvig-letters-serif`, `quattrocento-sans`, `tasa-orbiter`. A unit test already forbids importing them.

## Baseline history

| Date | Commit | Prod lines (`src/`) | Client JS gzip, home | Home HTML gzip | Shared CSS gzip |
| --- | --- | --- | --- | --- | --- |
| 2026-12-10 | c9cf4a8 | 5906 | 68.8 KB | 10.0 KB | 9.9 KB |

Home JS is `client` 64.2 + `react` 2.9 + `jsx-runtime` 0.3 + `SolutionsMenu` 0.8 + `HeaderScroll` 0.4 + `films` 0.5 + the hero module 0.1, plus `rolldown-runtime` 0.1. `MobileMenu` (1.2 KB) loads only when the viewport matches `max-width: 809.98px`.

## Findings

| ID | First seen | Finding | Status |
| --- | --- | --- | --- |
| OPT-1 | 2026-12-10 | Security headers from T126 are not in the repo | open |
| OPT-2 | 2026-12-10 | Autoplay MP4s, hero-light 12.3 MB | open |
| OPT-3 | 2026-12-10 | Team portraits are multi-megabyte PNGs | open |
| OPT-4 | 2026-12-10 | React client chunk on every page | open |
| OPT-5 | 2026-12-10 | Inter 600 is shipped and unused | open |
| OPT-6 | 2026-12-10 | Three font packages are installed and unused | open |
| OPT-7 | 2026-12-10 | Missing `SITE_URL` publishes localhost canonicals | open |
