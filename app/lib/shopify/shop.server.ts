interface AdminGraphql {
  graphql: (query: string) => Promise<Response>;
}

export interface ShopIdentity {
  name: string;
  domain: string;
}

export async function getShopIdentity(admin: AdminGraphql): Promise<ShopIdentity> {
  const response = await admin.graphql(
    `#graphql
      query SharehausMerchantShop {
        shop {
          name
          myshopifyDomain
        }
      }`,
  );
  const json = (await response.json()) as {
    data?: { shop?: { name?: string; myshopifyDomain?: string } };
  };
  return {
    name: json.data?.shop?.name?.trim() || "Shopify store",
    domain: json.data?.shop?.myshopifyDomain?.trim() || "",
  };
}
