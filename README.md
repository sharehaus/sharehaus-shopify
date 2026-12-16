# Sharehaus Shopify Application

Independent embedded Shopify application for Sharehaus: a premium merchant
experience for welcome, account connection, onboarding progress, operational
visibility and guidance, built with official Shopify React Router, App Bridge,
Polaris 2 web components and PostgreSQL. The application is built from the
official Shopify React Router template and uses the existing Sharehaus app
registration.

> **Required reading:** Read and comply with
> [sharehaus/sharehaus-docs](https://github.com/sharehaus/sharehaus-docs) —
> [`COMMANDMENTS.md`](https://github.com/sharehaus/sharehaus-docs/blob/main/COMMANDMENTS.md),
> [`ARCHITECTURE.md`](https://github.com/sharehaus/sharehaus-docs/blob/main/ARCHITECTURE.md),
> [`MODULE_OWNERSHIP_AND_CONTRACTS.md`](https://github.com/sharehaus/sharehaus-docs/blob/main/MODULE_OWNERSHIP_AND_CONTRACTS.md),
> [`INTERFACE_RULES.md`](https://github.com/sharehaus/sharehaus-docs/blob/main/INTERFACE_RULES.md),
> and the
> [New Module Scaffolding Procedure](https://github.com/sharehaus/sharehaus-docs/blob/main/procedures/NEW_MODULE_SCAFFOLDING.md).
>
> Canonical governance revision inspected for this application:
> `a3a38723ebea23f78f52d03e985b77e29ad7c731`.

## Module contract

| Decision | Declaration |
|---|---|
| Identity | Repository `sharehaus/sharehaus-shopify`; application name **Sharehaus**; package `sharehaus-shopify`; entry `app/root.tsx` + `shopify.app.toml` / `shopify.web.toml`; no WordPress text domain or PHP symbols. |
| Ownership | Owns the Shopify application shell, Shopify auth/session handling, embedded merchant presentation, Shopify-specific Gateway client and its own PostgreSQL session/connection data. **Excludes** Sharehaus catalog, COGS, pricing, orders, payments, payouts, shipping, reports, terms, provisioning, Sales Channels and coupon logic; those remain with their existing owners. |
| Execution | Independently deployed Node.js/TypeScript React Router service (Docker/Coolify); embedded Shopify application; Shopify-managed installation/token exchange; no WordPress activation mode or site context. |
| Entry points | Embedded app routes `/app` (state-driven Overview), `/app/products`, `/app/orders`, `/app/settings`, `/app/help`, `/app/connect`; unauthenticated health endpoint `/api/health`; Shopify auth routes under `/auth`; lifecycle webhooks `/webhooks/app/uninstalled` and `/webhooks/app/scopes_update`. |
| Access | Shopify session-token authentication via `authenticate.admin(request)`; Shopify webhook HMAC authentication via `authenticate.webhook(request)`. Future Commerce Gateway calls use its published external REST authentication contract and a server-only typed client. |
| Dependencies | Official Shopify React Router / App Bridge / Prisma packages, React Router, PostgreSQL. No WordPress, `sharehaus-core`, `sharehaus-utils`, or other PHP module dependency. Commerce Gateway integration is a network/REST boundary, not direct database access. |
| Data | App-owned PostgreSQL database via Prisma; current schema contains the Shopify `Session` model only. No WordPress tables/options; migrations are version-gated through Prisma migration history. No Sharehaus product, order, payment or financial records are mirrored here. |
| Public contracts | Shopify auth routes, app-lifecycle webhooks and the embedded merchant UI listed above. No Sharehaus public REST namespace or cross-module data contract is published by this app. |
| UI and assets | Official Shopify React Router conventions with App Bridge navigation and Polaris 2 web components; locally served Sharehaus brand assets and original product imagery; no WordPress admin chrome, Tailwind/shadcn, or storefront assets. |
| Verification | `npm run typecheck`, `npm run lint`, `npm test`, `npx prisma validate`, `npm run build`, `npx shopify app config validate`; visual/responsive Playwright review and Shopify development-store checks on **Sharehaus Integration Test** (`sharehaus-integration-test.myshopify.com`). |

## Current scope and status (v0.0.006)

The merchant experience is aligned as a **Sharehaus-Workspace-compatible
Shopify bridge**:

- **Welcome state:** branded welcome experience with the approved headline, CTAs,
  Coffee/Apparel/Drinkware categories, Create → Publish → Sell → We fulfill
  process and Shopify-vs-Sharehaus payment explanation.
- **WordPress Workspace first:** default `SHAREHAUS_PORTAL_MODE=workspace`
  opens the configured WordPress Sharehaus Workspace and verified admin
  destinations in **separate browser tabs** (Workspace launcher, Products,
  Product Editor, Sales Channels, Commerce Gateway, WordPress profile).
  New-merchant “Get started” goes to the corporate `https://sharehaus.coffee`
  site for manual intake while direct Shopify intake is being prepared.
- **Studio retained for later:** the original Sharehaus Studio onboarding
  destinations remain intact behind `SHAREHAUS_PORTAL_MODE=studio` and
  `SHAREHAUS_STUDIO_URL`; no Studio code was removed.
- **Guided onboarding checklist and established dashboard:** implemented with
  real-data-only state derivation, completion rules, blocked reasons, progress
  refresh on return, metrics, guidance and no fabricated data. Runtime currently
  renders the welcome state because secure account linking is not yet available
  from Commerce Gateway.
- **Lean secondary routes:** Products, Orders, Settings, Help & Support and
  Connect explain and link to existing Sharehaus Workspace destinations.
  Product creation/artwork, publication/Sales Channels management and
  fulfillment payment setup remain in Sharehaus and are not duplicated in
  Shopify.
- **Gateway foundations:** typed server-only `GatewayClient` for the published
  `sharehaus-commerce-gateway/v1` envelope/auth/error contract, pure merchant
  state/status mapping, and safe destination normalization.
- **Scaffold wording removed:** merchant UI contains no repository, framework,
  database or scaffold metadata.

**Remaining dependencies (blocked features):** secure account connection
handshake, Shopify channel adapter/withdrawal application contract,
tenant-aware destinations, read-only merchant readiness and order-sync
confirmation. The concise, ready-to-execute request to the Commerce Gateway
owner is in [`docs/GATEWAY_CONTRACT_REQUEST.md`](docs/GATEWAY_CONTRACT_REQUEST.md).
Until those contracts are delivered, dependent UI states show honest unavailable
or not-connected guidance rather than simulated data.

The application uses the existing Shopify app registration (`client_id`
`7d891d9938b5deeef3c38fe6f50ff51f`) and development store **Sharehaus
Integration Test**. It does not create a duplicate app registration.

## Local development

### Prerequisites

- Node.js `^22.20.0` or `>=24.5.0`
- npm
- Shopify CLI (global or local `@shopify/cli`)
- PostgreSQL database (local or approved staging/Coolify database)
- Access to the existing Sharehaus Shopify app registration and development store

### Setup

```bash
npm ci
cp .env.example .env
# Set DATABASE_URL in .env, and production/Coolify values only in the secret store.
npx prisma generate
npx prisma migrate deploy
```

`shopify app dev` injects `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`,
`SHOPIFY_APP_URL` and `SCOPES` for local development, and updates the app URL
for the selected development store. Preview with:

```bash
shopify app dev --store sharehaus-integration-test.myshopify.com
```

To re-link the existing registration (do not create a new app):

```bash
shopify app config link --client-id 7d891d9938b5deeef3c38fe6f50ff51f
```

For non-interactive CLI environments, `SHOPIFY_SERVICE_ACCOUNT_TOKEN` may be
provided by the approved secret store. Never commit tokens, `.env` files,
`.shopify/`, browser auth state or logs.

### Build and checks

```bash
npm run typecheck
npm run lint
npm test
npx prisma validate
npx shopify app config validate
npm run build
```

## Environment configuration

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string used by Prisma. |
| `SHOPIFY_API_KEY` | Yes | Existing app Client ID (`SHOPIFY_API_KEY` is injected by Shopify CLI in dev). |
| `SHOPIFY_API_SECRET` | Yes | Existing app Client Secret; store only in `.env` locally or Coolify secrets in production. |
| `SHOPIFY_APP_URL` | Yes | Public HTTPS app URL (injected as the dev tunnel URL by CLI in dev; Coolify public URL in production). |
| `SCOPES` | Runtime | Comma-separated scopes; empty until Shopify product/order features are enabled. Keep aligned with `shopify.app.toml`. |
| `SHAREHAUS_PORTAL_MODE` | No | `workspace` (default) for the WordPress Workspace bridge or `studio` to retain the future Studio onboarding destinations. |
| `SHAREHAUS_WORKSPACE_URL` | No | Temporary HTTPS tenant base for the WordPress Workspace; defaults to the verified staging subsite `https://francescos.sharehaus.staging.wpmudev.host`. Credentials/query strings are rejected. |
| `SHAREHAUS_CORPORATE_URL` | No | HTTPS corporate site for new-merchant onboarding intake; defaults to `https://sharehaus.coffee`. |
| `SHAREHAUS_STUDIO_URL` | No | HTTPS Studio base used only when `SHAREHAUS_PORTAL_MODE=studio`; defaults to `https://studio.sharehaus.coffee`. |
| `PORT` | No | Local/production listen port; defaults to `3000`. |
| `NODE_ENV` | No | Set to `production` in production/Coolify. |

Only non-secret placeholders belong in `.env.example`. Runtime configuration
fails fast if a required variable is missing.

## Data and migrations

The application owns only its PostgreSQL database. The Prisma migration creates
the Shopify `Session` table in PostgreSQL types. Apply migrations with
`npx prisma migrate deploy`; generate the client with `npx prisma generate`.
Do not add Sharehaus domain records here — those remain owned by their existing
modules and must be consumed through published contracts. Encrypted connection
credentials will be added only after the Gateway handshake contract is agreed.

## Deployment

The development/acceptance deployment is hosted on the existing Prometheus
Coolify infrastructure at **https://shopify.sharehaus.coffee** (project
`Sharehaus Shopify`, application `sharehaus-shopify-production`).

- Source: `sharehaus/sharehaus-shopify` `main` via Coolify GitHub-integrated
  auto-deploy webhook; Dockerfile build pack.
- Runtime: Node.js React Router server, port `3000`, non-root container, health
  check at `/api/health`, process manager restart policy and container limits.
- Database: isolated Coolify-managed PostgreSQL (`postgres:18-alpine`) with a
  persistent volume; Prisma migrations run on container start.
- Secrets: Coolify environment variables; deployment credentials and app
  secrets stored in Prometheus `pass` and never committed.
- TLS: Coolify/Traefik Let's Encrypt via DNS-only `A` record to Prometheus.
- Status: development/acceptance only; not submitted to the public Shopify App
  Store.

## Governance adaptations

The ShareHaus Commandments and ownership/interface/security/documentation
principles apply. WordPress-plugin-specific procedure requirements (PHP header
and version triplet, `ABSPATH`, network/site activation, Core/Workspace
registries, `$wpdb` tables, `@wordpress/scripts`, PHP harness/PHPUnit and BBCZ
plugin ZIP packaging) are adapted for an independently deployed Node.js/TypeScript
Shopify application as recorded in the scaffolding procedure appendix proposal
([sharehaus-docs PR #1](https://github.com/sharehaus/sharehaus-docs/pull/1)).
Key local adaptations:

- Official Shopify React Router template and TypeScript conventions are authoritative for app structure, UI and build.
- `package.json` is the single version source of truth (`0.0.NNN`); keep root metadata in `package-lock.json` synchronized. Bump once per change set before build/test/release.
- PostgreSQL + Prisma migrations replace WordPress options/tables.
- Docker/Coolify deployment and GitHub releases replace WordPress plugin ZIP packaging; production deployment requires explicit approval.
- Node/TypeScript static checks, built-in smoke/unit tests and development-store verification replace the PHP harness while retaining secret hygiene, ownership boundaries and evidence recording.

## Release and versioning

1. Update `package.json` `version` using zero-padded `0.0.NNN` increments and synchronize `package-lock.json`.
2. Run the full checks above; rebuild after the version change.
3. Record verification evidence and deploy only to an approved staging/Coolify target; production requires explicit authorization.
4. Do not ship `.env`, `.shopify/`, tests, local database files, browser auth state or build caches in deployment artifacts.

## Limitations and next step

- **Genuine integration blockers:** secure account handshake, Shopify channel adapter and withdrawal application, tenant-aware destination contract, read-only merchant readiness endpoint, and order ingestion/event confirmation are pending Commerce Gateway delivery. See [`docs/GATEWAY_CONTRACT_REQUEST.md`](docs/GATEWAY_CONTRACT_REQUEST.md).
- Public App Store submission will require mandatory privacy compliance webhooks and listing review; the app leaves those topics documented in `shopify.app.toml` for the next phase.
- Automated Shopify Admin login verification was blocked in this environment by Shopify's Cloudflare Turnstile risk check on `accounts.shopify.com`; visual verification used the built application UI in a local Playwright harness, plus live deployment health/asset checks. See `docs/ACCEPTANCE_EVIDENCE.md`.
