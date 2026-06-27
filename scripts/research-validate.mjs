import { loadEvidencePackets, loadSourceRecords, parseTargetArg, validatePacket } from "./research-common.mjs";

const sourceById = loadSourceRecords();
const failures = [];
const target = parseTargetArg();
const packets = loadEvidencePackets().filter(({ packet }) => {
  if (!target) return true;
  const hay = `${packet.id ?? ""} ${packet.targetId ?? ""} ${packet.participantSideId ?? ""}`.toLowerCase();
  return hay.includes(target);
});

for (const { file, packet } of packets) {
  for (const failure of validatePacket(packet, sourceById)) failures.push(`${file}: ${failure}`);
}

if (failures.length) {
  console.error("Evidence packet validation failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`Evidence packet validation passed (${packets.length} packets${target ? `, target=${target}` : ""}).`);
