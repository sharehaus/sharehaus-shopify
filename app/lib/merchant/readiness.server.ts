import type { ShopIdentity } from "../shopify/shop.server";
import type { MerchantReadiness } from "./state";

/**
 * Readiness projection for a Shopify installation without an active Sharehaus
 * connection. Sharehaus-owned product, payment and publication status is
 * deliberately reported as unavailable rather than guessed until the Gateway
 * account-connection contract is available.
 */
export function getDisconnectedReadiness(
  shop: ShopIdentity,
): MerchantReadiness {
  return {
    shopify: {
      connected: true,
      storeName: shop.name,
      storeDomain: shop.domain,
    },
    sharehaus: { status: "disconnected" },
    products: { status: "unavailable" },
    payment: { status: "unavailable" },
    publications: { status: "unavailable" },
  };
}
