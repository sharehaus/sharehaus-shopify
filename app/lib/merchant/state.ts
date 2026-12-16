export type MerchantViewState = "welcome" | "onboarding" | "established";

export type ChecklistLaunchDestination =
  | "connectBusiness"
  | "products"
  | "payments"
  | "publish"
  | "orders"
  | "account";

export type ChecklistAction =
  | {
      kind: "route";
      to: "/app/settings" | "/app/products" | "/app/orders" | "/app/help";
      label: string;
    }
  | {
      kind: "launch";
      destination: ChecklistLaunchDestination;
      label: string;
    }
  | {
      kind: "external";
      destination: "onboarding" | "help" | "corporate";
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
  kind: "launch",
  destination: "connectBusiness",
  label: "Connect account",
};

const OPEN_PRODUCTS_ACTION: ChecklistAction = {
  kind: "launch",
  destination: "products",
  label: "Set up products",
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
        : "Your store is connected to the Sharehaus app.",
      complete: shopifyConnected,
      blockedReason: shopifyConnected
        ? null
        : "Install and open the app from your Shopify Admin.",
      action: null,
    },
    {
      id: "connect-sharehaus",
      title: "Connect your Sharehaus business",
      description: "Link your existing business or create a new one.",
      complete: sharehausConnected,
      blockedReason: sharehausConnected
        ? null
        : "Connect your existing Sharehaus business to keep products and orders in sync.",
      action: sharehausConnected ? null : CONNECT_SHAREHAUS_ACTION,
    },
    {
      id: "configure-products",
      title: "Create your branded products",
      description: "Choose your products and make them yours.",
      complete: sharehausConnected && productsReady,
      blockedReason: !sharehausConnected
        ? "Connect your Sharehaus business first."
        : readiness.products.status === "unavailable"
          ? "Product status is unavailable right now. Refresh to try again."
          : productsReady
            ? null
            : "Add a product in Sharehaus, attach its artwork and mark it ready to sell.",
      action: !sharehausConnected
        ? CONNECT_SHAREHAUS_ACTION
        : productsReady
          ? null
          : OPEN_PRODUCTS_ACTION,
    },
    {
      id: "payment-method",
      title: "Set up fulfillment payments",
      description: "Add your secure payment method.",
      complete: sharehausConnected && paymentReady,
      blockedReason: !sharehausConnected
        ? "Connect your Sharehaus business first."
        : readiness.payment.status === "unavailable"
          ? "Payment setup status is unavailable right now. Refresh to try again."
          : paymentReady
            ? null
            : "Add a fulfillment payment method so Sharehaus can authorize production.",
      action: !sharehausConnected
        ? CONNECT_SHAREHAUS_ACTION
        : paymentReady
          ? null
          : { kind: "launch", destination: "payments", label: "Set up payments" },
    },
    {
      id: "publish-product",
      title: "Publish your products",
      description: "Make your products available in your Shopify store.",
      complete: sharehausConnected && published,
      blockedReason: !sharehausConnected
        ? "Connect your Sharehaus business first."
        : readiness.publications.status === "unavailable"
          ? "Publication status is unavailable right now. Refresh to try again."
          : published
            ? null
            : productsReady
              ? "Publish a ready product to your Shopify store from Sales Channels."
              : "Create a ready product first, then publish it.",
      action:
        sharehausConnected && !published
          ? { kind: "launch", destination: "publish", label: "Publish products" }
          : !sharehausConnected
            ? CONNECT_SHAREHAUS_ACTION
            : null,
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
