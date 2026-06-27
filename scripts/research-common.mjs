import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const root = process.cwd();
export const packetDir = join(root, "src/data/research/evidencePackets");
export const reportsDir = join(root, "reports");

export const lossClaimToField = {
  "loss-killed": "killed",
  "loss-wounded": "wounded",
  "loss-missing": "missing",
  "loss-captured": "captured",
  "loss-total-military": "totalMilitaryCasualties",
  "loss-civilian": "civilianCasualties",
};

export const participantClaimTypes = ["participant", "commander", "leader", "unit"];
export const lossClaimTypes = [...Object.keys(lossClaimToField), "loss-equipment"];
export const researchClaimTypes = [...participantClaimTypes, ...lossClaimTypes];
export const reviewRequiredStatuses = ["unknown", "estimated", "range", "contested"];

export function ensureDirs() {
  mkdirSync(packetDir, { recursive: true });
  mkdirSync(reportsDir, { recursive: true });
}

export function readJson(path) {
  return JSON.parse(readFileSync(join(root, path), "utf-8"));
}

export function writeJson(path, data) {
  writeFileSync(join(root, path), `${JSON.stringify(data, null, 2)}\n`);
}

export function loadSourceRecords() {
  const records = readJson("src/data/sourceRecords.json");
  return new Map(records.map((source) => [source.id, normalizeSource(source)]));
}

export function normalizeSource(source) {
  const evidenceScope = source.evidenceScope ?? (source.name?.toLowerCase().includes("placeholder") ? "placeholder" : "record-context");
  return {
    ...source,
    evidenceScope,
    supportedClaimTypes: source.supportedClaimTypes ?? [],
  };
}

export function sourceSupportsClaim(source, claimType) {
  if (!source || !["claim-level", "specific-claim"].includes(source.evidenceScope) || source.name.toLowerCase().includes("placeholder")) return false;
  const supported = source.supportedClaimTypes ?? [];
  if (supported.includes(claimType)) return true;
  if (lossClaimTypes.includes(claimType) && supported.includes("casualty")) return true;
  return false;
}

export function packetFiles() {
  ensureDirs();
  return readdirSync(packetDir)
    .filter((file) => file.endsWith(".json"))
    .map((file) => join(packetDir, file));
}

export function loadEvidencePackets() {
  return packetFiles().map((file) => ({ file, packet: JSON.parse(readFileSync(file, "utf-8")) }));
}

export function packetId(sideId, claimType) {
  return `pkt-${sideId}-${claimType}`.replace(/[^a-zA-Z0-9-_]/g, "-").toLowerCase();
}

export function currentClaimStatus(side, claimType) {
  const field = lossClaimToField[claimType];
  if (field) return side.losses?.[field]?.status ?? "not-reviewed";
  if (claimType === "loss-equipment") {
    const hasEquipment = side.losses?.aircraftLost || side.losses?.tanksLost || side.losses?.shipsLost || side.losses?.otherEquipmentLosses?.length;
    return hasEquipment ? "not-reviewed" : "not-reviewed";
  }
  if (claimType === "commander") return side.commanders?.some((item) => item.role !== "unknown" && !item.name.toLowerCase().includes("unknown")) ? "known" : "not-reviewed";
  if (claimType === "leader") return side.politicalLeaders?.some((item) => !item.name.toLowerCase().includes("placeholder")) ? "known" : "not-reviewed";
  if (claimType === "unit") return side.units?.some((item) => !item.name.toLowerCase().includes("not yet")) ? "known" : "not-reviewed";
  return "not-reviewed";
}

export function buildResearchQueue() {
  const participants = readJson("src/data/battleParticipants.json");
  const packets = loadEvidencePackets().map(({ packet }) => packet);
  const reviewedPacketKeys = new Set(packets.filter((packet) => packet.status === "reviewed").map((packet) => `${packet.participantSideId}:${packet.claimType}`));

  const claims = [];
  for (const side of participants) {
    for (const claimType of researchClaimTypes) {
      const status = currentClaimStatus(side, claimType);
      const isPlaceholder = (side.sourceRefs ?? []).includes("src-war-maps-participant-placeholder");
      if (status === "known" && !isPlaceholder) continue;
      const key = `${side.id}:${claimType}`;
      claims.push({
        id: packetId(side.id, claimType),
        participantSideId: side.id,
        targetType: side.recordType,
        targetId: side.recordId,
        claimType,
        currentStatus: status,
        priority: reviewedPacketKeys.has(key) ? "reviewed-packet-present" : isPlaceholder ? "placeholder" : "needs-review",
        suggestedPacketPath: `src/data/research/evidencePackets/${packetId(side.id, claimType)}.json`,
      });
    }
  }
  return claims;
}

export function validatePacket(packet, sourceById) {
  const failures = [];
  if (!packet.id) failures.push("missing id");
  if (!["battle", "historicalEvent", "troopMovement"].includes(packet.targetType)) failures.push(`${packet.id}: invalid targetType`);
  if (!packet.targetId) failures.push(`${packet.id}: missing targetId`);
  if (!packet.participantSideId && !["battle", "historicalEvent", "troopMovement"].includes(packet.targetType)) {
    failures.push(`${packet.id}: missing participantSideId`);
  }
  if (!researchClaimTypes.includes(packet.claimType)) failures.push(`${packet.id}: unsupported research claimType ${packet.claimType}`);
  if (!["draft", "reviewed", "rejected"].includes(packet.status)) failures.push(`${packet.id}: invalid status`);
  if (!["unknown", "not-reviewed", "not-applicable", "known", "estimated", "range", "contested"].includes(packet.claimStatus)) failures.push(`${packet.id}: invalid claimStatus`);
  if (!["low", "medium", "high"].includes(packet.confidence)) failures.push(`${packet.id}: invalid confidence`);

  for (const id of packet.sourceRefs ?? []) if (!sourceById.has(id)) failures.push(`${packet.id}: unresolved sourceRef ${id}`);
  for (const id of packet.contextualSourceRefs ?? []) if (!sourceById.has(id)) failures.push(`${packet.id}: unresolved contextualSourceRef ${id}`);

  if (packet.status === "reviewed") {
    if (!packet.reviewedBy) failures.push(`${packet.id}: reviewed packet missing reviewedBy`);
    if (!packet.reviewedAt) failures.push(`${packet.id}: reviewed packet missing reviewedAt`);
    if (!packet.methodologyNotes) failures.push(`${packet.id}: reviewed packet missing methodologyNotes`);
    if (packet.confidence === "low" || reviewRequiredStatuses.includes(packet.claimStatus)) {
      if (!packet.uncertaintyNotes) failures.push(`${packet.id}: reviewed ${packet.claimStatus}/low-confidence packet missing uncertaintyNotes`);
    }
    if (packet.claimStatus !== "not-applicable") {
      const supporting = (packet.sourceRefs ?? []).map((id) => sourceById.get(id)).filter((source) => sourceSupportsClaim(source, packet.claimType));
      if (!supporting.length) failures.push(`${packet.id}: reviewed ${packet.claimType} claim has no claim-level supporting source`);
    }
  }
  return failures;
}

export function parseTargetArg(argv = process.argv.slice(2)) {
  const targetFlag = argv.find((arg) => arg.startsWith("--target"));
  if (!targetFlag) return "";
  const [k, v] = targetFlag.split("=");
  if (v) return v.toLowerCase();
  const idx = argv.indexOf(k);
  const next = idx >= 0 ? argv[idx + 1] : "";
  return (next ?? "").toLowerCase();
}
