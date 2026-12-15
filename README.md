# Sharehaus Shopify Application

Independent embedded Shopify application for ShareHaus, scaffolded from the
official Shopify React Router template.

> **Required reading:** Read and comply with
> [sharehaus/sharehaus-docs](https://github.com/sharehaus/sharehaus-docs) —
> [`COMMANDMENTS.md`](https://github.com/sharehaus/sharehaus-docs/blob/main/COMMANDMENTS.md),
> [`ARCHITECTURE.md`](https://github.com/sharehaus/sharehaus-docs/blob/main/ARCHITECTURE.md),
> [`MODULE_OWNERSHIP_AND_CONTRACTS.md`](https://github.com/sharehaus/sharehaus-docs/blob/main/MODULE_OWNERSHIP_AND_CONTRACTS.md),
> [`INTERFACE_RULES.md`](https://github.com/sharehaus/sharehaus-docs/blob/main/INTERFACE_RULES.md),
> and the
> [New Module Scaffolding Procedure](https://github.com/sharehaus/sharehaus-docs/blob/main/procedures/NEW_MODULE_SCAFFOLDING.md).
>
> Canonical governance revision inspected for this scaffold:
> `a3a38723ebea23f78f52d03e985b77e29ad7c731`.

## Module contract

| Decision | Declaration |
|---|---|
| Identity | Repository `sharehaus/sharehaus-shopify`; application name **Sharehaus**; package `sharehaus-shopify`; entry `app/root.tsx` + `shopify.app.toml` / `shopify.web.toml`; no WordPress text domain or PHP symbols. |
| Ownership | Owns the Shopify application shell, Shopify auth/session handling, embedded admin presentation and its own PostgreSQL session data. **Excludes** Sharehaus catalog, COGS, pricing, orders, payments, payouts, shipping, reports, terms, provisioning and coupon logic; those remain with their existing owners. |
| Execution | Independently deployed Node.js/TypeScript React Router service (Docker/Coolify); embedded Shopify application; Shopify-managed installation/token exchange; no WordPress activation mode or site context. |
| Entry points | Embedded app home `/app`; unauthenticated health endpoint `/api/health`; Shopify auth routes under `/auth`; webhooks `/webhooks/app/uninstalled` and `/webhooks/app/scopes_update`; no custom REST/UI surface beyond the scaffold home. |
| Access | Shopify session-token authentication via `authenticate.admin(request)`; Shopify webhook HMAC authentication via `authenticate.webhook(request)`. No ShareHaus capability is introduced; future Commerce Gateway calls must use its published authentication contract. |
| Dependencies | Official Shopify React Router / App Bridge / Prisma packages, React Router, PostgreSQL. No WordPress, `sharehaus-core`, `sharehaus-utils`, or other PHP module dependency. Future Commerce Gateway integration is a network/REST boundary, not direct database access. |
| Data | App-owned PostgreSQL database via Prisma; initial schema contains the Shopify `Session` model only. No WordPress tables/options; migrations are version-gated through Prisma migration history. |
| Public contracts | Shopify auth routes and app-lifecycle webhooks listed above. No Sharehaus public REST namespace or cross-module data contract is published by this scaffold. |
| UI and assets | Official Shopify React Router conventions: App Bridge/Polaris web components loaded inside Shopify Admin; no WordPress admin chrome, WordPress scripts, Tailwind/shadcn admin bundle, or storefront assets. |
| Verification | `npm run typecheck`, `npm run lint`, `npm test`, `npx prisma validate`, `npm run build`, `npx shopify app config validate`; development-store installation/auth/render check on **Sharehaus Integration Test** (`sharehaus-integration-test.myshopify.com`). |

## Scope and status

This repository is the **scaffold boundary** only. It contains the minimum
embedded application needed to build, install, authenticate and render inside
Shopify admin. It deliberately does not include product/catalog sync, order
ingestion, fulfillment, payment, payout, reconciliation or any other Commerce
Gateway feature work. Those features must not begin until this scaffold is
verified and the Commerce Gateway integration handover
(`docs/SHOPIFY_INTEGRATION_HANDOVER.md`) is available.

The scaffold uses the existing Shopify app registration (`client_id`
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
| `SCOPES` | Runtime | Comma-separated scopes; empty for the scaffold. Keep aligned with `shopify.app.toml`. |
| `PORT` | No | Local/production listen port; defaults to `3000`. |
| `NODE_ENV` | No | Set to `production` in production/Coolify. |

Only non-secret placeholders belong in `.env.example`. Runtime configuration
fails fast if a required variable is missing.

## Data and migrations

The application owns only its PostgreSQL database. The initial Prisma
migration creates the Shopify `Session` table in PostgreSQL types. Apply
migrations with `npx prisma migrate deploy`; generate the client with
`npx prisma generate`. Do not add Sharehaus domain records here — those remain
owned by their existing modules and must be consumed through published
contracts.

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
- `package.json` is the single version source of truth (`0.0.001` initially); keep root metadata in `package-lock.json` synchronized. Bump once per change set before build/test/release.
- PostgreSQL + Prisma migrations replace WordPress options/tables.
- Docker/Coolify deployment and GitHub releases replace WordPress plugin ZIP packaging; production deployment requires explicit approval.
- Node/TypeScript static checks, built-in smoke tests and development-store verification replace the PHP harness while retaining secret hygiene, ownership boundaries and evidence recording.

## Release and versioning

1. Update `package.json` `version` using zero-padded `0.0.NNN` increments and synchronize `package-lock.json`.
2. Run the full checks above; rebuild after the version change.
3. Record verification evidence and deploy only to an approved staging/Coolify target; production requires explicit authorization.
4. Do not ship `.env`, `.shopify/`, tests, local database files, browser auth state or build caches in deployment artifacts.

## Limitations and next step

- Commerce Gateway integration is **not started**; the handover document is not present in the workspace and must be supplied before feature work.
- Public App Store submission will require mandatory privacy compliance webhooks and listing review; the scaffold leaves those topics documented in `shopify.app.toml` for the next phase.
- Coolify deployment configuration and production environment values must be supplied/approved by the infrastructure owner.
- Next development step: verify the scaffold on the development store, then integrate Commerce Gateway through its published external REST contract with no duplicated Sharehaus business logic.
