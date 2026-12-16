export type MerchantViewState = "welcome" | "onboarding" | "established";

export type ChecklistAction =
  | {
      kind: "route";
      to: "/app/settings" | "/app/products" | "/app/orders" | "/app/help";
      label: string;
    }
  | {
      kind: "external";
      destination:
        | "onboarding"
        | "signIn"
        | "dashboard"
        | "accountSettings"
        | "help";
      label: string;
    };

export interface ChecklistStep {
  id:
    | "connect-shopify"
    | "connect-sharehaus"
    | "configure-products"
    | "payment-method"
    | "publish-product";
  title: string;
  description: string;
  complete: boolean;
  blockedReason: string | null;
  action: ChecklistAction | null;
}

export type ReadinessSection<T> = { status: "ready" } & T | { status: "unavailable" };

export interface MerchantReadiness {
  shopify: {
    connected: boolean;
    storeName: string;
    storeDomain: string;
  };
  sharehaus:
    | {
        status: "connected";
        siteUrl: string;
        siteLabel?: string;
      }
    | { status: "disconnected" };
  products: ReadinessSection<{ readyCount: number; totalCount: number }>;
  payment: ReadinessSection<{ ready: boolean }>;
  publications: ReadinessSection<{ publishedCount: number }>;
  orders?: ReadinessSection<{ inProduction: number; awaitingAction: number }>;
}

export interface MerchantView {
  state: MerchantViewState;
  checklist: ChecklistStep[];
  completedCount: number;
  totalSteps: number;
  currentStepId: ChecklistStep["id"] | null;
}

const CONNECT_SHAREHAUS_ACTION: ChecklistAction = {
  kind: "route",
  to: "/app/settings",
  label: "Connection settings",
};

const OPEN_PRODUCTS_ACTION: ChecklistAction = {
  kind: "route",
  to: "/app/products",
  label: "Open products",
};

const OPEN_SHAREHAUS_ACTION: ChecklistAction = {
  kind: "external",
  destination: "dashboard",
  label: "Open Sharehaus",
};

export function deriveChecklist(readiness: MerchantReadiness): ChecklistStep[] {
  const shopifyConnected = readiness.shopify.connected;
  const sharehausConnected = readiness.sharehaus.status === "connected";

  const productsReady =
    readiness.products.status === "ready" && readiness.products.readyCount > 0;
  const paymentReady =
    readiness.payment.status === "ready" && readiness.payment.ready;
  const published =
    readiness.publications.status === "ready" &&
    readiness.publications.publishedCount > 0;

  return [
    {
      id: "connect-shopify",
      title: "Connect your Shopify store",
      description: shopifyConnected
        ? `${readiness.shopify.storeName} is connected.`
        : "Install the Sharehaus app from your Shopify Admin to connect your store.",
      complete: shopifyConnected,
      blockedReason: shopifyConnected
        ? null
        : "Install and open the app from your Shopify Admin.",
      action: null,
    },
    {
      id: "connect-sharehaus",
      title: "Connect your Sharehaus account",
      description:
        "Securely link this store to your Sharehaus account so product and order information stays in sync.",
      complete: sharehausConnected,
      blockedReason: sharehausConnected
        ? null
        : "Connect your existing Sharehaus account securely from Connection settings.",
      action: sharehausConnected ? null : CONNECT_SHAREHAUS_ACTION,
    },
    {
      id: "configure-products",
      title: "Create and configure branded products",
      description:
        "Set up your products and artwork in Sharehaus, then mark the ones you want to sell as ready.",
      complete: sharehausConnected && productsReady,
      blockedReason: !sharehausConnected
        ? "Connect your Sharehaus account first."
        : readiness.products.status === "unavailable"
          ? "Product status is unavailable right now. Refresh to try again."
          : productsReady
            ? null
            : "Create a product in Sharehaus, add its artwork and make it ready to sell.",
      action: !sharehausConnected
        ? CONNECT_SHAREHAUS_ACTION
        : productsReady
          ? null
          : OPEN_SHAREHAUS_ACTION,
    },
    {
      id: "payment-method",
      title: "Establish a fulfillment payment method",
      description:
        "Shopify collects customer payments. Sharehaus separately charges you for manufacturing and fulfillment.",
      complete: sharehausConnected && paymentReady,
      blockedReason: !sharehausConnected
        ? "Connect your Sharehaus account first."
        : readiness.payment.status === "unavailable"
          ? "Payment setup status is unavailable right now. Refresh to try again."
          : paymentReady
            ? null
            : "Add a fulfillment payment method in Sharehaus so Sharehaus can authorize production.",
      action: !sharehausConnected
        ? CONNECT_SHAREHAUS_ACTION
        : paymentReady
          ? null
          : OPEN_SHAREHAUS_ACTION,
    },
    {
      id: "publish-product",
      title: "Publish your first product",
      description:
        "Choose a ready product in Sharehaus Sales Channels and publish it to your Shopify store.",
      complete: sharehausConnected && published,
      blockedReason: !sharehausConnected
        ? "Connect your Sharehaus account first."
        : readiness.publications.status === "unavailable"
          ? "Publication status is unavailable right now. Refresh to try again."
          : published
            ? null
            : productsReady
              ? "Publish a ready product from Sharehaus Sales Channels to your Shopify store."
              : "Create a ready product first, then publish it from Sharehaus Sales Channels.",
      action: published
        ? null
        : sharehausConnected
          ? OPEN_PRODUCTS_ACTION
          : CONNECT_SHAREHAUS_ACTION,
    },
  ];
}

export function deriveMerchantView(readiness: MerchantReadiness): MerchantView {
  const checklist = deriveChecklist(readiness);
  const completedCount = checklist.filter((step) => step.complete).length;
  const totalSteps = checklist.length;
  const currentStepId =
    checklist.find((step) => !step.complete)?.id ?? null;

  let state: MerchantViewState;
  if (readiness.sharehaus.status !== "connected") {
    state = "welcome";
  } else if (completedCount === totalSteps) {
    state = "established";
  } else {
    state = "onboarding";
  }

  return { state, checklist, completedCount, totalSteps, currentStepId };
}
