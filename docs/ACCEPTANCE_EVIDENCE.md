# Scaffold Acceptance Evidence

**Date:** 2026-12-15
**Scope:** `sharehaus-shopify` v0.0.001 scaffold only; Commerce Gateway feature integration not started.
**Canonical governance:** `sharehaus/sharehaus-docs` at `a3a38723ebea23f78f52d03e985b77e29ad7c731`.
**Adaptation proposal:** https://github.com/sharehaus/sharehaus-docs/pull/1 (Appendix D, pending architect review).

## Environment

- Node.js `v24.13.1`, npm `11.8.0`
- Shopify CLI `5.2.5`
- PostgreSQL `16.16` (temporary local instance for migration/session verification; no production/Coolify database was provisioned)
- Shopify app registration: **Sharehaus** (`client_id` `7d891d9938b5deeef3c38fe6f50ff51f`)
- Shopify development store: **Sharehaus Integration Test** (`sharehaus-integration-test.myshopify.com`)

## Validation results

| Check | Command / method | Result |
|---|---|---|
| Dependency lock metadata | `npm install --package-lock-only --ignore-scripts --no-audit --no-fund` | PASS — package/lock `sharehaus-shopify` `0.0.001` synchronized |
| TypeScript / React Router types | `npm run typecheck` | PASS |
| ESLint | `npm run lint` | PASS |
| Smoke tests | `npm test` | PASS — 11 passed, 0 failed |
| Prisma schema | `npx prisma validate` | PASS |
| Prisma migration (PostgreSQL) | `npx prisma generate && npx prisma migrate deploy` against PostgreSQL 16.16 | PASS — `Session` table and `Session_pkey` created |
| Shopify app config | `npx shopify app config validate` | PASS |
| Production build | `npm run build` | PASS — client and SSR bundles built |
| Existing registration link | `shopify app info --json` / `shopify app dev` | PASS — existing app `Sharehaus`, org `255001580`, dev store linked; no duplicate app created |
| Installation | `shopify app dev --store sharehaus-integration-test.myshopify.com --tunnel-url <approved https tunnel>:40497` | PASS — CLI reported `App has been installed` |
| Embedded authentication | Shopify Admin opens embedded `/app`; token exchange via `authenticate.admin()` | PASS — PostgreSQL `Session` created offline session for `sharehaus-integration-test.myshopify.com` |
| Admin render | Playwright navigation to `https://admin.shopify.com/store/sharehaus-integration-test/apps/sharehaus` | PASS — app iframe rendered `Scaffold ready`, `Sharehaus is installed and authenticated as an embedded Shopify application`, connected store name/domain, repository/framework/database metadata |

## Environment notes

- The default Cloudflare quick tunnel returned HTTP 530 in this local environment during verification; the same `shopify app dev` dev-preview installation/auth/render flow passed using a custom HTTPS tunnel via `--tunnel-url`. No application code workaround was added.
- The local verification `.env` contains only the temporary PostgreSQL URL and is gitignored; no secrets are committed.

## Blockers / not performed

- `docs/SHOPIFY_INTEGRATION_HANDOVER.md` is missing from the authorized repositories/workspace; Commerce Gateway feature integration is deferred as instructed.
- Coolify production deployment, production `SHOPIFY_APP_URL`, production PostgreSQL `DATABASE_URL`, and production app environment variables were not provisioned or deployed; explicit infrastructure approval is required.
- Public App Store submission and mandatory privacy compliance webhooks remain future work.


## Coolify / Prometheus development-acceptance deployment (2026-12-15)

| Item | Value / result |
|---|---|
| Host | Prometheus `144.217.85.139`, Coolify `4.7.10` |
| Project / environment | `Sharehaus Shopify` (`6ihyc6kxwdb1m2uoksl1cwd7`) / `production` (`ck9nlz4epys0df4vgcfddhib`) |
| Application | `sharehaus-shopify-production` (`zrwbks4xwpuwnqoss6vxzlfv`) |
| Public URL | `https://shopify.sharehaus.coffee` |
| Source / deployment | `sharehaus/sharehaus-shopify` `main`, Dockerfile build pack, GitHub push webhook (`725565426`) to `https://infra.sharehaus.coffee/webhooks/source/github/events/manual`; auto-deploy enabled |
| Database | Coolify-managed standalone PostgreSQL `sharehaus-shopify-db-production` (`8xfblxcsktmgxn8eqicgeqpp`), `postgres:18-alpine`, persistent volume at `/var/lib/postgresql`, 1G memory limit |
| App runtime | Node 22 multi-stage non-root image, port `3000`, 1.0 CPU / 1G memory limit, max restart count 10, health check `GET /api/health` (10s interval, 5s timeout, 10 retries, 30s start period), 2 images retained |
| Environment | `DATABASE_URL`, `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_APP_URL`, `SCOPES`, `NODE_ENV=production`, `PORT=3000`, `SESSION_SECRET` in Coolify; secrets stored in Prometheus `pass` (`coolify/api-token`, `sharehaus/shopify/production/shopify-api-secret`, `.../db-password`, `.../session-secret`) |
| Database migration | `prisma migrate deploy` ran on container start; `/api/health` performs app-side PostgreSQL query and returns `200` |
| SSL / DNS | DNS-only `A` record `shopify.sharehaus.coffee -> 144.217.85.139`; Coolify/Traefik Let's Encrypt certificate valid (`ssl_verify_result=0`) |
| Deployment result | Coolify deployment `hprtra12kxelnlogplekwheu` finished; app + DB `running:healthy`; `/api/health` `200 {"status":"ok","service":"sharehaus-shopify"}`, `/` `200` |
| Co-tenant check | `studio.sharehaus.coffee`, `staging.sharehaus.coffee`, `zoomercrm.com` still return `200` |

### Final release verification

- GitHub webhook delivery for commit `d50b92c` returned HTTP `200`; Coolify auto-deployment `swsawnmrvjpvdb5cef4sxfdx` finished successfully (`is_webhook: true`).
- Shopify app release `0.0.004` points `application_url` and auth callbacks at `https://shopify.sharehaus.coffee`.
- Legacy dev preview was cleaned with `shopify app dev clean --store sharehaus-integration-test.myshopify.com`; the store restored the released app version.
- With no local web server or tunnel running, Shopify Admin on `sharehaus-integration-test.myshopify.com` loaded the embedded app from `https://shopify.sharehaus.coffee/app?...` and rendered `Sharehaus is installed and authenticated as an embedded Shopify application`, the connected test store, and application metadata.
- `https://shopify.sharehaus.coffee/api/health` returns `200` with `{"status":"ok","service":"sharehaus-shopify"}`; certificate verification `ssl_verify_result=0`.
- Existing `studio.sharehaus.coffee`, `staging.sharehaus.coffee`, and `zoomercrm.com` continued returning `200`.

Note: GitHub deploy keys are disabled for this public repository, so the Coolify deploy uses a dedicated SSH key stored in Coolify and registered as a GitHub account SSH key for the repository owner. Public App Store distribution has not been submitted; Shopify app configuration was updated to the live URL and released as app version `0.0.004`.

## Merchant experience foundation — v0.0.005 (2026-12-16)

**Scope:** Non-blocked merchant experience, visual design, navigation, welcome
state, verified Sharehaus Studio destinations, Help & Support, lean secondary
routes, reusable UI, merchant state/status foundations and Gateway client
foundation. Product creation/artwork, publication/Sales Channels management and
fulfillment payment setup remain in existing Sharehaus interfaces.

### Implemented

- App Bridge `NavMenu`: Overview, Products, Orders, Settings, Help & Support.
- State-driven Overview: welcome experience (approved headline, CTAs, category
  cards, Create → Publish → Sell → We fulfill process, payment explanation),
  guided onboarding checklist component (5 steps, progress, blocked reasons,
  action links, refresh on return) and established-merchant dashboard component
  (published products, orders in production, awaiting action, manage rows).
  Runtime renders welcome because secure account linking is not yet available;
  dashboard/checklist never fabricate metrics and treat unavailable sections as
  unavailable.
- Verified external destinations: `https://studio.sharehaus.coffee/onboarding`,
  `/login`, `/dashboard`, `/dashboard/account`, `/dashboard/help` and
  `mailto:support@sharehaus.coffee`. Base override rejects non-HTTPS, malformed
  and credential-bearing URLs.
- Brand assets: existing Sharehaus logo plus original representative product
  photography in `public/brand/`.
- Gateway foundation: typed `GatewayClient` with bearer auth, canonical envelope
  handling, 401/403/404/409/5xx normalization, GET-only transient retries,
  timeout/network handling, purchase/publication methods and no credential
  logging; pure merchant order status/tracking/retry mapping and readiness/state
  derivation.
- Scaffold/repository/framework/database metadata removed from merchant UI.

### Verification results

| Check | Command / method | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | PASS |
| Lint | `npm run lint` | PASS |
| Tests | `npm test` | PASS — 36 passed, 0 failed (10 smoke + 26 unit) |
| Prisma schema | `DATABASE_URL=... npx prisma validate` | PASS |
| Shopify app config | `npx shopify app config validate` | PASS |
| Production build | `npm run build` | PASS |
| Preview visual review | Playwright (Chromium 1255) against built UI harness at desktop 1440×1000 and mobile 390×844 | PASS — all 8 primary views rendered, no console/page errors, no horizontal overflow at either viewport |
| Preview screenshots | Stored in `docs/screenshots/preview-*.jpg` | welcome, onboarding, established, products, orders, settings, help, connect (desktop) + onboarding (mobile) |
| Live acceptance deployment | `https://shopify.sharehaus.coffee` via Coolify GitHub auto-deploy | PASS — `/api/health` `200 {"status":"ok","service":"sharehaus-shopify"}`; brand assets `200` |

### Genuine remaining blockers / not performed

- **Shopify Admin automated login blocked:** Playwright navigation to
  `admin.shopify.com/store/sharehaus-integration-test/apps/sharehaus`
  redirected to `accounts.shopify.com/session-service/login` and was stopped by
  Shopify's Cloudflare Turnstile "Your connection needs to be verified before
  you can proceed" challenge (HTTP 403, hidden `cf-turnstile-response` only).
  Automated actual-Admin E2E/screenshots could not be completed in this run;
  visual review used the same built React routes/components in a local Playwright
  harness. The live app remains reachable at the released Shopify app
  configuration (`0.0.004`) with `application_url` `https://shopify.sharehaus.coffee`.
- **Commerce Gateway contracts pending:** secure account handshake, Shopify
  channel adapter/withdrawal application, tenant-aware destination links,
  read-only merchant readiness and order-ingestion/event confirmation. Request
  ready for Gateway agent in `docs/GATEWAY_CONTRACT_REQUEST.md`. Dependent
  screens remain honest not-connected/unavailable states.
- Public App Store submission, live manufacturing/payment activity, product
  publishing and Shopify order ingestion were intentionally not performed.

## Workspace-first bridge realignment — v0.0.006 (2026-12-16)

**Scope:** Realign the Shopify bridge app around the WordPress **Sharehaus
Workspace** as the default ecosystem destination while preserving the existing
Studio onboarding implementation for a future launch.

### Implemented

- Added configurable portal mode: `SHAREHAUS_PORTAL_MODE=workspace` (default)
  and `studio` (retained Studio onboarding routes unchanged).
- Workspace mode derives verified destinations from `SHAREHAUS_WORKSPACE_URL`
  (default staging subsite `https://francescos.sharehaus.staging.wpmudev.host`):
  Workspace launcher, Products catalog, Product Editor, Sales Channels,
  Commerce Gateway, WordPress profile and support.
- New-merchant “Get started with Sharehaus” routes to corporate
  `https://sharehaus.coffee` (`SHAREHAUS_CORPORATE_URL`) for manual intake.
- All external Workspace/WordPress links and direct admin destinations open in
  separate browser tabs with `target="_blank" rel="noopener noreferrer"`; no
  iframe embedding or URL credentials.
- Updated copy in Connect, Products, Orders, Settings, Help, Dashboard and
  checklist actions to identify the active portal dynamically.
- Preserved Studio destinations, design system, assets, Gateway client,
  checklist/dashboard foundations and all previous functionality.

### Verification results

| Check | Command / method | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | PASS |
| Lint | `npm run lint` | PASS |
| Tests | `npm test` | PASS — 38 passed, 0 failed (10 smoke + 28 unit) |
| Prisma schema | `DATABASE_URL=... npx prisma validate` | PASS |
| Shopify app config | `npx shopify app config validate` | PASS |
| Production build | `npm run build` | PASS |
| Playwright Workspace-mode review | Chromium 1255 against local built UI harness, desktop 1440×1000 and mobile 390×844 | PASS — 8 views rendered, no console/page errors, no horizontal overflow |
| Link/tab audit | Playwright DOM audit of all rendered external anchors | PASS — all external links use `_blank` + `noopener noreferrer`; no Studio references in default Workspace mode; expected Workspace/corporate links present |
| Screenshots | `docs/screenshots/preview-*.jpg` refreshed | Workspace-mode desktop views + mobile onboarding refreshed |

### Notes

- Studio remains available only when explicitly configured with
  `SHAREHAUS_PORTAL_MODE=studio` and `SHAREHAUS_STUDIO_URL`.
- Staging Workspace activation/role scope remains a WordPress-side preflight
  prerequisite; this Shopify change does not modify the Workspace module.
- Commerce Gateway account handshake, tenant-aware destination contract,
  read-only readiness and order-sync confirmation remain pending; see
  `docs/GATEWAY_CONTRACT_REQUEST.md`.

## Visual realignment (Priority 1) — v0.0.007 (2026-12-16)

- Shopify merchant UI moved to sans-serif (Inter) with restrained neutral
  tokens (surface/canvas/line/ink) and semantic status colors only, per
  INTERFACE_RULES alignment for the Polaris/App Bridge surface.
- Onboarding checklist now renders distinct completed / current / pending
  states; the first incomplete step is highlighted with an emphasized primary
  action; dashboard attention metric renamed "Orders requiring attention".
- Playwright review (Chromium 1255) at 1440×1000 and 390×844: all 8 views
  rendered, sans-serif confirmed, no horizontal overflow, no console/page
  errors. Screenshots refreshed in `docs/screenshots/preview-*.jpg`.

## Reference alignment and Workspace launch — v0.0.008 (2026-12-16)

### Fixed defects (from annotated review)

| Defect | Cause | Fix | Verified |
|---|---|---|---|
| Primary CTA rendered black-on-black | `.sh-merchant a { color: inherit }` (0,1,1) out-specified `.sh-button--primary` (0,1,0) | `.sh-merchant a.sh-button--primary { color: #fff }` (scoped, no `!important`) | Computed colour `rgb(255,255,255)` on `rgb(23,23,23)` at 1440/1200/768/480 |
| Logo too small | 40px mark | 56px mark (CSS + intrinsic attributes) | Rendered width 56px at all widths |
| Intermediate “account linking” page | `/app/connect` interstitial | Removed; loader redirects to Overview; CTAs open Workspace directly | 0 rendered links to `/app/connect` |
| Empty Workspace after redirect | Links opened Workspace root | `sharehaus_launch` intent opens the target application window | See Workspace repo evidence |

### Reference-matched copy

- Welcome: “Built for independent brands”, “Your brand. Your products.”, “We manufacture and fulfill.”, “Make it yours”, numbered “How it works” with Create/Publish/Sell/We fulfill.
- Checklist: Connect your Shopify store · Connect your Sharehaus business · Create your branded products · Set up fulfillment payments · Publish your products, with actions “Connect account”, “Set up products”, “Set up payments”, “Publish products”.

### Verification commands

- `npm run typecheck` — PASS
- `npm run lint` — PASS
- `npm test` — 43 passed, 0 failed
- `npm run build` — PASS
- Playwright (Chromium 1255): 7 views × 4 widths; no console/page errors; no horizontal overflow; every external anchor `_blank` + `noopener noreferrer`
- Live acceptance: `https://shopify.sharehaus.coffee/api/health` 200; deployed bundle `app-CjujoFEC.css` serves the scoped primary-button rule
