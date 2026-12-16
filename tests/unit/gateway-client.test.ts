import test from "node:test";
import assert from "node:assert/strict";

import {
  GatewayClient,
  GatewayError,
  buildGatewayUrl,
} from "../../app/lib/gateway/client.server.ts";

const baseOptions = {
  baseUrl: "https://gateway.example.test",
  token: "shcg_cg_test_secret",
  sleep: async () => {},
  timeoutMs: 50,
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

test("buildGatewayUrl targets the published Gateway external REST namespace", () => {
  assert.equal(
    buildGatewayUrl("https://gateway.example.test", "/purchases?page=1"),
    "https://gateway.example.test/wp-json/sharehaus-commerce-gateway/v1/purchases?page=1",
  );
  assert.throws(
    () => buildGatewayUrl("http://gateway.example.test", "/purchases"),
    /HTTPS/,
  );
  assert.throws(
    () => buildGatewayUrl("https://user:pass@gateway.example.test", "/purchases"),
    /credentials/i,
  );
});

test("client sends bearer auth and unwraps the canonical success envelope", async () => {
  let seenRequest: Request | undefined;
  const client = new GatewayClient({
    ...baseOptions,
    fetchImpl: async (input, init) => {
      seenRequest = new Request(input, init);
      return jsonResponse({
        ok: true,
        data: {
          items: [],
          total: 0,
        },
      });
    },
  });

  const result = await client.listPurchases({ page: 2, per_page: 25 });

  assert.deepEqual(result, { items: [], total: 0 });
  assert.equal(seenRequest?.method, "GET");
  assert.equal(
    seenRequest?.url,
    "https://gateway.example.test/wp-json/sharehaus-commerce-gateway/v1/purchases?page=2&per_page=25",
  );
  assert.equal(
    seenRequest?.headers.get("authorization"),
    "Bearer shcg_cg_test_secret",
  );
  assert.equal(seenRequest?.headers.get("accept"), "application/json");
});

test("client maps canonical error envelopes to GatewayError without leaking tokens", async () => {
  const client = new GatewayClient({
    ...baseOptions,
    fetchImpl: async () =>
      jsonResponse(
        {
          ok: false,
          error: {
            code: "forbidden",
            message: "Missing required scope.",
            details: { scope: "purchase:read" },
          },
        },
        403,
      ),
  });

  await assert.rejects(
    () => client.getPurchase("11111111-1111-1111-1111-111111111111"),
    (error: unknown) => {
      assert.ok(error instanceof GatewayError);
      assert.equal(error.code, "forbidden");
      assert.equal(error.status, 403);
      assert.equal(error.retryable, false);
      assert.doesNotMatch(String(error), /shcg_cg_test_secret/);
      return true;
    },
  );
});

test("client rejects invalid purchase references before building a URL", async () => {
  const client = new GatewayClient({
    ...baseOptions,
    fetchImpl: async () => {
      throw new Error("should not fetch");
    },
  });

  await assert.rejects(
    () => client.getPurchase("../admin"),
    /invalid purchase reference/i,
  );
});

test("idempotent GET requests retry transient failures", async () => {
  let calls = 0;
  const client = new GatewayClient({
    ...baseOptions,
    maxRetries: 1,
    fetchImpl: async () => {
      calls += 1;
      if (calls === 1) {
        return jsonResponse(
          { ok: false, error: { code: "unavailable", message: "Try again later." } },
          503,
        );
      }
      return jsonResponse({
        ok: true,
        data: { items: [], total: 0 },
      });
    },
  });

  const result = await client.listPurchases();
  assert.equal(calls, 2);
  assert.deepEqual(result, { items: [], total: 0 });
});

test("POST mutations are not retried automatically", async () => {
  let calls = 0;
  const client = new GatewayClient({
    ...baseOptions,
    maxRetries: 3,
    fetchImpl: async () => {
      calls += 1;
      return jsonResponse(
        { ok: false, error: { code: "unavailable", message: "Try again later." } },
        503,
      );
    },
  });

  await assert.rejects(
    () =>
      client.retryPurchase("11111111-1111-1111-1111-111111111111"),
    (error: unknown) => error instanceof GatewayError && error.status === 503,
  );
  assert.equal(calls, 1);
});

test("malformed responses and timeouts become normalized GatewayErrors", async () => {
  const malformed = new GatewayClient({
    ...baseOptions,
    fetchImpl: async () => new Response("<html>gateway</html>", { status: 200 }),
  });
  await assert.rejects(
    () => malformed.listPurchases(),
    (error: unknown) =>
      error instanceof GatewayError && error.code === "invalid_response",
  );

  const timeout = new GatewayClient({
    ...baseOptions,
    maxRetries: 0,
    timeoutMs: 5,
    fetchImpl: async (_input, init) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => {
          reject(new DOMException("Aborted", "AbortError"));
        });
      }),
  });
  await assert.rejects(
    () => timeout.listPurchases(),
    (error: unknown) =>
      error instanceof GatewayError &&
      error.code === "timeout" &&
      error.retryable === true,
  );
});

test("publication confirmation uses the pending request result contract", async () => {
  let seen: Request | undefined;
  const client = new GatewayClient({
    ...baseOptions,
    fetchImpl: async (input, init) => {
      seen = new Request(input, init);
      return jsonResponse({ ok: true, data: { publication_uuid: "pub-1" } });
    },
  });

  await client.confirmPublication("11111111-1111-1111-1111-111111111111", {
    attempt_id: "attempt-1",
    result: "failed",
    error: "Shopify API unavailable",
  });

  assert.equal(seen?.method, "POST");
  assert.equal(
    seen?.url,
    "https://gateway.example.test/wp-json/sharehaus-commerce-gateway/v1/sales-channels/publications/11111111-1111-1111-1111-111111111111/result",
  );
  assert.deepEqual(await seen?.json(), {
    attempt_id: "attempt-1",
    result: "failed",
    error: "Shopify API unavailable",
  });
});
