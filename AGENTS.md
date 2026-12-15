# Sharehaus Shopify — Agent Notes

Required reading: https://github.com/sharehaus/sharehaus-docs — `COMMANDMENTS.md`, `ARCHITECTURE.md`, `MODULE_OWNERSHIP_AND_CONTRACTS.md`, `INTERFACE_RULES.md`, and `procedures/NEW_MODULE_SCAFFOLDING.md`. Read `COMMANDMENTS.md` before changes.

- Independent embedded Shopify application (`sharehaus/sharehaus-shopify`, application name **Sharehaus**) built from the official React Router template in TypeScript. Do not add WordPress plugins, PHP conventions, `@wordpress/*` packages or cross-module PHP includes.
- Scaffold scope only: do not begin Commerce Gateway feature integration until the scaffold is verified and `docs/SHOPIFY_INTEGRATION_HANDOVER.md` is supplied. Consume future Sharehaus contracts via REST/HTTPS only; never duplicate catalog, pricing, COGS, order, payment, shipping, payout or report logic.
- Versioning: `package.json` is the single source of truth (`0.0.001` initially, zero-padded `0.0.NNN` increments); keep `package-lock.json` root metadata synchronized and bump once per change set before building/testing/releasing.
- Data: PostgreSQL via Prisma; migrations live in `prisma/migrations/` and are applied with `npx prisma migrate deploy`. Only the app's Shopify session data belongs in this database.
- Security: never commit `.env`, `.env.*` (except `.env.example`), `.shopify/`, `.auth/`, browser storage state, tokens, client secrets, logs or local database files. Keep scopes minimal in `shopify.app.toml`; do not add scopes speculatively.
- Shopify CLI: link the existing registration with `shopify app config link --client-id 7d891d9938b5deeef3c38fe6f50ff51f`; never create duplicate app registrations. Dev store: `sharehaus-integration-test.myshopify.com`. Non-interactive auth uses `SHOPIFY_SERVICE_ACCOUNT_TOKEN` from the approved secret store.
- Commands:
  - `npm ci`
  - `npm run typecheck`
  - `npm run lint`
  - `npm test`
  - `npx prisma generate && npx prisma validate`
  - `npx shopify app config validate`
  - `npm run build`
  - `shopify app dev --store sharehaus-integration-test.myshopify.com`
- Verification/release: run static checks, smoke tests, Prisma migration validation and production build; record exact commands/results. Deployment uses Docker/Coolify (not plugin ZIPs); deploy only to an approved target and never to production without explicit approval. Preserve unrelated work and never commit secrets.
