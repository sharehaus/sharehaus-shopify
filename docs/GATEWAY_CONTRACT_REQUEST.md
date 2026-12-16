# Commerce Gateway coordination request — Sharehaus Shopify merchant experience

**From:** `sharehaus/sharehaus-shopify` (v0.0.005, merchant experience foundation)
**To:** Commerce Gateway owner / Gateway agent
**Decision context:** The Shopify application stays lean. Product creation, artwork configuration, publication/Sales Channels management and fulfillment payment management remain in the existing Sharehaus interfaces. The Shopify app provides the welcome experience, connection management, onboarding progress, operational visibility and actionable guidance, and reuses the existing queued publication/confirmation workflow instead of expanding external product-management APIs.

## Verified existing capabilities (authoritative baseline)

Inspected in `sharehaus-commerce-gateway` (`docs/contracts.md`, `includes/`):

- External REST namespace `sharehaus-commerce-gateway/v1` with canonical `{ok:true,data}` / `{ok:false,error}` envelope and scoped bearer connection credentials (`Authorization: Bearer shcg_cg_...` or `X-ShareHaus-Key`).
- Existing external endpoints: `GET /catalog`, `POST /quote`, `POST|GET /purchases`, `GET /purchases/{reference}`, `POST /purchases/{reference}/retry`, `GET /sales-channels/publications`, `GET /sales-channels/publications/{uuid}`, `POST /sales-channels/publications/{uuid}/result`.
- Connection records (`qb_sh_cg_connections`) already store `connection_uuid`, `blog_id`, credential hash, scopes, encrypted signing secret, `callback_url`, `channel_key`, `external_store_name`, and `status` (`active`/`revoked`).
- Sales Channels admin REST is WordPress cookie/nonce authenticated (`manage_woocommerce`/`manage_options`), is tenant-scoped by current blog, and returns connection counts, product source readiness/editor URLs, and publish/update/withdraw operations.
- Channel registry currently registers only the Reference test adapter (`reference`), gated by `sharehaus_cg_channel_reference_enabled`.
- The external publication queue handles `queued`/`publishing` publish and update attempts and confirms via `POST .../result`; `withdraw_publication()` currently changes Gateway state to `withdrawn` and emits `publication.withdrawn` without queueing external channel removal.
- Purchase lifecycle, payment/fulfillment projections, tracking fields, retry rules for `authorization_failed`, and HMAC-signed outbound event outbox are already implemented.
- Payments/Terms/Products readiness exists behind owner-module helpers and Gateway admin surfaces, but there is no external read-only readiness endpoint.

## Requests (only missing capabilities)

### 1. Secure account connection handshake

| Field | Detail |
|---|---|
| Existing capability | Connection record with scoped credential, encrypted signing secret, callback URL, channel key and revocation; managed channel connect at `POST /admin/sales-channels/{channel_key}/connect` returns a one-time credential/signing secret in a WordPress-cookie-authenticated admin response. |
| Missing functionality | A Shopify-app-initiated, browser-safe handshake that binds a Shopify store installation to the correct Sharehaus merchant site/connection and delivers the connection credential/signing secret to the Shopify server without exposing credentials in URLs or browser responses. No Shopify adapter or connection-intent/callback flow exists. |
| Minimum required extension | Gateway-owned connection intent + authorization callback + server-to-server exchange (or approved equivalent): app server creates a short-lived intent; merchant authorizes the target Sharehaus site in Sharehaus; callback carries a one-time code/state (never a credential); app server exchanges it for the connection credential + signing secret + `connection_uuid`/`channel_key`; existing scopes and lifecycle apply. Include connection status/rotate/revoke operations accessible with the connection credential (or documented callback to the app), and confirm the Shopify callback URL is stored on the connection for event delivery. |
| Owning module | Commerce Gateway (connection lifecycle; coordinate with Shopify channel adapter below). |

### 2. Shopify channel adapter and publication workflow confirmation

| Field | Detail |
|---|---|
| Existing capability | Channel adapter registry, Reference adapter only, publication queue (`GET /sales-channels/publications`, `GET /{uuid}`, `POST /{uuid}/result`), publish/update queueing, confirmation/idempotency rules, and Sales Channels admin UI for selecting/publishing/updating/withdrawing. |
| Missing functionality | No enabled `shopify` channel adapter/key or approved generic external channel key for the Shopify app; no handshake semantics for that key; withdrawal is not delivered as external work to remove/unpublish the Shopify listing; no explicit confirmation that pending publication payloads contain all fields needed for Shopify product/variant upsert and Online Store publication. |
| Minimum required extension | Register/enable the `shopify` channel adapter (or approve a documented channel key) with the connection handshake above; reuse existing pending publication + result confirmation for publish and update without expanding external product listing/management APIs; define the minimal withdrawal delivery contract (for example, a queued external `withdraw` work item or an event contract with explicit expected action/result) so a Sharehaus withdrawal can unpublish/remove the Shopify listing and be confirmed; document that `external_reference`/`external_variation_reference` are Shopify product/variant GIDs, plus required content/image/pricing fields and supported update semantics. |
| Owning module | Commerce Gateway (Sales Channels, channel registry, publication service). Shopify GraphQL product/publication execution and durable metadata mapping belong to the Shopify app. |

### 3. Tenant-aware navigation destinations

| Field | Detail |
|---|---|
| Existing capability | WordPress Sharehaus Workspace subsite dashboard (`/wp-admin/index.php?page=sharehaus-workspace`), Products/Product Editor (`/wp-admin/edit.php?post_type=product&page=sharehaus-product-editor`), Sales Channels (`/wp-admin/admin.php?page=sharehaus-sales-channels`) and Commerce Gateway (`/wp-admin/admin.php?page=sharehaus-commerce-gateway`); corporate site `https://sharehaus.coffee` handles new-merchant intake. The Shopify app currently uses a single configured staging Workspace base URL (`SHAREHAUS_WORKSPACE_URL`) with direct new-tab links; Studio routes remain retained behind `SHAREHAUS_PORTAL_MODE=studio` for future launch. No external connection-scoped links contract exists. |
| Missing functionality | The Shopify app cannot resolve the merchant's actual tenant Workspace/site URL, activation status, role scope or module availability without a connection-scoped destination contract; the current single WordPress base is a temporary acceptance configuration. |
| Minimum required extension | Return an allowlisted `links` object on the connection/readiness response for the authenticated connection's own tenant, sourced from the owning modules: corporate onboarding/intake URL, Workspace entry, product catalog/editor/artwork, Sales Channels management, fulfillment payment/Commerce Gateway management, account settings, and support. Include safe availability flags when Workspace is inactive or required modules/capabilities are unavailable. All URLs must be HTTPS, generated server-side for the correct blog/site, carry no credentials/secrets, and optionally include return-to-Shopify context. The app only renders returned URLs and must not construct WordPress admin or tenant URLs itself. |
| Owning module | Commerce Gateway contract surface, sourcing link values from Workspace/Provisioning (subsite Workspace/Studio site URLs and activation state), Products (product editor/artwork URL), Payments/Gateway (payment setup/Commerce Gateway), and Gateway/Sales Channels (publication management). |

### 4. Minimal read-only merchant readiness information

| Field | Detail |
|---|---|
| Existing capability | Gateway admin connection summary exposes publication counts (`published_products`, `available_to_publish`, `needs_attention`, `drafts`); Products source catalog exposes readiness reasons and counts; Payments/Terms helpers expose fulfillment payment-method and terms acceptance state; purchases expose order status/payment/fulfillment projections. All are admin/cookie or owner-helper scoped today. |
| Missing functionality | No connection-authenticated read-only snapshot the Shopify app can use to drive onboarding checklist completion, dashboard metrics and payment exceptions without calling WordPress admin endpoints or duplicating logic. |
| Minimum required extension | One external connection-authenticated read-only readiness endpoint (suggested `GET /merchant/readiness`, or an approved equivalent under the existing namespace/scopes) returning only safe merchant fields: active/revoked connection status, channel key and site label/base URL; ready product count (and total if needed); fulfillment payment ready flag plus safe reason code/plain message when blocked; confirmed published listing count; orders in production count; orders/payments awaiting action count; optional destination links from request 3. Each section must support an explicit unavailable state when its owning module cannot be read; omit secrets, card data, internal IDs and COGS/pricing internals. Confirm whether existing scopes cover this or a minimal read scope is added. |
| Owning module | Commerce Gateway aggregation endpoint; consuming authoritative state from Products, Payments, Terms, Gateway Publications and Gateway Purchases/Orders without duplicating business rules in the Shopify app. |

### 5. Confirm order ingestion and fulfillment synchronization contracts

| Field | Detail |
|---|---|
| Existing capability | External `POST /purchases` with `external_order_reference`, idempotent `idempotency_key`, items (`purchasing_id`, `quantity`, `external_line_reference`), contact/destination payload and 200/201/202/409 outcomes; `GET /purchases` and `GET /purchases/{reference}` lifecycle projections; retry only for `authorization_failed`; outbox events with HMAC signature headers; confirmed tracking on shipped/completed; external clients cannot advance internal states. |
| Missing functionality | Written confirmation of the intended Shopify paid-order ingestion path, exact field mapping from Shopify order data, required Shopify scopes/customer-data approval, and whether Gateway event callbacks or polling is canonical for the Shopify app. Callback registration/secret delivery for the Shopify connection also depends on the handshake. |
| Minimum required extension | Confirmation (with any minimal documentation/field additions, no new parallel endpoints unless required): (a) Shopify `orders/paid` webhook → app server validates Shopify HMAC → `POST /purchases` using `purchasing_id` resolved from published-product mappings and deterministic idempotency key; confirm `external_order_reference` format and required destination/contact/shipping fields; (b) confirm required Shopify scopes and protected-customer-data requirements for products/publication and paid-order webhook (`write_products`, publication scopes, order read scope as applicable); (c) confirm callback URL/signing secret registration and event delivery contract vs polling `GET /purchases` as canonical, noting required merchant order list/detail fields (status, failure/recovery message, confirmed tracking); (d) confirm retry endpoint usage and merchant recovery guidance for `authorization_failed` only; (e) confirm `purchase.shipped` tracking fields/reference payload for display. |
| Owning module | Commerce Gateway (confirmation and any minimal handshake/event registration fields) with Shopify app owning Shopify webhook verification, order-line mapping and merchant presentation; Shopify owns customer payment collection and Payments/Gateway own fulfillment charges. |

## Explicit non-requests

Do not add or expand:

- External merchant product listing, draft, publish, update or withdraw management APIs that duplicate the existing Sharehaus Sales Channels admin UI.
- Product creation/artwork/editor APIs or pricing/COGS logic in the Shopify app or Gateway.
- Fulfillment payment-method collection or card handling in the Shopify app; continue linking to existing Sharehaus payment setup.
- WordPress-cookie/nonce admin endpoints exposed to the Shopify server or credentials in URLs/query strings.
- New SSO or speculative personalization/tracking APIs.

## Completion criteria for Gateway delivery

1. Shopify app can complete connection authorization for a chosen Sharehaus site, store the credential/signing secret server-side only, and detect active/revoked state.
2. Readiness response returns real connection, product, payment, publication and order counts with explicit unavailable states and tenant-aware links; no sensitive data.
3. Pending publish/update publication requests confirm correctly from the Shopify app; withdrawal has an agreed external application/confirmation path.
4. Order ingestion mapping is confirmed and exercised with idempotency/replay and authorization-failure retry rules; tracking and event/polling assumptions are documented.
5. Contract changes are recorded in `sharehaus-commerce-gateway/docs/contracts.md` with tests in the Gateway module; the Shopify app consumes them through its typed `GatewayClient` without direct database access.
