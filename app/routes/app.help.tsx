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

const baseFaqs = [
  {
    id: "products",
    question: "Where do I create products and artwork?",
    answer:
      "Products, variations, pricing and label artwork are created and configured in Sharehaus. Publish ready products to Shopify from Sharehaus Sales Channels. The Shopify app links you to Sharehaus rather than duplicating the product editor.",
  },
  {
    id: "payments",
    question: "Who collects customer payments, and who charges me for fulfillment?",
    answer:
      "Shopify collects your customers' payments through your Shopify store. Sharehaus separately charges you for manufacturing and fulfillment using a fulfillment payment method managed in Sharehaus. This app never collects or stores card details.",
  },
  {
    id: "orders",
    question: "When will I see order status and tracking?",
    answer:
      "Orders paid in Shopify will appear with Sharehaus fulfillment status once your Sharehaus account is securely connected and order sync is enabled. Statuses include Received, Payment authorized, In production, Shipped and Requires attention, with tracking shown only after Sharehaus confirms shipment.",
  },
];

export default function HelpPage() {
  const { shop, destinations } = useLoaderData<typeof loader>();
  const isWorkspace = destinations.mode === "workspace";
  const faqs = [
    ...baseFaqs,
    {
      id: "connection",
      question: "Why is my Sharehaus account not connected yet?",
      answer: isWorkspace
        ? "Secure account linking is being enabled between Shopify and Sharehaus. Until then, you can manage your Sharehaus account and products directly in the Sharehaus Workspace. New accounts are set up through Sharehaus intake while direct intake from Shopify is being prepared. No passwords or API credentials should ever be pasted into a URL or chat."
        : "Secure account linking is being enabled between Shopify and Sharehaus. Until then, you can manage your Sharehaus account and products directly in Sharehaus Studio. No passwords or API credentials should ever be pasted into a URL or chat.",
    },
  ];

  return (
    <s-page inlineSize="large">
      <div className="sh-merchant">
        <BrandHeader
          storeName={shop.name}
          storeDomain={shop.domain}
          connected
        />
        <PageIntro
          eyebrow="Help & support"
          title="How can we help?"
          description="Straight answers about products, payments, orders and your Sharehaus connection."
        />

        <section className="sh-support-grid" aria-label="Support options">
          <article className="sh-support-card">
            <span className="sh-support-card__icon" aria-hidden="true">✉</span>
            <div>
              <h2>Email support</h2>
              <p>
                Send us a message at{" "}
                <a href={destinations.supportEmail}>support@sharehaus.coffee</a>.
              </p>
              <a
                className="sh-button sh-button--secondary sh-button--small"
                href={destinations.supportEmail}
              >
                Email support
              </a>
            </div>
          </article>
          <article className="sh-support-card">
            <span className="sh-support-card__icon" aria-hidden="true">◈</span>
            <div>
              <h2>{isWorkspace ? "Sharehaus Workspace" : "Sharehaus help centre"}</h2>
              <p>
                {isWorkspace
                  ? "Open your Sharehaus Workspace to manage products, orders, payments and settings."
                  : "Open the help page inside your Sharehaus Studio account for documented guides."}
              </p>
              <a
                className="sh-button sh-button--secondary sh-button--small"
                href={isWorkspace ? destinations.workspace : destinations.help}
                target="_blank"
                rel="noopener noreferrer"
              >
                {isWorkspace ? "Open Sharehaus Workspace" : "Open Sharehaus help"}
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </article>
          <article className="sh-support-card">
            <span className="sh-support-card__icon" aria-hidden="true">✦</span>
            <div>
              <h2>{isWorkspace ? "New to Sharehaus?" : "Getting started"}</h2>
              <p>
                {isWorkspace
                  ? "Visit sharehaus.coffee to learn about the business and start the onboarding process."
                  : "New to Sharehaus? Start with the guided onboarding experience in Sharehaus Studio."}
              </p>
              <a
                className="sh-button sh-button--secondary sh-button--small"
                href={destinations.onboarding}
                target="_blank"
                rel="noopener noreferrer"
              >
                {isWorkspace ? "Open sharehaus.coffee" : "Open onboarding"}
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </article>
        </section>

        <section className="sh-panel" aria-labelledby="sh-faq-title">
          <span className="sh-eyebrow">Common questions</span>
          <h2 id="sh-faq-title" className="sh-panel__title">
            Sharehaus and Shopify, explained
          </h2>
          <div className="sh-faq-list">
            {faqs.map((faq) => (
              <article id={faq.id} className="sh-faq-item" key={faq.id}>
                <h3>{faq.question}</h3>
                <p>{faq.answer}</p>
                {faq.id === "connection" ? (
                  <Link
                    className="sh-text-link"
                    to="/app/settings#connection"
                  >
                    View connection settings
                  </Link>
                ) : null}
                {faq.id === "products" ? (
                  <Link className="sh-text-link" to="/app/products">
                    View product overview
                  </Link>
                ) : null}
                {faq.id === "orders" ? (
                  <Link className="sh-text-link" to="/app/orders">
                    View orders overview
                  </Link>
                ) : null}
              </article>
            ))}
          </div>
        </section>

        <footer className="sh-footer-note">
          <p>
            Still need a hand? Email{" "}
            <a href={destinations.supportEmail}>support@sharehaus.coffee</a>{" "}
            with your Shopify store domain
            {shop.domain ? ` (${shop.domain})` : ""}.
          </p>
        </footer>
      </div>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
