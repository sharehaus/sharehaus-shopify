import {
  DEFAULT_CORPORATE_URL,
  DEFAULT_STUDIO_BASE_URL,
  DEFAULT_WORKSPACE_BASE_URL,
  SHAREHAUS_CORPORATE_ENV,
  SHAREHAUS_PORTAL_MODE_ENV,
  SHAREHAUS_STUDIO_ENV,
  SHAREHAUS_WORKSPACE_ENV,
  SUPPORT_EMAIL,
} from "./constants.ts";

export {
  DEFAULT_CORPORATE_URL,
  DEFAULT_STUDIO_BASE_URL,
  DEFAULT_WORKSPACE_BASE_URL,
  SUPPORT_EMAIL,
};

export type PortalMode = "workspace" | "studio";

/**
 * Deep links that open a specific Workspace application window instead of the
 * empty Workspace desktop. The Workspace resolves `sharehaus_launch` against its
 * own capability-filtered endpoint catalog, so these are intents, not routes.
 */
export interface WorkspaceLaunch {
  connectBusiness: string;
  products: string;
  payments: string;
  publish: string;
  orders: string;
  account: string;
  artwork: (productId: number, variationId?: number) => string;
}

export interface MerchantDestinations {
  mode: PortalMode;
  portalName: string;
  baseUrl: string;
  corporate: string;
  onboarding: string;
  signIn: string;
  workspace: string;
  dashboard: string;
  products: string;
  productEditor: string;
  salesChannels: string;
  commerceGateway: string;
  accountSettings: string;
  help: string;
  supportEmail: string;
  launch: WorkspaceLaunch;
}

const WORKSPACE_ENTRY_PATH = "/wp-admin/index.php";

function buildWorkspaceLaunchUrl(
  baseUrl: string,
  endpointId: string,
  context?: string,
): string {
  const url = new URL(`${baseUrl}${WORKSPACE_ENTRY_PATH}`);
  url.searchParams.set("page", "sharehaus-workspace");
  url.searchParams.set("sharehaus_launch", endpointId);
  if (context) {
    url.searchParams.set("sharehaus_context", context);
  }
  return url.toString();
}

function assertPositiveId(value: number, label: string): number {
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`invalid ${label}`);
  }
  return value;
}

function isSafeHttpsBaseUrl(value: URL): boolean {
  if (value.protocol !== "https:") return false;
  if (value.username || value.password) return false;
  if (value.search || value.hash) return false;
  return true;
}

function normalizeHttpsBaseUrl(
  raw: string | undefined,
  fallback: string,
): string {
  const candidate = raw?.trim();
  if (!candidate) return fallback;

  try {
    const parsed = new URL(candidate);
    if (!isSafeHttpsBaseUrl(parsed)) return fallback;
    const pathname = parsed.pathname.replace(/\/+$/, "");
    return `${parsed.origin}${pathname}`;
  } catch {
    return fallback;
  }
}

export function normalizeWorkspaceBaseUrl(raw: string | undefined): string {
  return normalizeHttpsBaseUrl(raw, DEFAULT_WORKSPACE_BASE_URL);
}

export function normalizeCorporateBaseUrl(raw: string | undefined): string {
  return normalizeHttpsBaseUrl(raw, DEFAULT_CORPORATE_URL);
}

export function normalizeStudioBaseUrl(raw: string | undefined): string {
  return normalizeHttpsBaseUrl(raw, DEFAULT_STUDIO_BASE_URL);
}

export function parsePortalMode(raw: string | undefined): PortalMode {
  return raw?.trim().toLowerCase() === "studio" ? "studio" : "workspace";
}

export function getMerchantDestinations(
  env: Record<string, string | undefined> = process.env,
): MerchantDestinations {
  const mode = parsePortalMode(env[SHAREHAUS_PORTAL_MODE_ENV]);
  const corporate = normalizeCorporateBaseUrl(env[SHAREHAUS_CORPORATE_ENV]);

  if (mode === "studio") {
    const baseUrl = normalizeStudioBaseUrl(env[SHAREHAUS_STUDIO_ENV]);
    const dashboard = `${baseUrl}/dashboard`;
    return {
      mode,
      portalName: "Sharehaus Studio",
      baseUrl,
      corporate,
      onboarding: `${baseUrl}/onboarding`,
      signIn: `${baseUrl}/login`,
      workspace: dashboard,
      dashboard,
      products: dashboard,
      productEditor: dashboard,
      salesChannels: dashboard,
      commerceGateway: dashboard,
      accountSettings: `${baseUrl}/dashboard/account`,
      help: `${baseUrl}/dashboard/help`,
      supportEmail: `mailto:${SUPPORT_EMAIL}`,
      launch: {
        connectBusiness: dashboard,
        products: dashboard,
        payments: dashboard,
        publish: dashboard,
        orders: dashboard,
        account: `${baseUrl}/dashboard/account`,
        artwork: () => dashboard,
      },
    };
  }

  const baseUrl = normalizeWorkspaceBaseUrl(env[SHAREHAUS_WORKSPACE_ENV]);
  const workspaceEntry = `${baseUrl}${WORKSPACE_ENTRY_PATH}?page=sharehaus-workspace`;
  const connectBusiness = buildWorkspaceLaunchUrl(
    baseUrl,
    "sales-channels",
    "view=connection",
  );

  return {
    mode: "workspace",
    portalName: "Sharehaus Workspace",
    baseUrl,
    corporate,
    onboarding: corporate,
    signIn: connectBusiness,
    workspace: workspaceEntry,
    dashboard: workspaceEntry,
    products: `${baseUrl}/wp-admin/edit.php?post_type=product`,
    productEditor: `${baseUrl}/wp-admin/edit.php?post_type=product&page=sharehaus-product-editor`,
    salesChannels: `${baseUrl}/wp-admin/admin.php?page=sharehaus-sales-channels`,
    commerceGateway: `${baseUrl}/wp-admin/admin.php?page=sharehaus-commerce-gateway`,
    accountSettings: `${baseUrl}/wp-admin/profile.php`,
    help: workspaceEntry,
    supportEmail: `mailto:${SUPPORT_EMAIL}`,
    launch: {
      connectBusiness: connectBusiness,
      products: buildWorkspaceLaunchUrl(baseUrl, "products"),
      payments: buildWorkspaceLaunchUrl(baseUrl, "sales-channels", "view=payments"),
      publish: buildWorkspaceLaunchUrl(baseUrl, "sales-channels", "view=publish"),
      orders: buildWorkspaceLaunchUrl(baseUrl, "orders"),
      account: `${baseUrl}/wp-admin/profile.php`,
      artwork: (productId: number, variationId?: number) => {
        const id = assertPositiveId(productId, "product id");
        const context =
          variationId === undefined
            ? `product_id=${id}`
            : `product_id=${id}&variation_id=${assertPositiveId(variationId, "variation id")}`;
        return buildWorkspaceLaunchUrl(baseUrl, "product-editor", context);
      },
    },
  };
}
