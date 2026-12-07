# EdgeSync website

The marketing website for EdgeSync, an offline-first sync engine for applications on disconnected networks. It covers the home page, product pages (How it works, Defense, Industrial, About), the design-partner program and contact forms.

Built with Astro 7, React 19 islands and Tailwind CSS 4, and hosted on Cloudflare Workers. Pages are prerendered to static HTML. Only the form endpoints run as Worker code.

## Requirements

- Node.js 24 (see `.nvmrc`; `package.json` requires at least 22.23.4)
- npm (the lockfile is `package-lock.json`)

## Getting started

```sh
npm ci
npm run dev          # http://localhost:4321
```

## Scripts

| Command             | What it does                                                               |
| ------------------- | -------------------------------------------------------------------------- |
| `npm run dev`       | Starts the Astro dev server with hot reload                                |
| `npm run build`     | Builds the site into `dist/` (`dist/client` static, `dist/server` Worker)  |
| `npm run preview`   | Builds, then serves the build with the Cloudflare runtime (`wrangler dev`) |
| `npm run lint`      | ESLint and a Prettier check                                                |
| `npm run format`    | Formats the code with Prettier                                             |
| `npm run typecheck` | `astro check` (TypeScript and Astro templates)                             |
| `npm test`          | Unit and component tests (Vitest)                                          |
| `npm run test:e2e`  | Builds, then runs end-to-end and accessibility tests (Playwright)          |
| `npm run deploy`    | Builds and deploys to Cloudflare with Wrangler                             |

## Project layout

```text
src/
  pages/           One file per route (index, how-it-works, defense, ...)
  components/      Shared components; home/ and how/ hold page sections
  layouts/         BaseLayout: head, SEO tags, header, footer, skip link
  config/site.ts   Site-wide copy and switches (nav, footer, contact, banner)
  content/         claims.yml, the register of every product claim and its status
  lib/             Plain TypeScript helpers, unit tested
  styles/          global.css with the Tailwind theme tokens
public/            Files served as-is (favicon, Open Graph images)
tests/
  unit/            Vitest tests
  e2e/             Playwright tests, including axe accessibility checks
test-lists/        The website test list each test traces back to
docs/audit/        Design audit of the reference theme
```

### Product claims

Every capability on the site is backed by a row in `src/content/claims.yml` with a status (for example Available, In development or Planned). Pages read their claims from the register, and a test fails when a page shows a claim that has no row for that route. To change what the site says a feature can do, edit the register, not the page.

## Testing

```sh
npm test             # unit and component tests
npm run test:e2e     # builds, then runs Playwright against `astro preview` on port 4321
```

The first Playwright run needs a browser: `npx playwright install chromium`. Only one preview server can use port 4321, so stop any other `astro preview` before running the end-to-end tests.

## Branches, commits and releases

Work follows a dev → main pull-request flow:

1. Every change starts from a GitHub issue.
2. Branch from `dev` as `<type>/<issue>-<short-name>`, for example `feat/8-forms-security-legal`. The type is one of `feat`, `fix`, `docs`, `ci`, `build`, `hotfix` or `backport`.
3. Commit subjects follow [Conventional Commits](https://www.conventionalcommits.org/), for example `feat(pages): add contact page`. End each message with `Refs #<issue>`.
4. Pushing a branch opens a pull request into `dev`. CI runs lint, type checks, unit tests, the build and the Playwright suite, and the pull request merges itself when CI passes.
5. `dev` is merged into `main` the same way. On `main`, release-please keeps a release pull request with the next version and `CHANGELOG.md`. Merging it tags the release.

`dev` and `main` are protected: no direct pushes. Don't edit the version, `CHANGELOG.md` or tags by hand.

## Deploying to Cloudflare

The site deploys as a Cloudflare Worker with static assets. The Worker is named `edgesync-website` (set in `wrangler.jsonc`). `npm run build` writes the deploy config to `dist/server/wrangler.json`, which `wrangler deploy` picks up.

### Recommended: Workers Builds (Git integration)

Cloudflare builds and deploys straight from GitHub, so no Cloudflare token is stored in this repository.

1. In the Cloudflare dashboard, go to **Workers & Pages → Create → Import a repository** and pick this repository.
2. Use these settings:

   | Setting                              | Value                                                      |
   | ------------------------------------ | ---------------------------------------------------------- |
   | Project name                         | `edgesync-website` (must match `name` in `wrangler.jsonc`) |
   | Production branch                    | `main`                                                     |
   | Build command                        | `npm run build`                                            |
   | Deploy command                       | `npx wrangler deploy`                                      |
   | Non-production branch deploy command | `npx wrangler versions upload`                             |
   | Root directory                       | `/`                                                        |

3. Under **Settings → Build → Variables and secrets**, add the build variable `SITE_URL` with the production origin, for example `https://edgesync.example`. It is read at build time for canonical URLs and Open Graph tags; without it they point at `http://localhost:4321`. If the build uses an older Node.js, also add `NODE_VERSION` = `24`.
4. Every push to `main` deploys production. Pushes to other branches, such as `dev`, upload a preview version with its own URL.

### Manual deploy from a machine

```sh
npx wrangler login       # once; opens Cloudflare in the browser
SITE_URL=https://edgesync.example npm run deploy
```

To check the build without deploying, run `npm run build && npx wrangler deploy --dry-run`.

### Form settings

The form endpoints (`/api/apply` and `/api/contact`) read two runtime settings of the Worker. They are not build variables.

- **`FORM_WEBHOOK_URL`** (secret, needed for forms to send): where valid submissions are posted as JSON. Set it under **Worker → Settings → Variables and secrets** as type _Secret_, or run `npx wrangler secret put FORM_WEBHOOK_URL`. Until it is set, the endpoints answer 503 and the forms show an "email us" message. The URL is never returned to visitors or written to logs.
- **`FORM_RATE_LIMIT`** (KV namespace, optional): keeps the limit of 5 submissions per address per 10 minutes across Worker instances. Without it, each instance keeps its own count in memory. To add it, run:

  ```sh
  npx wrangler kv namespace create FORM_RATE_LIMIT
  ```

  Then add the printed id to `wrangler.jsonc`:

  ```jsonc
  "kv_namespaces": [{ "binding": "FORM_RATE_LIMIT", "id": "<namespace id>" }]
  ```

`wrangler.jsonc` also sends `/api/*` to the Worker before static assets, so forms posted without JavaScript reach the endpoints, and it serves the custom 404 page for unknown URLs.

### Custom domain

Under **Worker → Settings → Domains & Routes → Add → Custom domain**, enter the domain. Its DNS zone must be on the same Cloudflare account. Then set `SITE_URL` to that origin and redeploy.

## License

[Apache 2.0](LICENSE)
