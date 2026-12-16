import type { MerchantDestinations } from "../../lib/merchant/links";

interface ConnectionNoticeProps {
  destinations: MerchantDestinations;
}

export function ConnectionNotice({ destinations }: ConnectionNoticeProps) {
  const isWorkspace = destinations.mode === "workspace";

  return (
    <section className="sh-panel sh-connection-card" aria-labelledby="sh-connection-notice-title">
      <div className="sh-connection-card__icon" aria-hidden="true">
        ◈
      </div>
      <div>
        <span className="sh-eyebrow">Secure connection</span>
        <h2 id="sh-connection-notice-title" className="sh-panel__title">
          Account linking is not available yet
        </h2>
        <p className="sh-panel__text">
          {isWorkspace
            ? "Shopify and Sharehaus are finalising the secure account connection handshake. Until it is enabled, manage your Sharehaus account and products directly in the Sharehaus Workspace. New accounts are set up through Sharehaus intake. No credentials are requested or stored inside this app."
            : "Shopify and Sharehaus are finalising the secure account connection handshake. Until it is enabled, you can still set up or manage your Sharehaus account directly in Sharehaus Studio. No credentials are requested or stored inside this app."}
        </p>
        <div className="sh-inline-actions">
          <a
            className="sh-button sh-button--primary sh-button--small"
            href={destinations.signIn}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open {destinations.portalName}
            <span aria-hidden="true">↗</span>
          </a>
          {isWorkspace ? (
            <a
              className="sh-button sh-button--secondary sh-button--small"
              href={destinations.corporate}
              target="_blank"
              rel="noopener noreferrer"
            >
              Sharehaus website
              <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <a
              className="sh-button sh-button--secondary sh-button--small"
              href={destinations.dashboard}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open Sharehaus dashboard
              <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
