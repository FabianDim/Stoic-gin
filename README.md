# Stoic Gin

[![CI](https://github.com/FabianDim/Stoic-gin/actions/workflows/tests.yml/badge.svg)](https://github.com/FabianDim/Stoic-gin/actions/workflows/tests.yml)

The Stoic Gin storefront: a React and TypeScript website with product browsing, a persistent shopping cart, Stripe Checkout, a stockist map, a contact form, and the Silver Muse journal.

The Express API runs locally on Node.js and in production inside a Cloudflare Worker. The Worker serves the Vite frontend and `/api` routes from the same origin. Contact submissions are verified with Google reCAPTCHA Enterprise and stored in Supabase.

## Quick start

Use **Node.js 24** (also used by CI). All commands run from the repository root; there is no nested application directory.

```sh
git clone https://github.com/FabianDim/Stoic-gin.git
cd Stoic-gin
npm ci
npm ci --prefix server
```

Copy `.env.example` to `.env` and `server/.env.example` to `server/.env`, then fill in the settings for the integrations you need. In PowerShell:

```powershell
Copy-Item .env.example .env
Copy-Item server/.env.example server/.env
```

Do this only for a new checkout; keep your existing environment files when updating.

```sh
npm run dev
```

Open `http://localhost:5173`. This starts Vite and the Express server together. Vite proxies `/api` to `http://localhost:5000`. The storefront can be browsed without service credentials; checkout, Maps, and contact submissions require their respective settings.

## Configuration

Local environment files are ignored by Git. Never put server secrets in a `VITE_` variable: Vite embeds those values in the browser bundle.

| Setting | Where | Purpose |
| --- | --- | --- |
| `VITE_GOOGLE_MAP_API_KEY` | Root `.env` | Google Maps browser key for the stockist locator |
| `VITE_GOOGLE_MAP_ID` | Root `.env` | Google Maps map ID used by advanced markers |
| `STRIPE_SECRET_KEY` | `server/.env` | Stripe Checkout and payment-status lookup |
| `SUPABASE_URL`, `SUPABASE_SECRET_KEY` | `server/.env` | Backend storage for contact submissions; use a server-only secret key |
| `RECAPTCHA_SITE_KEY`, `RECAPTCHA_PROJECT_ID`, `RECAPTCHA_API_KEY` | `server/.env` | reCAPTCHA Enterprise assessments |
| `RECAPTCHA_ALLOWED_HOSTNAMES` | `server/.env` | Comma-separated hostnames, without schemes or paths |
| `RECAPTCHA_MIN_SCORE` | `server/.env` | Minimum accepted score; defaults to `0.5` |
| `CLIENT_URL` | `server/.env` | Local frontend origin, normally `http://localhost:5173` |
| `PORT` | `server/.env` | API port, normally `5000` |

The contact form fetches its public CAPTCHA key from `/api/contact/config`; `VITE_GOOGLE_RECAPTCHA_CLIENT_ID` in the example file is a legacy setting and is not used by that form. Allow the development and production hostnames on the Google keys. The assessment API key must permit reCAPTCHA Enterprise in the configured project.

If you change the API port, set `VITE_API_TARGET` in the shell running Vite to the matching URL. `vite.config.ts` reads it from the process environment.

The Stripe product IDs in `shared/StoicProducts.ts` and `server/src/constants/products.ts`, plus the shipping rate in `server/src/stripe-intergration.ts`, must belong to the same Stripe account and test/live mode as the secret key. Checkout uses server-side AUD pricing and Australian shipping addresses. Verify with Stripe test-mode resources before accepting orders. PayPal is not implemented.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run the frontend and API together |
| `npm run dev:frontend` | Run Vite only |
| `npm run dev:server` | Run the API with TypeScript reloads |
| `npm run build` | Compile the backend, type-check the app, and build the frontend into `dist/` |
| `npm run preview` | Preview the built frontend only; does not start the API |
| `npm test` | Run Jest client, server, and database unit tests |
| `npm run test:watch` | Run Jest in watch mode |
| `npm run test:ci` | Run Jest with coverage thresholds |
| `npm run build:worker` | Bundle the Worker without deploying |
| `npm run test:worker` | Bundle and test the Worker locally; run `npm run build` first |
| `npm run dev:worker` | Serve the built frontend and API with Wrangler locally |
| `npm run lint` | Run ESLint |
| `npm run deploy` | Build and publish the frontend and Worker to Cloudflare |

## Project structure

```text
.github/          GitHub Actions and branch-ruleset template
client/src/       React pages, components, styles, and assets
public/           Static assets copied into the frontend build
server/src/       Express API, Stripe, CAPTCHA, and contact storage
shared/           Product catalogue shared with the frontend
supabase/         Supabase configuration and versioned migrations
tests/            Client, API, database, and Worker runtime tests
worker/           Cloudflare adapter for the Express API
index.html        Vite HTML entry point
vite.config.ts    Frontend aliases and local API proxy
wrangler.jsonc    Worker entry point, assets, and runtime settings
```

Edit Silver Muse journal entries in `client/src/content/silver-muse.json`; see the [content guide](client/src/content/README.md). Place its images under `public/images/silver-muse/`.

Backend JavaScript is currently committed beside its TypeScript source. After changing server TypeScript, run `npm run build:server` and commit the generated JavaScript as well. CI rejects mismatches.

## Tests and CI

Run the same core checks as GitHub Actions:

```sh
npm run test:ci
npm run lint
npm run build
npm run test:worker
```

Jest covers the cart, checkout, payment results, catalogue consistency, stockists, journal routes, contact UI, and contact storage. Coverage thresholds apply to the modules listed in `jest.config.cjs`: 85% statements, lines, and functions; 75% branches. The HTML report is at `coverage/lcov-report/index.html`.

Worker tests run the built app in Miniflare and intercept outbound requests to Stripe, Google, and Supabase. They verify frontend assets, direct page links, API routing, checkout, and contact submissions without making real payments or saving live contact records. They do not replace a deployed browser smoke test with the live Google SDK and Stripe test mode.

[GitHub Actions](.github/workflows/tests.yml) runs **Tests and build** for pull requests targeting `main`, pushes to `main`, merge queues, and manual dispatch. It installs both lockfiles from the root, runs the checks above, verifies generated backend JavaScript, and uploads coverage.

The [branch-ruleset template](.github/rulesets/main.json) requires a pull request and the **Tests and build** check. Keeping this file in Git does not activate it; a repository administrator can import it in the repository's GitHub ruleset settings.

## Cloudflare deployment

`wrangler.jsonc` configures the `stoic-gin` Worker to serve `dist/`, route `/api` requests to Express, and fall back to React for page URLs such as `/checkout` and `/silver-muse`.

For Git-based Workers builds, use:

| Setting | Value |
| --- | --- |
| Root directory | Repository root (`/`), replacing the old `vite-project` setting |
| Build command | `npm run build` |
| Deploy command | `npm run deploy:worker` |
| Node version | `24` |
| Build variables | `VITE_GOOGLE_MAP_API_KEY`, `VITE_GOOGLE_MAP_ID` |

For a manual deployment from the repository root:

```sh
npx wrangler login
npx wrangler secret put STRIPE_SECRET_KEY
npx wrangler secret put SUPABASE_SECRET_KEY
npx wrangler secret put RECAPTCHA_API_KEY
npm run deploy
```

Configure `SUPABASE_URL`, `RECAPTCHA_SITE_KEY`, `RECAPTCHA_PROJECT_ID`, and `RECAPTCHA_ALLOWED_HOSTNAMES` as Worker runtime variables. Review the values already in `wrangler.jsonc` for your account and domains. Runtime bindings are separate from Vite build variables and `server/.env`. The `keep_vars` option preserves dashboard-managed variables; explicit values in the config take precedence.

Keep `CLIENT_URL` and `FRONTEND_URL` empty in production to use the hostname being visited for Stripe return URLs. A nonempty value pins the return destination. To attach a custom domain, configure it on the Worker and record its route in `wrangler.jsonc`, then update Google's allowed domains and the CAPTCHA hostname setting.

For local Worker testing, run `npm run build`, copy `.dev.vars.example` to `.dev.vars`, add test credentials and any contact settings, and run `npm run dev:worker`. Open `http://localhost:8787` and rebuild after frontend changes.

## Supabase files

Run Supabase CLI commands from the repository root, where `supabase/config.toml` and `supabase/migrations/` live. Do not create a second configuration under `server/`. The existing local Supabase `project_id` is retained so moving the source does not rename the local database environment.

Versioned migrations describe the database schema. Local CLI link metadata under `supabase/.temp/` stays ignored. The application uses `server/src/database/database-singleton.ts` and the backend environment settings independently of CLI linking.
