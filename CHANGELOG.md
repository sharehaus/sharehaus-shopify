# Changelog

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
