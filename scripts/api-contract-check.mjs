import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const routeText = readFileSync(join(root, "src/app/api/war-data/route.ts"), "utf-8");
const serviceText = readFileSync(join(root, "src/lib/server/war-data-service.ts"), "utf-8");

const requiredRoutePatterns = [
  /snapshotVersion/,
  /qualityGateCounts/,
];

const requiredServicePatterns = [
  /EVENT_MIN_OVERVIEW_WORDS/,
  /eventsRejectedOverviewTooShort/,
  /casualtyStatus/,
  /SourceCitation/,
  /casualtyEstimate/,
  /claimVerification/,
  /contextualSourceRefs/,
  /evidenceScope/,
  /supportedClaimTypes/,
  /participantSides/,
];

const missing = [];
for (const pattern of requiredRoutePatterns) {
  if (!pattern.test(routeText)) missing.push(`route.ts missing ${pattern}`);
}
for (const pattern of requiredServicePatterns) {
  if (!pattern.test(serviceText)) missing.push(`war-data-service.ts missing ${pattern}`);
}
if (/fetch\(/.test(serviceText)) missing.push("war-data-service.ts must not call live APIs in the PoC");

if (missing.length) {
  console.error("API contract check failed:");
  for (const m of missing) console.error(`- ${m}`);
  process.exit(1);
}

console.log("API contract check passed.");
