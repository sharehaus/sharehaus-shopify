import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { Link, useLoaderData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";

import { authenticate } from "../shopify.server";
import { getMerchantDestinations } from "../lib/merchant/links";
import { getShopIdentity } from "../lib/shopify/shop.server";
import { BrandHeader } from "../components/merchant/BrandHeader";
import { ConnectionNotice } from "../components/merchant/ConnectionNotice";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const shop = await getShopIdentity(admin);
  return { shop, destinations: getMerchantDestinations() };
};

export default function ConnectPage() {
  const { shop, destinations } = useLoaderData<typeof loader>();

  return (
    <s-page heading="Connect your Sharehaus account" inlineSize="large">
      <div className="sh-merchant">
        <BrandHeader
          storeName={shop.name}
          storeDomain={shop.domain}
          connected
        />
        <div className="sh-breadcrumb">
          <Link to="/app">← Back to overview</Link>
        </div>
        <ConnectionNotice destinations={destinations} />
        <section className="sh-panel" aria-labelledby="sh-connect-steps-title">
          <span className="sh-eyebrow">What secure linking will do</span>
          <h2 id="sh-connect-steps-title" className="sh-panel__title">
            A secure link between Shopify and Sharehaus
          </h2>
          <ul className="sh-info-list">
            <li>
              <strong>No passwords in links.</strong> Account linking will use a
              secure Sharehaus handshake and a one-time connection credential
              stored only on the server.
            </li>
            <li>
              <strong>One account per store.</strong> Your Shopify store will be
              matched to the correct Sharehaus site so products and orders stay
              with the right brand.
            </li>
            <li>
              <strong>You stay in control.</strong> Connection status and
              revocation will be available in Connection settings.
            </li>
          </ul>
          <div className="sh-inline-actions">
            <Link
              className="sh-button sh-button--secondary sh-button--small"
              to="/app/settings#connection"
            >
              View connection settings
            </Link>
            <Link
              className="sh-button sh-button--secondary sh-button--small"
              to="/app/help"
            >
              Get help
            </Link>
          </div>
        </section>
      </div>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
