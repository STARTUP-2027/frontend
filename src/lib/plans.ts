export function formatPlanLabel(tier?: string | null): string {
  const t = String(tier || "free").toLowerCase();
  if (t === "enterprise") return "Enterprise";
  if (t === "pro") return "Pro";
  if (t === "starter") return "Starter";
  return "Free";
}
