# Changelog

## 0.0.008 — 2026-12-16

- Fixed the black-on-black primary CTA (CSS specificity) and enlarged the
  Sharehaus brand mark to 56px.
- Welcome screen aligned to the reference: compact hero, "Make it yours"
  categories, numbered "How it works" steps, corrected tagline copy.
- "Connect existing account" now opens the Sharehaus Workspace Sales Channels
  connection flow directly in a new tab; the intermediate `/app/connect` screen
  was removed and redirects to Overview.
- Onboarding checklist copy and actions aligned to the reference (Connect your
  Sharehaus business / Create your branded products / Set up fulfillment
  payments / Publish your products) with actions deep-linking to the intended
  Workspace application via `sharehaus_launch` intents.
- Added Workspace launch link builders (`launch.connectBusiness|products|
  payments|publish|orders|account|artwork`) with product-context validation.

## 0.0.007 — 2026-12-16

- Visual realignment to INTERFACE_RULES: replaced serif + warm palette with
  sans-serif (Inter), restrained neutral tokens (canvas/surface/line/ink), and
  semantic status colors only; tightened spacing and heading scale; centered
  content to a 1200px max.
- Added distinct completed / current / pending onboarding step states with a
  highlighted "next up" step and an emphasized primary next action.
- Renamed the dashboard attention metric to "Orders requiring attention".

## 0.0.006 — 2026-12-16

- Realigned the Shopify bridge around the WordPress **Sharehaus Workspace**
  by default: `SHAREHAUS_PORTAL_MODE=workspace` derives Workspace, Products,
  Product Editor, Sales Channels, Commerce Gateway and profile links from the
  configured WordPress tenant base (`SHAREHAUS_WORKSPACE_URL`).
- Routed new-merchant “Get started with Sharehaus” and help onboarding links to
  the corporate `https://sharehaus.coffee` site while manual intake is in use.
- Kept the original Sharehaus Studio onboarding destinations intact behind
  `SHAREHAUS_PORTAL_MODE=studio` and `SHAREHAUS_STUDIO_URL` for the future
  Studio launch.
- Updated merchant copy and link buttons to open Workspace/direct WordPress
  admin destinations in separate browser tabs; no iframe embedding or
  credential handoff in URLs.
- Added Workspace/Studio/corporate URL validation and destination tests; updated
  product, orders, settings and help guidance for Workspace.

## 0.0.005 — 2026-12-16

- Replaced the scaffold home with the Sharehaus merchant experience: branded
  welcome state, approved headline/CTAs, Coffee/Apparel/Drinkware categories,
  Create → Publish → Sell → We fulfill process, and Shopify/Sharehaus payment
  explanation.
- Added App Bridge navigation for Overview, Products, Orders, Settings and
  Help & Support plus lean Products, Orders, Settings, Help and Connect routes.
- Added guided onboarding checklist and established-merchant dashboard
  components driven by real-data-only readiness rules with blocked reasons,
  progress refresh on return and unavailable states instead of fabricated data.
- Added verified Sharehaus Studio destinations (`studio.sharehaus.coffee`
  onboarding/login/dashboard/account/help) with HTTPS-only normalization and
  support email.
- Added typed server-only Commerce Gateway client foundation, merchant status
  mapping, readiness projection and 25 new unit tests (36 total).
- Added Sharehaus brand logo and original product photography for the merchant
  UI; removed scaffold/repository/framework/database metadata from merchant UI.
- Added `docs/GATEWAY_CONTRACT_REQUEST.md` with the concise missing-contract
  assignment for Commerce Gateway (handshake, Shopify channel adapter,
  tenant-aware destinations, read-only readiness and order-sync confirmation).
- Recorded acceptance evidence and Playwright visual/responsive review.

## 0.0.004 — 2026-12-15

- Point Shopify app configuration at `https://shopify.sharehaus.coffee` and
  configure authentication callback allowlist for the live Coolify deployment.
- Recorded Coolify/Prometheus deployment verification evidence.

## 0.0.003 — 2026-12-15

- Install `curl` in the runtime image so Coolify's HTTP health probe works
  reliably (BusyBox wget failed against the IPv4-bound server via localhost).

## 0.0.002 — 2026-12-15

- Added `/api/health` database-backed health endpoint and multi-stage non-root
  Docker image with health check for Coolify/Prometheus deployment.
- Moved `@shopify/cli` to dev dependencies to keep the production image lean.
- Stored deployment secrets in Prometheus `pass` (`coolify/api-token`,
  `sharehaus/shopify/production/shopify-api-secret`).

## 0.0.001 — 2026-12-15

- Initial governance-compliant scaffold of the independent Sharehaus embedded
  Shopify application from the official React Router TypeScript template.
- Linked existing Sharehaus app registration and development store.
- Configured PostgreSQL via Prisma with initial session migration.
- Added secure environment template, runtime env validation, README/AGENTS
  documentation, smoke tests and CI checks.
