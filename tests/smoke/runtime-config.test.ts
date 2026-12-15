import test from "node:test";
import assert from "node:assert/strict";

import {
  getRuntimeConfig,
  parseScopes,
  requireEnv,
} from "../../app/lib/runtime-config.server.ts";

test("requireEnv trims and returns a configured value", () => {
  assert.equal(
    requireEnv({ SHOPIFY_API_KEY: "  test-key  " }, "SHOPIFY_API_KEY"),
    "test-key",
  );
});

test("requireEnv rejects missing and blank values", () => {
  assert.throws(
    () => requireEnv({}, "SHOPIFY_API_KEY"),
    /Missing required environment variable: SHOPIFY_API_KEY/,
  );
  assert.throws(
    () => requireEnv({ SHOPIFY_API_KEY: "   " }, "SHOPIFY_API_KEY"),
    /Missing required environment variable: SHOPIFY_API_KEY/,
  );
});

test("parseScopes trims, removes blanks, and supports an empty scope list", () => {
  assert.deepEqual(parseScopes("read_products, write_orders ,, "), [
    "read_products",
    "write_orders",
  ]);
  assert.deepEqual(parseScopes(""), []);
  assert.deepEqual(parseScopes(undefined), []);
});

test("getRuntimeConfig returns validated runtime configuration", () => {
  const config = getRuntimeConfig({
    SHOPIFY_API_KEY: "key",
    SHOPIFY_API_SECRET: "secret",
    SHOPIFY_APP_URL: "https://app.example.com",
    DATABASE_URL: "postgresql://user:pass@localhost:5432/db",
    SCOPES: "",
  });

  assert.deepEqual(config, {
    apiKey: "key",
    apiSecret: "secret",
    appUrl: "https://app.example.com",
    databaseUrl: "postgresql://user:pass@localhost:5432/db",
    scopes: [],
  });
});

test("getRuntimeConfig fails fast when a required secret is missing", () => {
  assert.throws(
    () =>
      getRuntimeConfig({
        SHOPIFY_API_KEY: "key",
        SHOPIFY_APP_URL: "https://app.example.com",
        DATABASE_URL: "postgresql://user:pass@localhost:5432/db",
      }),
    /SHOPIFY_API_SECRET/,
  );
});
