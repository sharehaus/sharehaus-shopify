import type { ReactNode } from "react";

interface PageIntroProps {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}

export function PageIntro({
  eyebrow,
  title,
  description,
  children,
}: PageIntroProps) {
  return (
    <section className="sh-page-intro">
      <div>
        <span className="sh-eyebrow">{eyebrow}</span>
        <h1 className="sh-section__title">{title}</h1>
        <p className="sh-onboarding-hero__lede">{description}</p>
      </div>
      {children ? <div className="sh-page-intro__aside">{children}</div> : null}
    </section>
  );
}
