import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { Link, useLoaderData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";

import { authenticate } from "../shopify.server";
import { getMerchantDestinations } from "../lib/merchant/links";
import { getShopIdentity } from "../lib/shopify/shop.server";
import { BrandHeader } from "../components/merchant/BrandHeader";
import { PageIntro } from "../components/merchant/SectionHeader";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const shop = await getShopIdentity(admin);
  return { shop, destinations: getMerchantDestinations() };
};

const orderStatuses: Array<{
  label: string;
  tone: "info" | "success" | "critical";
  description: string;
}> = [
  {
    label: "Received",
    tone: "info",
    description: "Sharehaus has received the order details.",
  },
  {
    label: "Payment authorized",
    tone: "success",
    description: "The fulfillment payment method is authorized.",
  },
  {
    label: "In production",
    tone: "info",
    description: "Sharehaus is manufacturing the order.",
  },
  {
    label: "Shipped",
    tone: "success",
    description: "The order is on its way, with tracking when available.",
  },
  {
    label: "Requires attention",
    tone: "critical",
    description:
      "A payment or production issue needs a clear recovery action.",
  },
];

export default function OrdersPage() {
  const { shop, destinations } = useLoaderData<typeof loader>();

  return (
    <s-page inlineSize="large">
      <div className="sh-merchant">
        <BrandHeader
          storeName={shop.name}
          storeDomain={shop.domain}
          connected
        />
        <PageIntro
          eyebrow="Orders"
          title="Track orders Sharehaus is fulfilling"
          description="Orders placed through Shopify are fulfilled by Sharehaus. Once your account is connected and order sync is enabled, this page will show real order status, tracking and recovery actions."
        >
          <Link
            className="sh-button sh-button--primary"
            to="/app/settings#connection"
          >
            Review connection
          </Link>
        </PageIntro>

        <section className="sh-empty-panel" aria-labelledby="sh-orders-empty-title">
          <div className="sh-empty-panel__icon" aria-hidden="true">▤</div>
          <div>
            <h2 id="sh-orders-empty-title">No Sharehaus orders to show yet</h2>
            <p>
              There is no active Sharehaus account connection for this store, so
              order status is not available. We never display sample or
              estimated orders.
            </p>
            <div className="sh-inline-actions">
              <a
                className="sh-button sh-button--secondary sh-button--small"
                href={destinations.launch.connectBusiness}
                target="_blank"
                rel="noopener noreferrer"
              >
                Connect your business
                <span aria-hidden="true">↗</span>
              </a>
              <a
                className="sh-button sh-button--secondary sh-button--small"
                href={destinations.dashboard}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open {destinations.portalName}
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </section>

        <section className="sh-panel" aria-labelledby="sh-order-statuses-title">
          <span className="sh-eyebrow">Order status guide</span>
          <h2 id="sh-order-statuses-title" className="sh-panel__title">
            What each status means
          </h2>
          <ul className="sh-status-guide">
            {orderStatuses.map((status) => (
              <li key={status.label}>
                <s-badge tone={status.tone}>{status.label}</s-badge>
                <span>{status.description}</span>
              </li>
            ))}
          </ul>
          <p className="sh-panel__text">
            Have an order that needs help?{" "}
            <Link to="/app/help">Visit Help &amp; support</Link> or contact{" "}
            <a href={destinations.supportEmail}>support@sharehaus.coffee</a>.
          </p>
        </section>
      </div>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
