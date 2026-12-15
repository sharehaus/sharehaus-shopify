# ShareHaus Shopify — Tests

## Layers

| Layer | Command | Coverage |
|---|---|---|
| Static | `npm run typecheck` / `npm run lint` | TypeScript, ESLint, React Router types |
| Smoke (unit) | `npm test` | Runtime env validation, linked Shopify config, PostgreSQL Prisma schema/migration, secret hygiene, scaffold drift |
| Build | `npm run build` | Production React Router server/client build |
| Shopify config | `npx shopify app config validate` | Local app configuration against Shopify schema |
| Manual / store verification | `shopify app dev --store sharehaus-integration-test.myshopify.com` | Installation, authentication and embedded admin render on the Sharehaus Integration Test development store |

## Environment inputs

- `DATABASE_URL` — PostgreSQL connection string used by Prisma.
- `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_APP_URL`, `SCOPES` — injected by Shopify CLI during `shopify app dev`; supplied by the Coolify environment in production.
- Local `.env` is gitignored; commit only `.env.example` placeholders.

## Fixtures and cleanup

Smoke tests operate on repository configuration and pure functions; they do not connect to Shopify or mutate store data. Store installation/auth checks must use the development store only and must not be run against production. Never commit `.shopify/`, `.auth/`, `.env`, browser storage state or test reports.

## Current limits

No Playwright suite is added until the scaffold has an observable authenticated surface requirement beyond the embedded home render; add E2E coverage when feature work begins. Commerce Gateway integration tests are deferred until the scaffold is verified and the handover is available.
