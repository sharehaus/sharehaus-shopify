import test from "node:test";
import assert from "node:assert/strict";

import {
  DEFAULT_STUDIO_BASE_URL,
  SUPPORT_EMAIL,
  getMerchantDestinations,
  normalizeStudioBaseUrl,
} from "../../app/lib/merchant/links.ts";

test("merchant destinations point at the verified Sharehaus Studio routes", () => {
  const destinations = getMerchantDestinations({});

  assert.equal(destinations.baseUrl, DEFAULT_STUDIO_BASE_URL);
  assert.equal(destinations.onboarding, "https://studio.sharehaus.coffee/onboarding");
  assert.equal(destinations.signIn, "https://studio.sharehaus.coffee/login");
  assert.equal(destinations.dashboard, "https://studio.sharehaus.coffee/dashboard");
  assert.equal(
    destinations.accountSettings,
    "https://studio.sharehaus.coffee/dashboard/account",
  );
  assert.equal(destinations.help, "https://studio.sharehaus.coffee/dashboard/help");
  assert.equal(destinations.supportEmail, `mailto:${SUPPORT_EMAIL}`);
});

test("studio base URL accepts a safe HTTPS override and trims trailing slashes", () => {
  const destinations = getMerchantDestinations({
    SHAREHAUS_STUDIO_URL: "https://staging.sharehaus.coffee///",
  });

  assert.equal(destinations.baseUrl, "https://staging.sharehaus.coffee");
  assert.equal(
    destinations.onboarding,
    "https://staging.sharehaus.coffee/onboarding",
  );
});

test("studio base URL rejects credentials, non-HTTPS and malformed values", () => {
  assert.equal(normalizeStudioBaseUrl("http://studio.sharehaus.coffee"), DEFAULT_STUDIO_BASE_URL);
  assert.equal(normalizeStudioBaseUrl("https://user:pass@studio.sharehaus.coffee"), DEFAULT_STUDIO_BASE_URL);
  assert.equal(normalizeStudioBaseUrl("javascript:alert(1)"), DEFAULT_STUDIO_BASE_URL);
  assert.equal(normalizeStudioBaseUrl("not a url"), DEFAULT_STUDIO_BASE_URL);
  assert.equal(
    normalizeStudioBaseUrl("https://studio.sharehaus.coffee/?token=secret"),
    DEFAULT_STUDIO_BASE_URL,
  );
  assert.equal(
    normalizeStudioBaseUrl("https://studio.sharehaus.coffee/#/fragment"),
    DEFAULT_STUDIO_BASE_URL,
  );
});

test("every generated destination is an allowlisted HTTPS or mailto URL with no credentials", () => {
  const destinations = getMerchantDestinations({
    SHAREHAUS_STUDIO_URL: "https://studio.sharehaus.coffee",
  });

  for (const [key, value] of Object.entries(destinations)) {
    if (key === "baseUrl") continue;
    assert.match(value, /^(https:\/\/|mailto:)/);
    assert.doesNotMatch(value, /@.*@/);
    assert.doesNotMatch(value, /token=|secret=|password=|api[_-]?key=/i);
  }
});
