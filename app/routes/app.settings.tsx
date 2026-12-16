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

export default function SettingsPage() {
  const { shop, destinations } = useLoaderData<typeof loader>();

  return (
    <s-page heading="Settings" inlineSize="large">
      <div className="sh-merchant">
        <BrandHeader
          storeName={shop.name}
          storeDomain={shop.domain}
          connected
        />
        <PageIntro
          eyebrow="Settings"
          title="Connection, payments and Sharehaus links"
          description="Review how this Shopify store relates to Sharehaus. Product, payment-method and account settings stay with their Sharehaus owners."
        />

        <section
          id="connection"
          className="sh-panel"
          aria-labelledby="sh-connection-title"
        >
          <div className="sh-panel__header">
            <div>
              <span className="sh-eyebrow">Connection</span>
              <h2 id="sh-connection-title" className="sh-panel__title">
                Store connection
              </h2>
            </div>
          </div>
          <div className="sh-connection-grid">
            <article className="sh-connection-item">
              <div className="sh-connection-item__topline">
                <span className="sh-connection-item__icon" aria-hidden="true">⌂</span>
                <span className="sh-status-badge sh-status-badge--success">
                  <span className="sh-status-dot sh-status-dot--on" aria-hidden="true" />
                  Connected
                </span>
              </div>
              <h3>Shopify store</h3>
              <p>
                {shop.name}
                {shop.domain ? ` · ${shop.domain}` : ""}
              </p>
              <p className="sh-muted">
                Installed and authenticated through Shopify Admin. No store
                credentials are stored in Sharehaus.
              </p>
            </article>
            <article className="sh-connection-item">
              <div className="sh-connection-item__topline">
                <span className="sh-connection-item__icon" aria-hidden="true">◈</span>
                <span className="sh-status-badge">Not connected</span>
              </div>
              <h3>Sharehaus account</h3>
              <p>
                Secure account linking is not available in this environment
                yet.
              </p>
              <p className="sh-muted">
                Once enabled, connecting your account will unlock setup
                progress, product guidance and order visibility here.
              </p>
              <div className="sh-inline-actions">
                <Link
                  className="sh-button sh-button--secondary sh-button--small"
                  to="/app/connect"
                >
                  About account connection
                </Link>
                <a
                  className="sh-button sh-button--secondary sh-button--small"
                  href={destinations.signIn}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open Sharehaus Studio
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </article>
          </div>
        </section>

        <section
          id="payments"
          className="sh-panel"
          aria-labelledby="sh-payments-title"
        >
          <span className="sh-eyebrow">Payments</span>
          <h2 id="sh-payments-title" className="sh-panel__title">
            Two separate payment relationships
          </h2>
          <div className="sh-payment-grid">
            <article className="sh-payment-card">
              <h3>Customer payments</h3>
              <p>
                Your customers pay your Shopify store directly. Shopify
                processes and collects those payments; Sharehaus does not
                collect or store customer card details.
              </p>
            </article>
            <article className="sh-payment-card">
              <h3>Manufacturing and fulfillment</h3>
              <p>
                Sharehaus separately charges you for manufacturing and
                fulfillment using a fulfillment payment method set up in
                Sharehaus. This app never asks for card details.
              </p>
            </article>
          </div>
          <div className="sh-inline-actions">
            <a
              className="sh-button sh-button--primary sh-button--small"
              href={destinations.accountSettings}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open Sharehaus account settings
              <span aria-hidden="true">↗</span>
            </a>
            <Link
              className="sh-button sh-button--secondary sh-button--small"
              to="/app/help#payments"
            >
              Read payment guidance
            </Link>
          </div>
          <p className="sh-muted">
            Fulfillment payment readiness and exceptions will appear here once
            Sharehaus publishes a read-only readiness contract to this app.
          </p>
        </section>

        <section className="sh-panel" aria-labelledby="sh-links-title">
          <span className="sh-eyebrow">Sharehaus Studio</span>
          <h2 id="sh-links-title" className="sh-panel__title">
            Verified destinations
          </h2>
          <ul className="sh-link-list">
            <li>
              <a
                href={destinations.dashboard}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Sharehaus Studio dashboard</span>
                <span aria-hidden="true">↗</span>
              </a>
            </li>
            <li>
              <a
                href={destinations.accountSettings}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Account settings</span>
                <span aria-hidden="true">↗</span>
              </a>
            </li>
            <li>
              <a
                href={destinations.onboarding}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Onboarding</span>
                <span aria-hidden="true">↗</span>
              </a>
            </li>
            <li>
              <a
                href={destinations.help}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Sharehaus help</span>
                <span aria-hidden="true">↗</span>
              </a>
            </li>
          </ul>
        </section>
      </div>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
