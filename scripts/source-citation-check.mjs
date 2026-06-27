import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const files = [
  "src/data/battles.json",
  "src/data/troopMovements.json",
  "src/data/historicalEvents.json",
  "src/data/weapons.json",
];

const failures = [];

function checkCitation(path, recordId, citation, strict = false) {
  if (!citation?.name) failures.push(`${path}:${recordId} citation missing name`);
  if (!citation?.url) failures.push(`${path}:${recordId} citation missing url`);
  if (!citation?.type) failures.push(`${path}:${recordId} citation missing type`);
  if (!citation?.confidence) failures.push(`${path}:${recordId} citation missing confidence`);
  if (typeof citation?.isEstimate !== "boolean") failures.push(`${path}:${recordId} citation missing isEstimate`);
  if (strict && typeof citation?.contested !== "boolean") failures.push(`${path}:${recordId} citation missing contested`);
  if (strict && !citation?.methodologyNotes) failures.push(`${path}:${recordId} citation missing methodologyNotes`);
  if (strict && !citation?.dateAccessed) failures.push(`${path}:${recordId} citation missing dateAccessed`);
}

for (const file of files) {
  const rows = JSON.parse(readFileSync(join(root, file), "utf-8"));
  for (const row of rows) {
    const hasSourceRefs = Boolean(row.sourceRefs?.length);
    const sourceRefs = hasSourceRefs ? row.sourceRefs : row.citations ?? [];
    if (!sourceRefs.length) failures.push(`${file}:${row.id} missing sourceRefs`);
    for (const citation of sourceRefs) checkCitation(file, row.id, citation, hasSourceRefs);
  }
}

const casualties = JSON.parse(readFileSync(join(root, "src/data/casualties.json"), "utf-8"));
for (const row of casualties) {
  const hasSourceRefs = Boolean(row.sourceRefs?.length);
  const sourceRefs = hasSourceRefs ? row.sourceRefs : row.citations ?? [];
  if (!sourceRefs.length) failures.push(`src/data/casualties.json:${row.id} missing sourceRefs`);
  if (!row.sources?.length) failures.push(`src/data/casualties.json:${row.id} missing sources`);
  for (const citation of sourceRefs) checkCitation("src/data/casualties.json", row.id, citation, hasSourceRefs);
  for (const source of row.sources ?? []) {
    if (!source.url) failures.push(`src/data/casualties.json:${row.id} source missing url`);
    if (!source.type) failures.push(`src/data/casualties.json:${row.id} source missing type`);
    if (typeof source.isEstimate !== "boolean") failures.push(`src/data/casualties.json:${row.id} source missing isEstimate`);
  }
}

const sourceRecords = JSON.parse(readFileSync(join(root, "src/data/sourceRecords.json"), "utf-8"));
for (const source of sourceRecords) checkCitation("src/data/sourceRecords.json", source.id, source, true);
const sourceIds = new Set(sourceRecords.map((source) => source.id));

const participants = JSON.parse(readFileSync(join(root, "src/data/battleParticipants.json"), "utf-8"));
for (const row of participants) {
  if (!row.sourceRefs?.length) failures.push(`src/data/battleParticipants.json:${row.id} missing sourceRefs`);
  if (row.confidence === "low" && !row.uncertaintyNotes) failures.push(`src/data/battleParticipants.json:${row.id} low confidence missing uncertaintyNotes`);
  for (const id of row.sourceRefs ?? []) {
    if (!sourceIds.has(id)) failures.push(`src/data/battleParticipants.json:${row.id} sourceRef ${id} does not resolve`);
  }
  for (const id of row.contextualSourceRefs ?? []) {
    if (!sourceIds.has(id)) failures.push(`src/data/battleParticipants.json:${row.id} contextualSourceRef ${id} does not resolve`);
  }
}

if (failures.length) {
  console.error("Source citation check failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("Source citation check passed.");
