import test from "node:test";
import assert from "node:assert/strict";

import {
  mapMerchantOrderStatus,
  canRetryPurchase,
  extractConfirmedTracking,
  normalizePurchase,
} from "../../app/lib/merchant/status.ts";

test("purchase lifecycle statuses map to merchant-friendly statuses", () => {
  assert.deepEqual(mapMerchantOrderStatus("received"), {
    key: "received",
    label: "Received",
    tone: "info",
  });
  assert.equal(mapMerchantOrderStatus("authorized").label, "Payment authorized");
  assert.equal(mapMerchantOrderStatus("in_production").label, "In production");
  assert.equal(mapMerchantOrderStatus("payment_captured").label, "Payment captured");
  assert.equal(mapMerchantOrderStatus("shipped").label, "Shipped");
  assert.equal(mapMerchantOrderStatus("completed").label, "Completed");
  assert.equal(mapMerchantOrderStatus("authorization_failed").label, "Requires attention");
  assert.equal(mapMerchantOrderStatus("authorization_failed").tone, "critical");
  assert.equal(mapMerchantOrderStatus("exception").tone, "critical");
  assert.equal(mapMerchantOrderStatus("cancelled").label, "Cancelled");
  assert.equal(mapMerchantOrderStatus("something_new").label, "Requires attention");
});

test("only authorization_failed purchases are offered a retry action", () => {
  assert.equal(canRetryPurchase({ status: "authorization_failed" }), true);
  assert.equal(canRetryPurchase({ status: "authorized" }), false);
  assert.equal(canRetryPurchase({ status: "exception" }), false);
  assert.equal(canRetryPurchase({ status: "received" }), false);
});

test("confirmed tracking is exposed only once fulfillment is shipped or completed", () => {
  const purchase = {
    purchase_reference: "11111111-1111-1111-1111-111111111111",
    external_order_reference: "shopify-order-1",
    status: "shipped",
    estimated_total: 42,
    authorized_amount: 50.4,
    captured_amount: 42,
    final_total: 42,
    currency: "CAD",
    items: [],
    shipping: { service_class: "regular", label: "Regular", amount: 11.56 },
    payment: {
      provider: "stripe",
      authorization_status: "authorized",
      capture_status: "captured",
      authorization_reference: "pi_1",
      capture_reference: "pi_1",
    },
    fulfillment: {
      status: "shipped",
      tracking: {
        confirmed: true,
        carrier: "GLS",
        tracking_number: "TRACK123",
        tracking_numbers: ["TRACK123"],
        tracking_url: "https://track.example.com/TRACK123",
      },
    },
    failure: null,
    created_at: "2026-12-15T10:00:00Z",
    updated_at: "2026-12-16T10:00:00Z",
  };

  const mapped = normalizePurchase(purchase);
  assert.equal(mapped.status.label, "Shipped");
  assert.equal(mapped.tracking?.carrier, "GLS");
  assert.deepEqual(mapped.tracking?.trackingNumbers, ["TRACK123"]);

  const inProduction = normalizePurchase({
    ...purchase,
    status: "in_production",
    fulfillment: {
      status: "in_production",
      tracking: {
        confirmed: true,
        carrier: "GLS",
        tracking_number: "TRACK123",
        tracking_numbers: ["TRACK123"],
        tracking_url: "https://track.example.com/TRACK123",
      },
    },
  });
  assert.equal(inProduction.tracking, null);
  assert.equal(
    extractConfirmedTracking({
      fulfillment: { status: "in_production", tracking: { confirmed: true, tracking_number: "X" } },
    }),
    null,
  );
});

test("failed authorization surfaces a friendly recovery explanation", () => {
  const purchase = normalizePurchase({
    purchase_reference: "purchase-1",
    external_order_reference: "shopify-order-2",
    status: "authorization_failed",
    estimated_total: 30,
    authorized_amount: null,
    captured_amount: null,
    final_total: null,
    currency: "CAD",
    items: [],
    shipping: { service_class: "regular", label: "", amount: 0 },
    payment: {
      provider: "stripe",
      authorization_status: "failed",
      capture_status: "not_started",
      authorization_reference: null,
      capture_reference: null,
    },
    fulfillment: { status: "not_started", tracking: null },
    failure: { code: "authorization_failed", message: "card_declined" },
    created_at: "2026-12-15T10:00:00Z",
    updated_at: "2026-12-15T10:05:00Z",
  });

  assert.equal(purchase.status.label, "Requires attention");
  assert.equal(purchase.canRetry, true);
  assert.match(purchase.actionMessage ?? "", /payment method/i);
  assert.doesNotMatch(purchase.actionMessage ?? "", /card_declined/);
});
