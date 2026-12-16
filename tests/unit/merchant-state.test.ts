import test from "node:test";
import assert from "node:assert/strict";

import {
  deriveChecklist,
  deriveMerchantView,
  type MerchantReadiness,
} from "../../app/lib/merchant/state.ts";

const baseShopify = {
  connected: true as const,
  storeName: "Sharehaus Integration Test",
  storeDomain: "sharehaus-integration-test.myshopify.com",
};

test("a Shopify store without a Sharehaus connection sees the welcome state", () => {
  const readiness: MerchantReadiness = {
    shopify: baseShopify,
    sharehaus: { status: "disconnected" },
    products: { status: "unavailable" },
    payment: { status: "unavailable" },
    publications: { status: "unavailable" },
  };

  const view = deriveMerchantView(readiness);

  assert.equal(view.state, "welcome");
  assert.equal(view.completedCount, 1);
  assert.equal(view.totalSteps, 5);
  assert.equal(view.checklist[0].complete, true);
  assert.equal(view.checklist[1].complete, false);
});

test("a connected Sharehaus account with incomplete setup sees the checklist", () => {
  const readiness: MerchantReadiness = {
    shopify: baseShopify,
    sharehaus: {
      status: "connected",
      siteUrl: "https://brand.sharehaus.coffee",
      siteLabel: "Brand site",
    },
    products: { status: "ready", readyCount: 2, totalCount: 4 },
    payment: { status: "ready", ready: false },
    publications: { status: "ready", publishedCount: 0 },
  };

  const view = deriveMerchantView(readiness);

  assert.equal(view.state, "onboarding");
  assert.equal(view.completedCount, 3);
  assert.deepEqual(
    view.checklist.map((step) => [step.id, step.complete]),
    [
      ["connect-shopify", true],
      ["connect-sharehaus", true],
      ["configure-products", true],
      ["payment-method", false],
      ["publish-product", false],
    ],
  );
  assert.equal(view.currentStepId, "payment-method");
  assert.match(view.checklist[3].blockedReason ?? "", /payment method/i);
  assert.match(view.checklist[4].blockedReason ?? "", /publish/i);
});

test("currentStepId is null once onboarding is fully complete", () => {
  const readiness: MerchantReadiness = {
    shopify: baseShopify,
    sharehaus: { status: "connected", siteUrl: "https://brand.sharehaus.coffee" },
    products: { status: "ready", readyCount: 2, totalCount: 2 },
    payment: { status: "ready", ready: true },
    publications: { status: "ready", publishedCount: 1 },
  };

  const view = deriveMerchantView(readiness);
  assert.equal(view.state, "established");
  assert.equal(view.currentStepId, null);
});

test("a fully ready connected merchant sees the established dashboard", () => {
  const readiness: MerchantReadiness = {
    shopify: baseShopify,
    sharehaus: { status: "connected", siteUrl: "https://brand.sharehaus.coffee" },
    products: { status: "ready", readyCount: 3, totalCount: 3 },
    payment: { status: "ready", ready: true },
    publications: { status: "ready", publishedCount: 1 },
  };

  const view = deriveMerchantView(readiness);

  assert.equal(view.state, "established");
  assert.equal(view.completedCount, 5);
  assert.equal(view.checklist.every((step) => step.complete), true);
});

test("unavailable status data never completes product, payment or publication steps", () => {
  const readiness: MerchantReadiness = {
    shopify: baseShopify,
    sharehaus: { status: "connected", siteUrl: "https://brand.sharehaus.coffee" },
    products: { status: "unavailable" },
    payment: { status: "unavailable" },
    publications: { status: "unavailable" },
  };

  const view = deriveMerchantView(readiness);

  assert.equal(view.state, "onboarding");
  assert.equal(view.completedCount, 2);
  assert.equal(view.checklist[2].complete, false);
  assert.equal(view.checklist[3].complete, false);
  assert.equal(view.checklist[4].complete, false);
  assert.match(view.checklist[2].blockedReason ?? "", /unavailable/i);
  assert.match(view.checklist[3].blockedReason ?? "", /unavailable/i);
  assert.match(view.checklist[4].blockedReason ?? "", /unavailable/i);
});

test("checklist actions reference verified destinations or routes only", () => {
  const readiness: MerchantReadiness = {
    shopify: baseShopify,
    sharehaus: { status: "disconnected" },
    products: { status: "unavailable" },
    payment: { status: "unavailable" },
    publications: { status: "unavailable" },
  };

  const checklist = deriveChecklist(readiness);
  const connect = checklist.find((step) => step.id === "connect-sharehaus");
  assert.deepEqual(connect?.action, {
    kind: "launch",
    destination: "connectBusiness",
    label: "Connect account",
  });
});

test("published product count is required before the publish step completes", () => {
  const readiness: MerchantReadiness = {
    shopify: baseShopify,
    sharehaus: { status: "connected", siteUrl: "https://brand.sharehaus.coffee" },
    products: { status: "ready", readyCount: 1, totalCount: 1 },
    payment: { status: "ready", ready: true },
    publications: { status: "ready", publishedCount: 0 },
  };

  const view = deriveMerchantView(readiness);
  assert.equal(view.state, "onboarding");
  assert.equal(view.checklist[4].complete, false);
});
