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

const productSteps = [
  {
    number: "01",
    title: "Create in Sharehaus",
    description:
      "Build products, choose options and attach artwork in Sharehaus. Products and artwork remain owned by your Sharehaus account.",
  },
  {
    number: "02",
    title: "Make it ready",
    description:
      "Sharehaus checks that a product is published, priced, in stock and has the artwork it needs before it can be sold.",
  },
  {
    number: "03",
    title: "Publish from Sales Channels",
    description:
      "Use Sharehaus Sales Channels to choose ready products and publish them to your Shopify store. Updates and withdrawals are managed there too.",
  },
];

export default function ProductsPage() {
  const { shop, destinations } = useLoaderData<typeof loader>();
  const isWorkspace = destinations.mode === "workspace";

  return (
    <s-page inlineSize="large">
      <div className="sh-merchant">
        <BrandHeader
          storeName={shop.name}
          storeDomain={shop.domain}
          connected
        />
        <PageIntro
          eyebrow="Products"
          title="Your catalog lives in Sharehaus"
          description="Create products, configure artwork and manage Shopify publication from your Sharehaus account. This app keeps you pointed to the right place without duplicating your product editor."
        >
          <a
            className="sh-button sh-button--primary"
            href={destinations.workspace}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open {destinations.portalName}
            <span aria-hidden="true">↗</span>
          </a>
        </PageIntro>

        <s-banner tone="info" heading="Account connection needed for live product status">
          <s-paragraph>
            Product readiness and Shopify publication status will appear here
            once secure account linking is enabled. Nothing is estimated or
            copied into Shopify in the meantime.
          </s-paragraph>
        </s-banner>

        <section className="sh-step-grid" aria-label="How products reach Shopify">
          {productSteps.map((step) => (
            <article className="sh-step-card" key={step.number}>
              <span className="sh-step-card__number">{step.number}</span>
              <h2>{step.title}</h2>
              <p>{step.description}</p>
            </article>
          ))}
        </section>

        <section className="sh-panel" aria-labelledby="sh-products-manage-title">
          <span className="sh-eyebrow">What stays in Sharehaus</span>
          <h2 id="sh-products-manage-title" className="sh-panel__title">
            One source of truth for products and publication
          </h2>
          <ul className="sh-info-list">
            <li>
              <strong>Product creation and pricing:</strong> managed in
              Sharehaus.
            </li>
            <li>
              <strong>Artwork and label configuration:</strong> managed in
              Sharehaus and checked for readiness before publishing.
            </li>
            <li>
              <strong>Publish, update and withdraw:</strong> managed through
              Sharehaus Sales Channels and confirmed back to Sharehaus.
            </li>
          </ul>
          <div className="sh-inline-actions">
            {isWorkspace ? (
              <>
                <a
                  className="sh-button sh-button--secondary sh-button--small"
                  href={destinations.products}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Products catalog
                  <span aria-hidden="true">↗</span>
                </a>
                <a
                  className="sh-button sh-button--secondary sh-button--small"
                  href={destinations.productEditor}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Product Editor
                  <span aria-hidden="true">↗</span>
                </a>
                <a
                  className="sh-button sh-button--secondary sh-button--small"
                  href={destinations.salesChannels}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Sales Channels
                  <span aria-hidden="true">↗</span>
                </a>
              </>
            ) : null}
            <a
              className="sh-button sh-button--secondary sh-button--small"
              href={destinations.onboarding}
              target="_blank"
              rel="noopener noreferrer"
            >
              {isWorkspace ? "Sharehaus onboarding" : "Open Sharehaus onboarding"}
              <span aria-hidden="true">↗</span>
            </a>
            <Link
              className="sh-button sh-button--secondary sh-button--small"
              to="/app/settings#connection"
            >
              Connection settings
            </Link>
            <Link
              className="sh-button sh-button--secondary sh-button--small"
              to="/app/help"
            >
              Help &amp; support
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
