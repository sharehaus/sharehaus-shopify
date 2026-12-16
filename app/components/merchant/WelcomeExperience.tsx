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
    description: "Your signature blends.",
    image: "/brand/category-coffee.jpg",
    alt: "Kraft coffee bag on a warm cream studio background",
  },
  {
    title: "Apparel",
    description: "Your wearable brand.",
    image: "/brand/category-apparel.jpg",
    alt: "Folded cream t-shirt and caramel cap on a warm background",
  },
  {
    title: "Drinkware",
    description: "Your everyday essentials.",
    image: "/brand/category-drinkware.jpg",
    alt: "White ceramic mug and iced coffee glass on a warm background",
  },
];

const processSteps = [
  {
    number: "1",
    title: "Create",
    description: "Design your products and add your artwork in Sharehaus.",
  },
  {
    number: "2",
    title: "Publish",
    description: "Send ready products to your Shopify store from Sales Channels.",
  },
  {
    number: "3",
    title: "Sell",
    description: "Your customers check out through your Shopify store.",
  },
  {
    number: "4",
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
              Create and sell your own branded products without investing in
              inventory, equipment or fulfillment infrastructure.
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
              <a
                className="sh-button sh-button--secondary"
                href={destinations.launch.connectBusiness}
                target="_blank"
                rel="noopener noreferrer"
              >
                Connect existing account
                <span aria-hidden="true">↗</span>
              </a>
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
            <h2 id="sh-categories-title" className="sh-section__title">
              Make it yours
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
            <h2 id="sh-process-title" className="sh-section__title">
              How it works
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
