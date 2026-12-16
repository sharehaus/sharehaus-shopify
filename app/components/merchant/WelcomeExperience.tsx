import { Link } from "react-router";
import type { MerchantDestinations } from "../../lib/merchant/links";
import { BrandHeader } from "./BrandHeader";

interface WelcomeExperienceProps {
  destinations: MerchantDestinations;
  storeName: string;
  storeDomain: string;
}

const categories = [
  {
    title: "Coffee",
    description: "Roasted blends, single origins and gift sets.",
    image: "/brand/category-coffee.jpg",
    alt: "Kraft coffee bag on a warm cream studio background",
  },
  {
    title: "Apparel",
    description: "Tees, caps and everyday branded essentials.",
    image: "/brand/category-apparel.jpg",
    alt: "Folded cream t-shirt and caramel cap on a warm background",
  },
  {
    title: "Drinkware",
    description: "Mugs, tumblers and retail-ready keepsakes.",
    image: "/brand/category-drinkware.jpg",
    alt: "White ceramic mug and iced coffee glass on a warm background",
  },
];

const processSteps = [
  {
    number: "01",
    title: "Create",
    description: "Design your products and add your artwork in Sharehaus.",
  },
  {
    number: "02",
    title: "Publish",
    description: "Send ready products to your Shopify store from Sales Channels.",
  },
  {
    number: "03",
    title: "Sell",
    description: "Your customers check out through your Shopify store.",
  },
  {
    number: "04",
    title: "We fulfill",
    description: "Sharehaus manufactures, ships and keeps you updated.",
  },
];

export function WelcomeExperience({
  destinations,
  storeName,
  storeDomain,
}: WelcomeExperienceProps) {
  return (
    <s-page inlineSize="large">
      <div className="sh-merchant">
        <BrandHeader
          storeName={storeName}
          storeDomain={storeDomain}
          connected
        />

        <section className="sh-hero" aria-labelledby="sh-hero-title">
          <div className="sh-hero__copy">
            <span className="sh-eyebrow">Built for independent brands</span>
            <h1 id="sh-hero-title" className="sh-hero__title">
              Your brand. Your products.
              <span className="sh-hero__title-accent">
                We manufacture and fulfill.
              </span>
            </h1>
            <p className="sh-hero__lede">
              Create a product line with Sharehaus, publish it to your Shopify
              store, and let us handle production and fulfillment while you
              focus on growing your brand.
            </p>
            <div className="sh-hero__actions">
              <a
                className="sh-button sh-button--primary"
                href={destinations.onboarding}
                target="_blank"
                rel="noopener noreferrer"
              >
                Get started with Sharehaus
                <span aria-hidden="true">↗</span>
              </a>
              <Link
                className="sh-button sh-button--secondary"
                to="/app/connect"
              >
                Connect an existing Sharehaus account
              </Link>
            </div>
            <p className="sh-hero__note">
              {destinations.mode === "workspace"
                ? "New accounts are set up through Sharehaus intake. Existing merchants can connect or open Sharehaus Workspace from Connection settings."
                : "Already building with Sharehaus? You can connect your account from Connection settings at any time."}
            </p>
          </div>
          <div className="sh-hero__media">
            <img
              src="/brand/hero-collection.jpg"
              alt="Coffee bag, cotton t-shirt, ceramic mug and iced coffee arranged on a warm studio background"
              width="900"
              height="900"
            />
            <div className="sh-hero__media-caption">
              <span className="sh-hero__media-dot" aria-hidden="true" />
              Made with Sharehaus
            </div>
          </div>
        </section>

        <section className="sh-section" aria-labelledby="sh-categories-title">
          <div className="sh-section__header">
            <span className="sh-eyebrow">Product categories</span>
            <h2 id="sh-categories-title" className="sh-section__title">
              Start with products your customers already love.
            </h2>
          </div>
          <div className="sh-category-grid">
            {categories.map((category) => (
              <article className="sh-category-card" key={category.title}>
                <div className="sh-category-card__media">
                  <img
                    src={category.image}
                    alt={category.alt}
                    width="900"
                    height="900"
                  />
                </div>
                <div className="sh-category-card__body">
                  <h3>{category.title}</h3>
                  <p>{category.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="sh-process" aria-labelledby="sh-process-title">
          <div className="sh-process__header">
            <span className="sh-eyebrow sh-eyebrow--light">How it works</span>
            <h2 id="sh-process-title" className="sh-section__title">
              From idea to doorstep, in four clear steps.
            </h2>
          </div>
          <ol className="sh-process__steps">
            {processSteps.map((step) => (
              <li className="sh-process-step" key={step.number}>
                <span className="sh-process-step__number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="sh-reassurance" aria-label="How Sharehaus works with Shopify">
          <div className="sh-reassurance__item">
            <span className="sh-reassurance__icon" aria-hidden="true">
              ⌂
            </span>
            <div>
              <h3>Your storefront stays on Shopify</h3>
              <p>
                Your brand, checkout and customer relationships remain in your
                Shopify store.
              </p>
            </div>
          </div>
          <div className="sh-reassurance__item">
            <span className="sh-reassurance__icon" aria-hidden="true">
              ◈
            </span>
            <div>
              <h3>Shopify collects customer payments</h3>
              <p>
                Sharehaus separately bills you for manufacturing and
                fulfillment. We never ask for card details here.
              </p>
            </div>
          </div>
          <div className="sh-reassurance__item">
            <span className="sh-reassurance__icon" aria-hidden="true">
              ✦
            </span>
            <div>
              <h3>Sharehaus handles the making</h3>
              <p>
                Product setup, artwork, production and shipping stay connected
                to your Sharehaus account.
              </p>
            </div>
          </div>
        </section>

        <footer className="sh-footer-note">
          <p>
            Need a hand? Visit{" "}
            <Link to="/app/help">Help &amp; support</Link> or email{" "}
            <a href={destinations.supportEmail}>
              support@sharehaus.coffee
            </a>
            .
          </p>
        </footer>
      </div>
    </s-page>
  );
}
