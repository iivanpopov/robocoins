# RoboCoins

Mobile-first school rewards SPA for students, teachers and administrators.
Original idea: [VladRys](https://github.com/VladRys).

## Local development

Use Node.js 26 and the pnpm version pinned in `package.json`. Copy `.env.example` to `.env`
and set `VITE_API_URL` to the API origin without a trailing slash. For a local backend,
override it in `.env.development`.

```sh
pnpm install --frozen-lockfile
pnpm --filter './packages/*' build
pnpm dev
```

Rebuild the workspace packages after editing them. The lint rules run from the built plugin.
Shared domain modules live in `src/routes/-features/<domain>/`. Import their `index.ts`
through the domain path, e.g. `#/routes/-features/transactions`. Compose role-specific
controls in the route. Features cannot import route branches or form dependency cycles.

## Verification

```sh
pnpm check
pnpm lint:css
pnpm test:unit
pnpm exec playwright install chromium
pnpm test:browser
```

- Unit tests cover helpers, hooks, the two workspace packages and commit rules. The
  lint suite runs the installed linter against valid and invalid fixture files.
- Browser tests use mobile Chromium, a production build, and mocked `/api` responses.
  They exercise navigation, login, session expiry, logout and registration. The preview
  server uses port 4173. Set `PLAYWRIGHT_PREBUILT=1` only after building with `VITE_API_URL=/api`.
- CI runs on pull requests to `main`, pushes to `main`, and manual dispatch. To refresh
  the checked-in contracts run `pnpm gen:api` against the same API as CI (repository
  variable `VITE_API_URL`, default `https://api.robocoins.tech`), then `pnpm build`.
  Include new, modified and deleted files under `generated/api` and `generated/routeTree.gen.ts`.
- `pnpm analyze` writes `dist/bundle-analysis.html`.

Lefthook normalizes the subject locally on `prepare-commit-msg`. The `commit-msg` hook
checks Conventional Commits and requires exactly one 🦩 prefix, e.g.
`🦩 fix(auth): clear stale session`. Git-generated merge, revert and autosquash messages are exempt.

## Production API contract

The SPA uses the configured API origin directly, with credentials and a fresh
`X-Request-ID` per request. For the deployed frontend origin, verify both the preflight
and a regular response (an anonymous `401` is expected):

```sh
curl -i -X OPTIONS https://api.robocoins.tech/auth/me \
  -H 'Origin: https://robocoins.tech' \
  -H 'Access-Control-Request-Method: GET' \
  -H 'Access-Control-Request-Headers: X-Request-ID'

curl -i https://api.robocoins.tech/auth/me \
  -H 'Origin: https://robocoins.tech' \
  -H 'X-Request-ID: 5f76ad486078414bb49e58a25e004ef6'
```

Both responses must allow the exact origin and credentials. The preflight must allow
the method and `X-Request-ID` and return a positive `Access-Control-Max-Age` (currently
600 seconds). Actual responses, including errors, must echo the ID and expose it via
`Access-Control-Expose-Headers: X-Request-ID`. The backend should log this same ID so
support can correlate the code shown in the UI with the Sentry `request_id` tag.
To check logging, use a fresh ID and look it up in backend logs.

Set `VITE_SENTRY_DSN` to enable production error reporting. The Sentry plugin detects
the release from CI or Git. To override it, set `SENTRY_RELEASE` in the build environment.
Source map uploads additionally require `SENTRY_ORG`, `SENTRY_PROJECT` and `SENTRY_AUTH_TOKEN`.
