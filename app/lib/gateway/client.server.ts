import type {
  CatalogResponse,
  GatewayClientOptions,
  PaginationParams,
  PublicationListResponse,
  PublicationResultPayload,
  PurchaseListResponse,
} from "./types";

const GATEWAY_NAMESPACE = "/wp-json/sharehaus-commerce-gateway/v1";
const RETRYABLE_STATUSES = new Set([429, 502, 503, 504]);
const REFERENCE_PATTERN = /^[a-f0-9-]{1,64}$/i;

export class GatewayError extends Error {
  code: string;
  status: number | null;
  details: unknown;
  retryable: boolean;

  constructor(
    code: string,
    message: string,
    options: {
      status?: number | null;
      details?: unknown;
      retryable?: boolean;
    } = {},
  ) {
    super(message);
    this.name = "GatewayError";
    this.code = code;
    this.status = options.status ?? null;
    this.details = options.details;
    this.retryable = options.retryable ?? false;
  }
}

export function buildGatewayUrl(baseUrl: string, path: string): string {
  if (!path.startsWith("/")) {
    throw new Error("Gateway path must start with /");
  }

  let parsed: URL;
  try {
    parsed = new URL(baseUrl);
  } catch {
    throw new Error("Gateway base URL must be a valid HTTPS URL");
  }

  if (parsed.protocol !== "https:") {
    throw new Error("Gateway base URL must use HTTPS");
  }
  if (parsed.username || parsed.password) {
    throw new Error("Gateway base URL must not include credentials");
  }
  if (parsed.search || parsed.hash) {
    throw new Error("Gateway base URL must not include a query string or fragment");
  }

  const basePath = parsed.pathname.replace(/\/+$/, "");
  return `${parsed.origin}${basePath}${GATEWAY_NAMESPACE}${path}`;
}

function assertReference(reference: string, label: string): void {
  if (!REFERENCE_PATTERN.test(reference)) {
    throw new Error(`invalid ${label}`);
  }
}

function withPagination(path: string, params?: PaginationParams): string {
  if (!params) return path;
  const query = new URLSearchParams();
  if (typeof params.page === "number" && Number.isFinite(params.page)) {
    query.set("page", String(Math.max(1, Math.trunc(params.page))));
  }
  if (typeof params.per_page === "number" && Number.isFinite(params.per_page)) {
    query.set("per_page", String(Math.max(1, Math.trunc(params.per_page))));
  }
  const encoded = query.toString();
  return encoded ? `${path}?${encoded}` : path;
}

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class GatewayClient {
  private readonly baseUrl: string;
  private readonly token: string;
  private readonly fetchImpl: typeof fetch;
  private readonly timeoutMs: number;
  private readonly maxRetries: number;
  private readonly sleep: (ms: number) => Promise<void>;

  constructor(options: GatewayClientOptions) {
    if (!options.token?.trim()) {
      throw new Error("Gateway credential is required");
    }
    // Validate URL eagerly without embedding credentials in any thrown message.
    buildGatewayUrl(options.baseUrl, "/catalog");
    this.baseUrl = options.baseUrl;
    this.token = options.token;
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch.bind(globalThis);
    this.timeoutMs = options.timeoutMs ?? 10_000;
    this.maxRetries = Math.max(0, options.maxRetries ?? 1);
    this.sleep = options.sleep ?? defaultSleep;
  }

  private async request<T>(
    path: string,
    init: { method: "GET" | "POST"; body?: unknown } = { method: "GET" },
  ): Promise<T> {
    const method = init.method;
    const url = buildGatewayUrl(this.baseUrl, path);
    const attempts = method === "GET" ? this.maxRetries + 1 : 1;
    let lastError: GatewayError | null = null;

    for (let attempt = 0; attempt < attempts; attempt += 1) {
      let response: Response;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);
      timer.unref?.();

      try {
        response = await this.fetchImpl(url, {
          method,
          headers: {
            Authorization: `Bearer ${this.token}`,
            Accept: "application/json",
            ...(init.body !== undefined
              ? { "Content-Type": "application/json" }
              : {}),
          },
          body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
          signal: controller.signal,
        });
      } catch (error) {
        const aborted =
          error instanceof DOMException
            ? error.name === "AbortError"
            : error instanceof Error && error.name === "AbortError";
        lastError = new GatewayError(
          aborted ? "timeout" : "network_error",
          aborted
            ? "The Sharehaus service did not respond in time."
            : "Unable to reach the Sharehaus service.",
          { retryable: true },
        );
        clearTimeout(timer);
        if (attempt + 1 < attempts) {
          await this.sleep(250 * (attempt + 1));
          continue;
        }
        throw lastError;
      }
      clearTimeout(timer);

      let payload: unknown;
      try {
        const text = await response.text();
        payload = text ? JSON.parse(text) : null;
      } catch {
        payload = null;
      }

      const envelope =
        payload && typeof payload === "object"
          ? (payload as { ok?: unknown; data?: unknown; error?: { code?: unknown; message?: unknown; details?: unknown } })
          : null;

      if (
        response.ok &&
        envelope &&
        envelope.ok === true &&
        "data" in envelope
      ) {
        return envelope.data as T;
      }

      if (envelope && envelope.ok === false) {
        const serverError = envelope.error ?? {};
        const code =
          typeof serverError.code === "string" && serverError.code
            ? serverError.code
            : "gateway_error";
        const message =
          typeof serverError.message === "string" && serverError.message
            ? serverError.message
            : "Sharehaus could not complete the request.";
        lastError = new GatewayError(code, message, {
          status: response.status,
          details: serverError.details,
          retryable: RETRYABLE_STATUSES.has(response.status),
        });
      } else if (!response.ok) {
        lastError = new GatewayError(
          "http_error",
          `Sharehaus request failed with status ${response.status}.`,
          {
            status: response.status,
            retryable: RETRYABLE_STATUSES.has(response.status),
          },
        );
      } else {
        throw new GatewayError(
          "invalid_response",
          "Sharehaus returned an unexpected response.",
          { status: response.status, retryable: false },
        );
      }

      if (
        method === "GET" &&
        lastError.retryable &&
        attempt + 1 < attempts
      ) {
        await this.sleep(250 * (attempt + 1));
        continue;
      }
      throw lastError;
    }

    throw (
      lastError ??
      new GatewayError("network_error", "Unable to reach the Sharehaus service.")
    );
  }

  getCatalog(params?: PaginationParams): Promise<CatalogResponse> {
    return this.request<CatalogResponse>(withPagination("/catalog", params));
  }

  listPurchases(params?: PaginationParams): Promise<PurchaseListResponse> {
    return this.request<PurchaseListResponse>(
      withPagination("/purchases", params),
    );
  }

  async getPurchase(reference: string): Promise<unknown> {
    assertReference(reference, "purchase reference");
    return this.request<unknown>(
      `/purchases/${encodeURIComponent(reference)}`,
    );
  }

  async retryPurchase(reference: string): Promise<unknown> {
    assertReference(reference, "purchase reference");
    return this.request<unknown>(
      `/purchases/${encodeURIComponent(reference)}/retry`,
      { method: "POST", body: {} },
    );
  }

  listPendingPublications(): Promise<PublicationListResponse> {
    return this.request<PublicationListResponse>(
      "/sales-channels/publications",
    );
  }

  async confirmPublication(
    publicationUuid: string,
    payload: PublicationResultPayload,
  ): Promise<unknown> {
    assertReference(publicationUuid, "publication reference");
    return this.request<unknown>(
      `/sales-channels/publications/${encodeURIComponent(publicationUuid)}/result`,
      { method: "POST", body: payload },
    );
  }
}
