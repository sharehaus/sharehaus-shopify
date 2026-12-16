# ShareHaus Shopify — Tests

## Layers

| Layer | Command | Coverage |
|---|---|---|
| Static | `npm run typecheck` / `npm run lint` | TypeScript, ESLint, React Router types |
| Smoke tests | `npm test` (runs `tests/smoke/*.test.ts`) | Runtime env validation, linked Shopify config, PostgreSQL Prisma schema/migration, secret hygiene, navigation, approved welcome copy, absence of scaffold metadata |
| Unit tests | `npm test` (runs `tests/unit/*.test.ts`) | Destination safety, merchant state/checklist derivation, purchase status/tracking/recovery mapping, Gateway client auth/envelope/retry/timeout/publication contracts |
| Build | `npm run build` | Production React Router server/client build |
| Shopify config | `npx shopify app config validate` | Local app configuration against Shopify schema |
| Visual / responsive review | Playwright against the built UI/preview harness | Primary states, mobile/desktop layout, no horizontal overflow, image loading, browser console errors |
| Store verification | Shopify Admin on the development store | Embedded install/auth/render; currently blocked by Shopify Cloudflare Turnstile in automated Playwright (see `docs/ACCEPTANCE_EVIDENCE.md`) |

## Environment inputs

- `DATABASE_URL` — PostgreSQL connection string used by Prisma.
- `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_APP_URL`, `SCOPES` — injected by Shopify CLI during `shopify app dev`; supplied by the Coolify environment in production.
- `SHAREHAUS_PORTAL_MODE` — `workspace` (default) or `studio` for the retained future Studio launch.
- `SHAREHAUS_WORKSPACE_URL` — HTTPS base URL for the temporary WordPress Workspace tenant (defaults to the verified staging subsite).
- `SHAREHAUS_CORPORATE_URL` — HTTPS corporate site used for new-merchant onboarding intake.
- `SHAREHAUS_STUDIO_URL` — Studio base URL used only when `SHAREHAUS_PORTAL_MODE=studio`.
- Local `.env` is gitignored; commit only `.env.example` placeholders.

## Fixtures and cleanup

Smoke and unit tests operate on repository configuration and pure functions; they do not connect to Shopify or mutate store data. Store installation/auth checks must use the development store only and must not be run against production. Never commit `.shopify/`, `.auth/`, `.env`, browser storage state or test reports.

## Current limits

Playwright admin E2E against the live development store is not yet checked in because Shopify's account login presented a Cloudflare Turnstile verification challenge to automated Chromium. Gateway contract integration tests remain blocked until the handshake/readiness contracts in `docs/GATEWAY_CONTRACT_REQUEST.md` are implemented. Product publishing and Shopify order ingestion code will be added only when those contracts and the minimal required Shopify scopes are confirmed.
