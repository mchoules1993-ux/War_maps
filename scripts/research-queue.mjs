import { buildResearchQueue, ensureDirs, writeJson } from "./research-common.mjs";

ensureDirs();
const claims = buildResearchQueue();
writeJson("reports/research-queue.json", {
  generatedAt: new Date().toISOString(),
  summary: {
    claimsNeedingResearch: claims.filter((claim) => claim.priority !== "reviewed-packet-present").length,
    reviewedPacketPresent: claims.filter((claim) => claim.priority === "reviewed-packet-present").length,
    totalClaims: claims.length,
  },
  claims,
});

console.log(`Research queue written: ${claims.length} claims.`);
