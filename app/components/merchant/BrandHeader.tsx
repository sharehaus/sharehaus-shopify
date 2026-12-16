interface BrandHeaderProps {
  storeName?: string;
  storeDomain?: string;
  connected?: boolean;
}

export function BrandHeader({
  storeName,
  storeDomain,
  connected = false,
}: BrandHeaderProps) {
  return (
    <header className="sh-brand-header">
      <div className="sh-brand-lockup">
        <img
          className="sh-brand-logo"
          src="/brand/sharehaus-logo.png"
          alt="Sharehaus"
          width="48"
          height="44"
        />
        <div>
          <div className="sh-brand-name">Sharehaus</div>
          <div className="sh-brand-tagline">
            Your brand, manufactured and fulfilled.
          </div>
        </div>
      </div>
      {storeName ? (
        <div className="sh-store-pill" aria-label="Connected Shopify store">
          <span
            className={
              connected ? "sh-status-dot sh-status-dot--on" : "sh-status-dot"
            }
            aria-hidden="true"
          />
          <span>
            <span className="sh-store-pill__label">Shopify store</span>
            <span className="sh-store-pill__name">
              {storeName}
              {storeDomain ? (
                <span className="sh-store-pill__domain"> · {storeDomain}</span>
              ) : null}
            </span>
          </span>
        </div>
      ) : null}
    </header>
  );
}
