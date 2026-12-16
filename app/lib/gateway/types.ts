export interface GatewayEnvelopeError {
  code?: string;
  message?: string;
  details?: unknown;
}

export interface GatewaySuccess<T> {
  ok: true;
  data: T;
}

export interface GatewayFailure {
  ok: false;
  error?: GatewayEnvelopeError;
}

export type GatewayEnvelope<T> = GatewaySuccess<T> | GatewayFailure;

export interface PaginationParams {
  page?: number;
  per_page?: number;
}

export interface PurchaseListResponse {
  items: unknown[];
  total: number;
}

export interface CatalogItem {
  purchasing_id: string;
  title: string;
  variant?: string;
  price?: number;
  currency?: string;
  image_url?: string;
  [key: string]: unknown;
}

export interface CatalogResponse {
  items: CatalogItem[];
  total: number;
}

export interface PublicationRequest {
  publication_uuid: string;
  attempt_id: string;
  revision?: number;
  channel_key?: string;
  purchasing_id?: string;
  [key: string]: unknown;
}

export interface PublicationListResponse {
  items: PublicationRequest[];
  total: number;
}

export interface PublicationResultPayload {
  attempt_id: string;
  result: "published" | "failed";
  external_reference?: string;
  external_variation_reference?: string;
  error?: string;
}

export interface GatewayClientOptions {
  baseUrl: string;
  token: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  maxRetries?: number;
  sleep?: (ms: number) => Promise<void>;
}
