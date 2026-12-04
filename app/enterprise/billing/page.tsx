"use client";

import SubscriptionPage from "../../subscription/page";
import RouteGuard from "../../../src/components/RouteGuard";

export default function EnterpriseBillingPage() {
  return (
    <RouteGuard requireEnterpriseHolder>
      <SubscriptionPage />
    </RouteGuard>
  );
}
