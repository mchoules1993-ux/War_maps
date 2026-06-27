import { readFileSync } from "node:fs";
import {
  loadEvidencePackets,
  loadSourceRecords,
  lossClaimToField,
  root,
  sourceSupportsClaim,
  validatePacket,
  writeJson,
} from "./research-common.mjs";
import { join } from "node:path";

const sourceById = loadSourceRecords();
const packets = loadEvidencePackets().map(({ file, packet }) => ({ file, packet }));
const failures = [];

for (const { file, packet } of packets) {
  for (const failure of validatePacket(packet, sourceById)) failures.push(`${file}: ${failure}`);
}

if (failures.length) {
  console.error("Promotion blocked by evidence packet validation failures:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

const participants = JSON.parse(readFileSync(join(root, "src/data/battleParticipants.json"), "utf-8"));
const sideById = new Map(participants.map((side) => [side.id, side]));
let promoted = 0;

function addUnique(target, values) {
  const set = new Set(target ?? []);
  for (const value of values ?? []) set.add(value);
  return [...set];
}

for (const { packet } of packets) {
  if (packet.status !== "reviewed") continue;
  const side = sideById.get(packet.participantSideId);
  if (!side) continue;
  const supporting = (packet.sourceRefs ?? []).map((id) => sourceById.get(id)).filter((source) => sourceSupportsClaim(source, packet.claimType));
  if (packet.claimStatus !== "not-applicable" && !supporting.length) continue;

  side.sourceRefs = addUnique(side.sourceRefs, packet.sourceRefs);
  side.contextualSourceRefs = addUnique(side.contextualSourceRefs, packet.contextualSourceRefs);
  side.confidence = packet.confidence;
  side.isEstimate = ["estimated", "range"].includes(packet.claimStatus);
  side.isContested = packet.claimStatus === "contested";
  side.uncertaintyNotes = packet.uncertaintyNotes ?? side.uncertaintyNotes;

  const lossField = lossClaimToField[packet.claimType];
  if (lossField) {
    side.losses = side.losses ?? {};
    side.losses[lossField] = packet.proposedValue?.lossEstimate ?? {
      status: packet.claimStatus,
      label: packet.claimStatus,
      notes: packet.uncertaintyNotes ?? packet.methodologyNotes,
    };
    promoted += 1;
    continue;
  }

  if (packet.claimType === "loss-equipment") {
    side.losses = side.losses ?? {};
    side.losses.otherEquipmentLosses = [...(side.losses.otherEquipmentLosses ?? []), packet.proposedValue?.lossEstimate ?? { status: packet.claimStatus, label: packet.claimStatus }];
    promoted += 1;
    continue;
  }

  if (packet.claimType === "commander" && packet.proposedValue?.commander) {
    side.commanders = [...(side.commanders ?? []).filter((item) => item.name !== packet.proposedValue.commander.name), packet.proposedValue.commander];
    promoted += 1;
  }
  if (packet.claimType === "leader" && packet.proposedValue?.leader) {
    side.politicalLeaders = [...(side.politicalLeaders ?? []).filter((item) => item.name !== packet.proposedValue.leader.name), packet.proposedValue.leader];
    promoted += 1;
  }
  if (packet.claimType === "unit" && packet.proposedValue?.unit) {
    side.units = [...(side.units ?? []).filter((item) => item.name !== packet.proposedValue.unit.name), packet.proposedValue.unit];
    promoted += 1;
  }
}

writeJson("src/data/battleParticipants.json", participants);
console.log(`Promotion complete: ${promoted} reviewed claims promoted.`);
