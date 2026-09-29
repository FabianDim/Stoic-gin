
# Stoic Gin

React/TypeScript storefront with a Node.js/Express checkout API.

## Install and run

Use Node.js 24, the version used in CI. From `vite-project`:

```sh
npm ci
npm ci --prefix server
npm run dev
```

## Tests

```sh
npm test               # All Jest suites
npm run test:watch     # Watch changed tests
npm run test:ci        # CI mode, coverage and minimum coverage checks
npm test -- --selectProjects server
npm test -- --selectProjects client
```

The client project uses React Testing Library and jsdom; the server project uses
Supertest against the real Express app. External boundaries (Stripe, fetch,
Google Maps and browser navigation) are mocked, and page tests omit decorative
layout and slideshows. Tests use fake data and do not
load `.env`, call Stripe/Google or require API keys.

Coverage includes:

- Checkout API: trusted product pricing, cart validation, return URLs, shipping,
  missing configuration, upstream errors and payment status retrieval.
- Express middleware: allowed/disallowed CORS origins and malformed JSON.
- Cart: add/update/remove/clear, duplicate items, localStorage recovery,
  persistence and invalid quantities.
- Checkout UI: totals, disabled states, duplicate submission, errors, retries and
  navigation to the Stripe URL returned by the API.
- Order results: pending/paid/unpaid/missing/failed verification, cart retention,
  currency display and responses arriving after unmount.
- Storefront/product/cart UI: real routes, quantity controls, adding/removing
  items, cart totals and returning from cancellation.
- Stockists: autocomplete, geocoding, nearest-store selection, marker details,
  failed address lookups and search-widget cleanup.
- API URL helpers, product image resolution, client/server catalogue consistency
  and the Vercel rewrite required for direct checkout/result links.

Coverage thresholds apply to the core modules listed in `jest.config.cjs`:
85% statements, lines and functions; 75% branches. Reports are written to
`coverage/lcov-report/index.html`. This is not whole-repository coverage: static
marketing layouts, unused legacy cart helpers and the unfinished contact form
are outside the suite. These tests do not replace a deployed browser smoke test
of Stripe test-mode checkout or Google's live SDK.

Jest transforms TypeScript/JSX using a test-only Babel transformer. It maps
`import.meta.env` to explicit test environment values and handles Vite aliases
and static assets. The production Vite pipeline is unchanged. CI separately runs
TypeScript through both build commands.

## GitHub Actions and blocking merges

The root `.github/workflows/tests.yml` runs on every pull request targeting
`main`, pushes to `main`, merge queues and manual dispatch. There are no path
filters or failure overrides. The **Tests and build** check requires Jest,
coverage thresholds, both builds and current compiled backend JavaScript to pass.
Coverage is uploaded as an artifact even when a later step fails.

**Committing the workflow does not itself block merges.** A repository admin must
activate the required-check rule in GitHub. The JSON file below is an import
template; keeping it in Git does not apply it automatically.

1. Push these changes on a branch and open a pull request targeting `main`.
2. Let **CI / Tests and build** run once so GitHub recognises the check.
3. Open [repository rulesets](https://github.com/FabianDim/Stoic-gin/settings/rules).
   Use **New ruleset → Import a ruleset** and import
   `.github/rulesets/main.json` from the repository root.
4. Verify enforcement is **Active**, the target is `main`, the bypass list is
   empty, pull requests are required, and **Tests and build** from **GitHub
   Actions** is required with branches up to date. Save the ruleset.

The template requires no human approvals, so solo development remains possible,
but changes must pass through a PR with a successful check. Do not replace other
existing rulesets; this one can be added alongside them.

Alternatively, an administrator with an authenticated GitHub CLI can apply the
template from the repository root:

```sh
gh api --method POST repos/FabianDim/Stoic-gin/rulesets --input .github/rulesets/main.json
```

Run this only once to avoid duplicate rulesets. Verify enforcement in GitHub with
a temporary PR containing a failing test: the check should fail and merging
should be blocked. Fix that test and confirm the check becomes green.

GitHub documents [required status checks](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
and [importing rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository).
Rulesets require an eligible GitHub plan for private repositories.

## Backend builds

The backend currently starts from committed JavaScript in `server/src`.
After changing server TypeScript, run `npm run build --prefix server` and commit
the generated JavaScript with the source. CI detects changes and untracked files
after compilation to prevent an older checkout implementation being deployed.
