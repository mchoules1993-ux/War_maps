import { CasualtyEstimate, CasualtyValue } from "@/lib/types";

function n(value: number): string {
  return value.toLocaleString();
}

export function formatCasualtyValue(value?: CasualtyValue): string {
  if (!value || value.status === "unknown") return "Unknown";
  if (typeof value.best === "number" && typeof value.min === "number" && typeof value.max === "number") {
    return `${n(value.best)} (${n(value.min)}-${n(value.max)})`;
  }
  if (typeof value.min === "number" && typeof value.max === "number") {
    return `${n(value.min)}-${n(value.max)}`;
  }
  if (typeof value.best === "number") return n(value.best);
  return "Unknown";
}

export function primaryCasualtySource(estimate?: CasualtyEstimate): string {
  return estimate?.sources[0]?.name ?? "No casualty source";
}
