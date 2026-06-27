import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const seedsDir = join(root, "data", "research", "battle-seeds");
const sourceRecordsPath = join(root, "src", "data", "sourceRecords.json");
const battlesPath = join(root, "src", "data", "battles.json");

type BattleSeed = {
  seedId: string;
  warId?: string;
  name?: string;
  candidateRecordId?: string;
  status?: string;
  sourceRefs?: string[];
  contextualSourceRefs?: string[];
  notes?: string;
  date?: string;
  dateRange?: { start?: string; end?: string };
  locationName?: string;
  coordinates?: { lat?: number; lng?: number };
  reviewStatus?: "draft" | "unreviewed" | "partially-reviewed" | "reviewed" | "placeholder";
  summary?: string;
  factions?: string[];
};

function hasCoordinates(seed: BattleSeed): boolean {
  return typeof seed.coordinates?.lat === "number" && typeof seed.coordinates?.lng === "number";
}

mkdirSync(seedsDir, { recursive: true });

const sourceRecords = JSON.parse(readFileSync(sourceRecordsPath, "utf-8")) as Array<{ id: string; type?: string }>;
const sourceIds = new Set(sourceRecords.map((source) => source.id));
const battles = JSON.parse(readFileSync(battlesPath, "utf-8")) as Array<Record<string, unknown>>;
const seeds = readdirSync(seedsDir)
  .filter((file) => file.endsWith(".json"))
  .map((file) => JSON.parse(readFileSync(join(seedsDir, file), "utf-8")) as BattleSeed);

let promoted = 0;
const failures: string[] = [];

for (const seed of seeds) {
  const candidateId = seed.candidateRecordId;
  if (!candidateId) continue;
  const isReviewReady = seed.reviewStatus && seed.reviewStatus !== "draft";
  const hasMinFields =
    Boolean(seed.warId && seed.name) &&
    Boolean(seed.date || seed.dateRange?.start) &&
    Boolean(seed.locationName) &&
    hasCoordinates(seed) &&
    isReviewReady;
  if (!hasMinFields) continue;

  const hasSourceRef = Boolean(seed.sourceRefs?.length);
  const hasCuratedSampleSource = (seed.sourceRefs ?? []).some((id) => sourceIds.has(id));
  if (!hasSourceRef && !hasCuratedSampleSource) {
    failures.push(`${seed.seedId} missing valid sourceRefs`);
    continue;
  }
  for (const id of seed.sourceRefs ?? []) {
    if (!sourceIds.has(id)) failures.push(`${seed.seedId} has unresolved sourceRef ${id}`);
  }
  for (const id of seed.contextualSourceRefs ?? []) {
    if (!sourceIds.has(id)) failures.push(`${seed.seedId} has unresolved contextualSourceRef ${id}`);
  }
  if (failures.length) continue;

  if (battles.some((battle) => battle.id === candidateId)) continue;

  battles.push({
    id: candidateId,
    warId: seed.warId,
    name: seed.name,
    date: seed.date ?? seed.dateRange?.start,
    location: { lat: seed.coordinates?.lat, lng: seed.coordinates?.lng, name: seed.locationName },
    factions: seed.factions ?? [],
    summary: seed.summary ?? "Restored local sample record. Requires claim-level review before being treated as authoritative.",
    sourceRefs: seed.sourceRefs ?? [],
    contextualSourceRefs: seed.contextualSourceRefs ?? [],
    citations: [],
    claimVerification: [
      {
        claimType: "summary",
        status: "context-only",
        supportingSourceRefIds: [],
        contextualSourceRefIds: seed.contextualSourceRefs ?? [],
        notes: "Promoted as map-roster sample; detailed claims pending research review.",
      },
    ],
    recordTier: "map-roster",
    reviewStatus: seed.reviewStatus === "reviewed" ? "partially-reviewed" : seed.reviewStatus ?? "unreviewed",
    isEstimate: true,
    uncertaintyNotes: seed.notes ?? "Restored local sample record. Requires claim-level review before being treated as authoritative.",
  });
  promoted += 1;
}

if (failures.length) {
  console.error("battle:promote failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

writeFileSync(battlesPath, `${JSON.stringify(battles, null, 2)}\n`);
console.log(`Battle roster promotion complete. Promoted ${promoted} seeds.`);
