import test from "node:test";
import assert from "node:assert/strict";

import {
  DEFAULT_CORPORATE_URL,
  DEFAULT_STUDIO_BASE_URL,
  DEFAULT_WORKSPACE_BASE_URL,
  SUPPORT_EMAIL,
  getMerchantDestinations,
  normalizeCorporateBaseUrl,
  normalizeStudioBaseUrl,
  normalizeWorkspaceBaseUrl,
  parsePortalMode,
} from "../../app/lib/merchant/links.ts";

test("Workspace is the default portal and points at the verified WordPress destinations", () => {
  const destinations = getMerchantDestinations({});

  assert.equal(destinations.mode, "workspace");
  assert.equal(destinations.portalName, "Sharehaus Workspace");
  assert.equal(destinations.baseUrl, DEFAULT_WORKSPACE_BASE_URL);
  assert.equal(destinations.corporate, "https://sharehaus.coffee");
  assert.equal(destinations.onboarding, DEFAULT_CORPORATE_URL);
  assert.equal(
    destinations.workspace,
    "https://francescos.sharehaus.staging.wpmudev.host/wp-admin/index.php?page=sharehaus-workspace",
  );
  assert.equal(destinations.signIn, destinations.launch.connectBusiness);
  assert.match(destinations.signIn, /sharehaus_launch=sales-channels/);
  assert.match(destinations.signIn, /sharehaus_context=view%3Dconnection/);
  assert.equal(destinations.dashboard, destinations.workspace);
  assert.equal(destinations.help, destinations.workspace);
  assert.equal(
    destinations.products,
    "https://francescos.sharehaus.staging.wpmudev.host/wp-admin/edit.php?post_type=product",
  );
  assert.equal(
    destinations.productEditor,
    "https://francescos.sharehaus.staging.wpmudev.host/wp-admin/edit.php?post_type=product&page=sharehaus-product-editor",
  );
  assert.equal(
    destinations.salesChannels,
    "https://francescos.sharehaus.staging.wpmudev.host/wp-admin/admin.php?page=sharehaus-sales-channels",
  );
  assert.equal(
    destinations.commerceGateway,
    "https://francescos.sharehaus.staging.wpmudev.host/wp-admin/admin.php?page=sharehaus-commerce-gateway",
  );
  assert.equal(
    destinations.accountSettings,
    "https://francescos.sharehaus.staging.wpmudev.host/wp-admin/profile.php",
  );
  assert.equal(destinations.supportEmail, `mailto:${SUPPORT_EMAIL}`);
});

test("Workspace mode accepts safe overrides and trims trailing slashes", () => {
  const destinations = getMerchantDestinations({
    SHAREHAUS_WORKSPACE_URL: "https://merchant.example.test///",
    SHAREHAUS_CORPORATE_URL: "https://sharehaus.example.test///",
  });

  assert.equal(destinations.baseUrl, "https://merchant.example.test");
  assert.equal(
    destinations.workspace,
    "https://merchant.example.test/wp-admin/index.php?page=sharehaus-workspace",
  );
  assert.equal(destinations.corporate, "https://sharehaus.example.test");
  assert.equal(destinations.onboarding, "https://sharehaus.example.test");
});

test("Studio mode keeps the original Studio onboarding destinations intact", () => {
  const destinations = getMerchantDestinations({
    SHAREHAUS_PORTAL_MODE: "studio",
    SHAREHAUS_STUDIO_URL: "https://staging.sharehaus.coffee///",
  });

  assert.equal(destinations.mode, "studio");
  assert.equal(destinations.portalName, "Sharehaus Studio");
  assert.equal(destinations.baseUrl, "https://staging.sharehaus.coffee");
  assert.equal(
    destinations.onboarding,
    "https://staging.sharehaus.coffee/onboarding",
  );
  assert.equal(destinations.signIn, "https://staging.sharehaus.coffee/login");
  assert.equal(
    destinations.dashboard,
    "https://staging.sharehaus.coffee/dashboard",
  );
  assert.equal(
    destinations.accountSettings,
    "https://staging.sharehaus.coffee/dashboard/account",
  );
  assert.equal(
    destinations.help,
    "https://staging.sharehaus.coffee/dashboard/help",
  );
});

test("portal mode defaults to Workspace for unknown values", () => {
  assert.equal(parsePortalMode(undefined), "workspace");
  assert.equal(parsePortalMode(" STUDIO "), "studio");
  assert.equal(parsePortalMode("workspace"), "workspace");
  assert.equal(parsePortalMode("something-else"), "workspace");
});

test("base URLs reject credentials, non-HTTPS, queries, fragments and malformed values", () => {
  assert.equal(
    normalizeWorkspaceBaseUrl("http://francescos.sharehaus.staging.wpmudev.host"),
    DEFAULT_WORKSPACE_BASE_URL,
  );
  assert.equal(
    normalizeWorkspaceBaseUrl("https://user:pass@francescos.sharehaus.staging.wpmudev.host"),
    DEFAULT_WORKSPACE_BASE_URL,
  );
  assert.equal(
    normalizeWorkspaceBaseUrl("javascript:alert(1)"),
    DEFAULT_WORKSPACE_BASE_URL,
  );
  assert.equal(
    normalizeWorkspaceBaseUrl("not a url"),
    DEFAULT_WORKSPACE_BASE_URL,
  );
  assert.equal(
    normalizeWorkspaceBaseUrl("https://francescos.sharehaus.staging.wpmudev.host/?token=secret"),
    DEFAULT_WORKSPACE_BASE_URL,
  );
  assert.equal(
    normalizeWorkspaceBaseUrl("https://francescos.sharehaus.staging.wpmudev.host/#/fragment"),
    DEFAULT_WORKSPACE_BASE_URL,
  );
  assert.equal(
    normalizeStudioBaseUrl("http://studio.sharehaus.coffee"),
    DEFAULT_STUDIO_BASE_URL,
  );
  assert.equal(
    normalizeCorporateBaseUrl("http://sharehaus.coffee"),
    DEFAULT_CORPORATE_URL,
  );
});

test("every generated destination is an allowlisted HTTPS or mailto URL with no credentials", () => {
  for (const env of [
    {},
    { SHAREHAUS_PORTAL_MODE: "studio" },
  ]) {
    const destinations = getMerchantDestinations(env);

    for (const [key, value] of Object.entries(destinations)) {
      if (key === "baseUrl" || key === "mode" || key === "portalName") continue;
      if (typeof value !== "string") continue;
      assert.match(value, /^(https:\/\/|mailto:)/, `${key}: ${value}`);
      assert.doesNotMatch(value, /@.*@/);
      assert.doesNotMatch(value, /token=|secret=|password=|api[_-]?key=/i);
    }
  }
});

test("workspace launch links target the Workspace entry with an endpoint intent", () => {
  const { launch } = getMerchantDestinations({});

  const connect = new URL(launch.connectBusiness);
  assert.equal(
    `${connect.origin}${connect.pathname}`,
    "https://francescos.sharehaus.staging.wpmudev.host/wp-admin/index.php",
  );
  assert.equal(connect.searchParams.get("page"), "sharehaus-workspace");
  assert.equal(connect.searchParams.get("sharehaus_launch"), "sales-channels");
  assert.equal(connect.searchParams.get("sharehaus_context"), "view=connection");

  assert.equal(
    new URL(launch.payments).searchParams.get("sharehaus_context"),
    "view=payments",
  );
  assert.equal(
    new URL(launch.publish).searchParams.get("sharehaus_context"),
    "view=publish",
  );
  assert.equal(
    new URL(launch.products).searchParams.get("sharehaus_launch"),
    "products",
  );
  assert.equal(
    new URL(launch.orders).searchParams.get("sharehaus_launch"),
    "orders",
  );
});

test("artwork launch links preserve product context and reject unsafe ids", () => {
  const { launch } = getMerchantDestinations({});

  const artwork = new URL(launch.artwork(1234, 55));
  assert.equal(artwork.searchParams.get("sharehaus_launch"), "product-editor");
  assert.equal(artwork.searchParams.get("sharehaus_context"), "product_id=1234&variation_id=55");

  const simple = new URL(launch.artwork(1234));
  assert.equal(simple.searchParams.get("sharehaus_context"), "product_id=1234");

  assert.throws(() => launch.artwork(0), /invalid product id/i);
  assert.throws(() => launch.artwork(-5), /invalid product id/i);
  assert.throws(() => launch.artwork(Number.NaN), /invalid product id/i);
});

test("studio mode keeps launch actions inside the Studio dashboard", () => {
  const { launch } = getMerchantDestinations({ SHAREHAUS_PORTAL_MODE: "studio" });

  assert.equal(launch.connectBusiness, "https://studio.sharehaus.coffee/dashboard");
  assert.equal(launch.products, "https://studio.sharehaus.coffee/dashboard");
  assert.equal(launch.artwork(10), "https://studio.sharehaus.coffee/dashboard");
});
