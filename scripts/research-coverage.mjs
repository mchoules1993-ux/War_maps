import { buildResearchQueue, ensureDirs, loadEvidencePackets, parseTargetArg, writeJson } from "./research-common.mjs";

ensureDirs();
const target = parseTargetArg();
const queue = buildResearchQueue().filter((claim) => {
  if (!target) return true;
  const hay = `${claim.id} ${claim.participantSideId} ${claim.targetId}`.toLowerCase();
  return hay.includes(target);
});
const packets = loadEvidencePackets()
  .map(({ packet }) => packet)
  .filter((packet) => {
    if (!target) return true;
    const hay = `${packet.id ?? ""} ${packet.targetId ?? ""} ${packet.participantSideId ?? ""}`.toLowerCase();
    return hay.includes(target);
  });
const reviewedKeys = new Set(packets.filter((packet) => packet.status === "reviewed").map((packet) => `${packet.participantSideId}:${packet.claimType}`));
const draftKeys = new Set(packets.filter((packet) => packet.status === "draft").map((packet) => `${packet.participantSideId}:${packet.claimType}`));
const rejectedKeys = new Set(packets.filter((packet) => packet.status === "rejected").map((packet) => `${packet.participantSideId}:${packet.claimType}`));

const claims = queue.map((claim) => {
  const key = `${claim.participantSideId}:${claim.claimType}`;
  const packetStatus = reviewedKeys.has(key) ? "reviewed" : draftKeys.has(key) ? "draft" : rejectedKeys.has(key) ? "rejected" : "missing";
  return {
    ...claim,
    packetStatus,
    coverageStatus: packetStatus === "reviewed" ? "reviewed" : claim.priority === "placeholder" ? "placeholder" : "not-reviewed",
  };
});

writeJson("reports/research-coverage.json", {
  generatedAt: new Date().toISOString(),
  target: target || null,
  summary: {
    reviewed: claims.filter((claim) => claim.coverageStatus === "reviewed").length,
    placeholder: claims.filter((claim) => claim.coverageStatus === "placeholder").length,
    notReviewed: claims.filter((claim) => claim.coverageStatus === "not-reviewed").length,
    totalClaims: claims.length,
  },
  claims,
});

console.log(`Research coverage written: ${claims.length} claims${target ? `, target=${target}` : ""}.`);
