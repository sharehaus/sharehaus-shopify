import { useEffect } from "react";
import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData, useRevalidator } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";

import { authenticate } from "../shopify.server";
import { getMerchantDestinations } from "../lib/merchant/links";
import { deriveMerchantView } from "../lib/merchant/state";
import { getDisconnectedReadiness } from "../lib/merchant/readiness.server";
import { getShopIdentity } from "../lib/shopify/shop.server";
import { WelcomeExperience } from "../components/merchant/WelcomeExperience";
import { OnboardingChecklist } from "../components/merchant/OnboardingChecklist";
import { MerchantDashboard } from "../components/merchant/MerchantDashboard";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const shop = await getShopIdentity(admin);
  const readiness = getDisconnectedReadiness(shop);
  const view = deriveMerchantView(readiness);

  return {
    shop,
    readiness,
    view,
    destinations: getMerchantDestinations(),
  };
};

export default function Index() {
  const { shop, readiness, view, destinations } =
    useLoaderData<typeof loader>();
  const { revalidate } = useRevalidator();

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") {
        revalidate();
      }
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [revalidate]);

  if (view.state === "welcome") {
    return (
      <WelcomeExperience
        destinations={destinations}
        storeName={shop.name}
        storeDomain={shop.domain}
      />
    );
  }

  if (view.state === "onboarding") {
    const connectedSiteLabel =
      readiness.sharehaus.status === "connected"
        ? readiness.sharehaus.siteLabel ?? readiness.sharehaus.siteUrl
        : undefined;
    return (
      <OnboardingChecklist
        view={view}
        destinations={destinations}
        storeName={shop.name}
        storeDomain={shop.domain}
        connectedSiteLabel={connectedSiteLabel}
      />
    );
  }

  const connectedSiteLabel =
    readiness.sharehaus.status === "connected"
      ? readiness.sharehaus.siteLabel ?? readiness.sharehaus.siteUrl
      : undefined;
  return (
    <MerchantDashboard
      view={view}
      readiness={readiness}
      destinations={destinations}
      storeName={shop.name}
      storeDomain={shop.domain}
      connectedSiteLabel={connectedSiteLabel}
    />
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
