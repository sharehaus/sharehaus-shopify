import {
  DEFAULT_STUDIO_BASE_URL,
  SUPPORT_EMAIL,
} from "./constants.ts";

export { DEFAULT_STUDIO_BASE_URL, SUPPORT_EMAIL };

export interface MerchantDestinations {
  baseUrl: string;
  onboarding: string;
  signIn: string;
  dashboard: string;
  accountSettings: string;
  help: string;
  supportEmail: string;
}

function isSafeStudioBaseUrl(value: URL): boolean {
  if (value.protocol !== "https:") return false;
  if (value.username || value.password) return false;
  if (value.search || value.hash) return false;
  return true;
}

export function normalizeStudioBaseUrl(raw: string | undefined): string {
  const candidate = raw?.trim();
  if (!candidate) return DEFAULT_STUDIO_BASE_URL;

  try {
    const parsed = new URL(candidate);
    if (!isSafeStudioBaseUrl(parsed)) return DEFAULT_STUDIO_BASE_URL;
    const pathname = parsed.pathname.replace(/\/+$/, "");
    return `${parsed.origin}${pathname}`;
  } catch {
    return DEFAULT_STUDIO_BASE_URL;
  }
}

export function getMerchantDestinations(
  env: Record<string, string | undefined> = process.env,
): MerchantDestinations {
  const baseUrl = normalizeStudioBaseUrl(env.SHAREHAUS_STUDIO_URL);

  return {
    baseUrl,
    onboarding: `${baseUrl}/onboarding`,
    signIn: `${baseUrl}/login`,
    dashboard: `${baseUrl}/dashboard`,
    accountSettings: `${baseUrl}/dashboard/account`,
    help: `${baseUrl}/dashboard/help`,
    supportEmail: `mailto:${SUPPORT_EMAIL}`,
  };
}
