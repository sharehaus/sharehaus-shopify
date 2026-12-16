import { Link } from "react-router";
import type {
  ChecklistAction,
  ChecklistStep,
  MerchantView,
} from "../../lib/merchant/state";
import type { MerchantDestinations } from "../../lib/merchant/links";
import { BrandHeader } from "./BrandHeader";

interface OnboardingChecklistProps {
  view: MerchantView;
  destinations: MerchantDestinations;
  storeName: string;
  storeDomain: string;
  connectedSiteLabel?: string;
}

function resolveActionHref(
  action: Extract<ChecklistAction, { kind: "launch" | "external" }>,
  destinations: MerchantDestinations,
): string {
  if (action.kind === "launch") {
    return destinations.launch[action.destination];
  }
  if (action.destination === "onboarding") return destinations.onboarding;
  if (action.destination === "help") return destinations.help;
  return destinations.corporate;
}

function ActionLink({
  action,
  destinations,
  emphasize = false,
}: {
  action: ChecklistAction;
  destinations: MerchantDestinations;
  emphasize?: boolean;
}) {
  const baseClass = emphasize
    ? "sh-button sh-button--small sh-button--primary"
    : "sh-button sh-button--small sh-button--secondary";

  if (action.kind === "route") {
    return (
      <Link className={baseClass} to={action.to}>
        {action.label}
      </Link>
    );
  }

  return (
    <a
      className={baseClass}
      href={resolveActionHref(action, destinations)}
      target="_blank"
      rel="noopener noreferrer"
    >
      {action.label}
      <span aria-hidden="true">↗</span>
    </a>
  );
}

function ChecklistRow({
  step,
  index,
  isCurrent,
  destinations,
}: {
  step: ChecklistStep;
  index: number;
  isCurrent: boolean;
  destinations: MerchantDestinations;
}) {
  const stateClass = step.complete
    ? " sh-checklist-row--complete"
    : isCurrent
      ? " sh-checklist-row--current"
      : " sh-checklist-row--pending";

  return (
    <li className={`sh-checklist-row${stateClass}`}>
      <div className="sh-checklist-row__marker" aria-hidden="true">
        {step.complete ? "✓" : index + 1}
      </div>
      <div className="sh-checklist-row__content">
        <div className="sh-checklist-row__topline">
          <h3>{step.title}</h3>
          <s-badge
            tone={
              step.complete
                ? "success"
                : isCurrent
                  ? "info"
                  : "neutral"
            }
          >
            {step.complete ? "Complete" : isCurrent ? "Next up" : "To do"}
          </s-badge>
        </div>
        <p className="sh-checklist-row__description">{step.description}</p>
        {step.blockedReason ? (
          <p className="sh-checklist-row__blocker">{step.blockedReason}</p>
        ) : null}
        <div className="sh-checklist-row__actions">
          {step.action ? (
            <ActionLink
              action={step.action}
              destinations={destinations}
              emphasize={isCurrent}
            />
          ) : null}
          {step.id === "payment-method" && !step.complete ? (
            <Link
              className="sh-text-link"
              to="/app/help#payments"
            >
              How payments work
            </Link>
          ) : null}
        </div>
      </div>
    </li>
  );
}

export function OnboardingChecklist({
  view,
  destinations,
  storeName,
  storeDomain,
  connectedSiteLabel,
}: OnboardingChecklistProps) {
  const progressPercent = Math.round(
    (view.completedCount / Math.max(1, view.totalSteps)) * 100,
  );
  const currentStepId = view.currentStepId;

  return (
    <s-page inlineSize="large">
      <div className="sh-merchant">
        <BrandHeader
          storeName={storeName}
          storeDomain={storeDomain}
          connected
        />

        <section className="sh-onboarding-hero" aria-labelledby="sh-setup-title">
          <div>
            <span className="sh-eyebrow">Setup checklist</span>
            <h1 id="sh-setup-title" className="sh-section__title">
              Let&apos;s get your business ready
            </h1>
            <p className="sh-onboarding-hero__lede">
              A few simple steps connect your Sharehaus account, prepare your
              products and publish your first product to Shopify.
            </p>
            {connectedSiteLabel ? (
              <p className="sh-connected-site">
                Connected to <strong>{connectedSiteLabel}</strong>
              </p>
            ) : null}
          </div>
          <div className="sh-progress-card" aria-label="Setup progress">
            <div className="sh-progress-card__numbers">
              <span className="sh-progress-card__count">
                {view.completedCount} of {view.totalSteps} complete
              </span>
              <span className="sh-progress-card__percent">
                {progressPercent}%
              </span>
            </div>
            <div
              className="sh-progress-bar"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={view.totalSteps}
              aria-valuenow={view.completedCount}
              aria-label="Setup steps complete"
            >
              <div
                className="sh-progress-bar__fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="sh-progress-card__note">
              Return to this page after completing a step in Sharehaus and your
              progress will refresh automatically.
            </p>
          </div>
        </section>

        <section className="sh-checklist-card" aria-label="Setup steps">
          <ol className="sh-checklist">
            {view.checklist.map((step, index) => (
              <ChecklistRow
                key={step.id}
                step={step}
                index={index}
                isCurrent={step.id === currentStepId}
                destinations={destinations}
              />
            ))}
          </ol>
        </section>

        <footer className="sh-footer-note">
          <p>
            Stuck on a step? Visit{" "}
            <Link to="/app/help">Help &amp; support</Link> or email{" "}
            <a href={destinations.supportEmail}>support@sharehaus.coffee</a>.
          </p>
        </footer>
      </div>
    </s-page>
  );
}
