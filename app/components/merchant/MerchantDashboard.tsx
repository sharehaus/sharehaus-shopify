import { Link } from "react-router";
import type { MerchantReadiness, MerchantView } from "../../lib/merchant/state";
import type { MerchantDestinations } from "../../lib/merchant/links";
import { BrandHeader } from "./BrandHeader";

interface MerchantDashboardProps {
  view: MerchantView;
  readiness: MerchantReadiness;
  destinations: MerchantDestinations;
  storeName: string;
  storeDomain: string;
  connectedSiteLabel?: string;
}

function metricValue(value: number | null, available: boolean): string {
  if (!available || value === null) return "—";
  return value.toLocaleString("en-US");
}

export function MerchantDashboard({
  view,
  readiness,
  destinations,
  storeName,
  storeDomain,
  connectedSiteLabel,
}: MerchantDashboardProps) {
  const publishedAvailable = readiness.publications.status === "ready";
  const publishedCount =
    readiness.publications.status === "ready"
      ? readiness.publications.publishedCount
      : null;
  const ordersAvailable = readiness.orders?.status === "ready";
  const orders = ordersAvailable ? readiness.orders : null;
  const attentionCount = orders?.status === "ready" ? orders.awaitingAction : null;

  return (
    <s-page heading="Sharehaus" inlineSize="large">
      <div className="sh-merchant">
        <BrandHeader
          storeName={storeName}
          storeDomain={storeDomain}
          connected
        />

        <section className="sh-dashboard-header" aria-labelledby="sh-business-title">
          <div>
            <span className="sh-eyebrow">Overview</span>
            <h1 id="sh-business-title" className="sh-section__title">
              Your Sharehaus business
            </h1>
            <p className="sh-onboarding-hero__lede">
              {connectedSiteLabel
                ? `Connected to ${connectedSiteLabel}.`
                : "Connected to Sharehaus."}{" "}
              Here is what needs your attention today.
            </p>
          </div>
          <div className="sh-dashboard-header__badges">
            <span className="sh-status-badge sh-status-badge--success">
              <span className="sh-status-dot sh-status-dot--on" aria-hidden="true" />
              Connected
            </span>
            <span className="sh-status-badge">
              {view.completedCount} of {view.totalSteps} setup steps complete
            </span>
          </div>
        </section>

        <section className="sh-metrics" aria-label="Business summary">
          <article className="sh-metric-card">
            <span className="sh-metric-card__label">Published products</span>
            <strong className="sh-metric-card__value">
              {metricValue(publishedCount, publishedAvailable)}
            </strong>
            <span className="sh-metric-card__hint">
              {publishedAvailable
                ? "Live on your Shopify store"
                : "Status unavailable right now"}
            </span>
          </article>
          <article className="sh-metric-card">
            <span className="sh-metric-card__label">Orders in production</span>
            <strong className="sh-metric-card__value">
              {metricValue(
                orders?.status === "ready" ? orders.inProduction : null,
                ordersAvailable === true,
              )}
            </strong>
            <span className="sh-metric-card__hint">
              {ordersAvailable
                ? "Orders Sharehaus is making now"
                : "Order status unavailable right now"}
            </span>
          </article>
          <article className="sh-metric-card">
            <span className="sh-metric-card__label">Awaiting action</span>
            <strong className="sh-metric-card__value">
              {metricValue(attentionCount, ordersAvailable === true)}
            </strong>
            <span className="sh-metric-card__hint">
              {ordersAvailable
                ? "Orders or payments needing attention"
                : "Status unavailable right now"}
            </span>
          </article>
        </section>

        {!ordersAvailable ? (
          <s-banner tone="warning" heading="Some business status is unavailable">
            <s-paragraph>
              We couldn&apos;t load your latest order status from Sharehaus.
              Refresh the page to try again. Metrics are shown as unavailable
              rather than estimated.
            </s-paragraph>
          </s-banner>
        ) : null}

        <section className="sh-panel" aria-labelledby="sh-manage-title">
          <div className="sh-panel__header">
            <div>
              <span className="sh-eyebrow">Manage your business</span>
              <h2 id="sh-manage-title" className="sh-panel__title">
                Everything stays connected to Sharehaus
              </h2>
            </div>
          </div>
          <ul className="sh-manage-list">
            <li>
              <Link to="/app/products" className="sh-manage-row">
                <span className="sh-manage-row__icon" aria-hidden="true">◫</span>
                <span className="sh-manage-row__copy">
                  <strong>Products</strong>
                  <span>View product guidance and open Sharehaus</span>
                </span>
                <span className="sh-manage-row__arrow" aria-hidden="true">›</span>
              </Link>
            </li>
            <li>
              <Link to="/app/orders" className="sh-manage-row">
                <span className="sh-manage-row__icon" aria-hidden="true">▤</span>
                <span className="sh-manage-row__copy">
                  <strong>Orders</strong>
                  <span>Track production, shipping and exceptions</span>
                </span>
                <span className="sh-manage-row__arrow" aria-hidden="true">›</span>
              </Link>
            </li>
            <li>
              <Link to="/app/settings#payments" className="sh-manage-row">
                <span className="sh-manage-row__icon" aria-hidden="true">◈</span>
                <span className="sh-manage-row__copy">
                  <strong>Payments</strong>
                  <span>Understand Shopify payments and Sharehaus billing</span>
                </span>
                <span className="sh-manage-row__arrow" aria-hidden="true">›</span>
              </Link>
            </li>
            <li>
              <Link to="/app/settings#connection" className="sh-manage-row">
                <span className="sh-manage-row__icon" aria-hidden="true">⚙</span>
                <span className="sh-manage-row__copy">
                  <strong>Connection</strong>
                  <span>Review your Shopify and Sharehaus connection</span>
                </span>
                <span className="sh-manage-row__arrow" aria-hidden="true">›</span>
              </Link>
            </li>
            <li>
              <a
                className="sh-manage-row"
                href={destinations.help}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="sh-manage-row__icon" aria-hidden="true">?</span>
                <span className="sh-manage-row__copy">
                  <strong>Help &amp; support</strong>
                  <span>Open Sharehaus help or contact support</span>
                </span>
                <span className="sh-manage-row__arrow" aria-hidden="true">↗</span>
              </a>
            </li>
          </ul>
        </section>

        <footer className="sh-footer-note">
          <p>
            Need to change account details?{" "}
            <a
              href={destinations.accountSettings}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open your Sharehaus account
            </a>
            .
          </p>
        </footer>
      </div>
    </s-page>
  );
}
