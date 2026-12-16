import type { LoaderFunctionArgs } from "react-router";
import { redirect } from "react-router";

import { authenticate } from "../shopify.server";

/**
 * The old intermediate "account linking" screen was a failed journey: it asked
 * merchants to read about a handshake instead of continuing their setup.
 * Connection now happens directly inside the Sharehaus Workspace, so any
 * bookmarked or stale link returns to the Overview.
 */
export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return redirect("/app");
};

export default function ConnectRedirect() {
  return null;
}