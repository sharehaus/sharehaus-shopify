import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const response = await admin.graphql(
    `#graphql
      query SharehausScaffoldShop {
        shop {
          name
          myshopifyDomain
        }
      }`,
  );
  const json = await response.json();
  const shop = json.data?.shop;

  return {
    shopName: shop?.name ?? "Shopify store",
    shopDomain: shop?.myshopifyDomain ?? "",
  };
};

export default function Index() {
  const { shopName, shopDomain } = useLoaderData<typeof loader>();

  return (
    <s-page heading="Sharehaus">
      <s-section heading="Scaffold ready">
        <s-paragraph>
          Sharehaus is installed and authenticated as an embedded Shopify
          application.
        </s-paragraph>
        <s-paragraph>
          Connected store: {shopName}
          {shopDomain ? ` (${shopDomain})` : ""}
        </s-paragraph>
      </s-section>
      <s-section slot="aside" heading="Application">
        <s-paragraph>
          <s-text>Repository: </s-text>
          sharehaus/sharehaus-shopify
        </s-paragraph>
        <s-paragraph>
          <s-text>Framework: </s-text>
          React Router
        </s-paragraph>
        <s-paragraph>
          <s-text>Database: </s-text>
          PostgreSQL
        </s-paragraph>
      </s-section>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
