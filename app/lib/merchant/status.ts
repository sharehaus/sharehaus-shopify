export type StatusTone = "info" | "success" | "caution" | "warning" | "critical" | "neutral";

export interface MerchantOrderStatus {
  key: string;
  label: string;
  tone: StatusTone;
}

export interface ConfirmedTracking {
  carrier: string | null;
  trackingNumbers: string[];
  trackingUrl: string | null;
}

export interface MerchantPurchase {
  reference: string;
  externalOrderReference: string;
  status: MerchantOrderStatus;
  estimatedTotal: number;
  authorizedAmount: number | null;
  capturedAmount: number | null;
  finalTotal: number | null;
  currency: string;
  createdAt: string;
  updatedAt: string;
  canRetry: boolean;
  actionMessage: string | null;
  tracking: ConfirmedTracking | null;
  failureCode: string | null;
}

interface RawPurchase {
  purchase_reference?: unknown;
  external_order_reference?: unknown;
  status?: unknown;
  estimated_total?: unknown;
  authorized_amount?: unknown;
  captured_amount?: unknown;
  final_total?: unknown;
  currency?: unknown;
  created_at?: unknown;
  updated_at?: unknown;
  failure?: { code?: unknown; message?: unknown } | null;
  fulfillment?: { status?: unknown; tracking?: unknown } | null;
}

const STATUS_MAP: Record<string, MerchantOrderStatus> = {
  received: { key: "received", label: "Received", tone: "info" },
  authorization_pending: {
    key: "authorization_pending",
    label: "Payment pending",
    tone: "caution",
  },
  authorized: { key: "authorized", label: "Payment authorized", tone: "success" },
  in_production: { key: "in_production", label: "In production", tone: "info" },
  payment_captured: {
    key: "payment_captured",
    label: "Payment captured",
    tone: "success",
  },
  shipped: { key: "shipped", label: "Shipped", tone: "success" },
  completed: { key: "completed", label: "Completed", tone: "success" },
  cancelled: { key: "cancelled", label: "Cancelled", tone: "neutral" },
  authorization_failed: {
    key: "authorization_failed",
    label: "Requires attention",
    tone: "critical",
  },
  exception: { key: "exception", label: "Requires attention", tone: "critical" },
};

export function mapMerchantOrderStatus(status: string): MerchantOrderStatus {
  return (
    STATUS_MAP[status] ?? {
      key: status || "unknown",
      label: "Requires attention",
      tone: "critical",
    }
  );
}

export function canRetryPurchase(purchase: { status?: string }): boolean {
  return purchase.status === "authorization_failed";
}

export function extractConfirmedTracking(
  purchase: Pick<RawPurchase, "fulfillment">,
): ConfirmedTracking | null {
  const fulfillment = purchase.fulfillment;
  if (!fulfillment || typeof fulfillment !== "object") return null;
  const status = typeof fulfillment.status === "string" ? fulfillment.status : "";
  if (status !== "shipped" && status !== "completed") return null;

  const tracking = fulfillment.tracking;
  if (!tracking || typeof tracking !== "object") return null;
  const record = tracking as Record<string, unknown>;
  if (record.confirmed !== true) return null;

  const carrier =
    typeof record.carrier === "string" && record.carrier.trim()
      ? record.carrier.trim()
      : null;
  const trackingNumbers = Array.isArray(record.tracking_numbers)
    ? record.tracking_numbers.filter(
        (value): value is string => typeof value === "string" && value.length > 0,
      )
    : typeof record.tracking_number === "string" && record.tracking_number
      ? [record.tracking_number]
      : [];
  if (trackingNumbers.length === 0) return null;

  const url =
    typeof record.tracking_url === "string" &&
    /^https:\/\//i.test(record.tracking_url)
      ? record.tracking_url
      : null;

  return { carrier, trackingNumbers, trackingUrl: url };
}

function numberOrNull(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function stringOrEmpty(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function recoveryMessage(failureCode: string | null): string | null {
  if (!failureCode) return null;
  if (failureCode === "authorization_failed") {
    return "We couldn't authorize your fulfillment payment method. Update your payment method in Sharehaus, then retry the payment.";
  }
  return "Sharehaus flagged this order for attention. Review it in Sharehaus or contact support.";
}

export function normalizePurchase(raw: unknown): MerchantPurchase {
  const purchase = (raw ?? {}) as RawPurchase;
  const statusKey = stringOrEmpty(purchase.status);
  const failureCode =
    purchase.failure && typeof purchase.failure.code === "string"
      ? purchase.failure.code
      : null;

  return {
    reference: stringOrEmpty(purchase.purchase_reference),
    externalOrderReference: stringOrEmpty(purchase.external_order_reference),
    status: mapMerchantOrderStatus(statusKey),
    estimatedTotal: numberOrNull(purchase.estimated_total) ?? 0,
    authorizedAmount: numberOrNull(purchase.authorized_amount),
    capturedAmount: numberOrNull(purchase.captured_amount),
    finalTotal: numberOrNull(purchase.final_total),
    currency: stringOrEmpty(purchase.currency),
    createdAt: stringOrEmpty(purchase.created_at),
    updatedAt: stringOrEmpty(purchase.updated_at),
    canRetry: canRetryPurchase({ status: statusKey }),
    actionMessage: recoveryMessage(failureCode),
    tracking: extractConfirmedTracking(purchase),
    failureCode,
  };
}
