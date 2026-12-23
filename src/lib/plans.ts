export function formatPlanLabel(tier?: string | null): string {
  const t = String(tier || "free").toLowerCase();
  if (t === "pro" || t === "enterprise" || t === "starter" || t === "all-access") {
    return "All-Access (₹100/mo)";
  }
  return "Free";
}
