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
